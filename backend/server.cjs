"use strict";

require("dotenv").config();
const crypto = require("node:crypto");
const path = require("node:path");
const express = require("express");
const helmet = require("helmet");
const mysql = require("mysql2/promise");
const { rateLimit } = require("express-rate-limit");

const required = ["DB_HOST", "DB_NAME", "DB_USER", "DB_PASSWORD"];
for (const key of required) {
  if (!process.env[key] || process.env[key].startsWith("CAMBIA_")) {
    throw new Error(`Configura ${key} en backend/.env antes de iniciar.`);
  }
}

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  dateStrings: true,
  charset: "utf8mb4",
  decimalNumbers: true
});

const app = express();
const port = Number(process.env.PORT || 8080);
const host = process.env.HOST || "127.0.0.1";
const sessionHours = Math.min(72, Math.max(1, Number(process.env.SESSION_HOURS || 12)));
app.disable("x-powered-by");
// ngrok's local agent is the only proxy in front of this loopback-only server.
// Trust only loopback so req.ip uses ngrok's forwarded visitor address for rate limits.
app.set("trust proxy", "loopback");
app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: { policy: "same-origin" } }));
app.use(express.json({ limit: "3mb" }));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, limit: 8, standardHeaders: "draft-8", legacyHeaders: false,
  handler: (_req, res) => res.status(429).json({ error: "Demasiados intentos de acceso. Espera 15 minutos antes de volver a intentar." })
});
const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, limit: 4, standardHeaders: "draft-8", legacyHeaders: false,
  handler: (_req, res) => res.status(429).json({ error: "Se alcanzó el límite temporal de registros desde esta conexión. Inténtalo más tarde." })
});
const hashPassword = (password, salt = crypto.randomBytes(16)) => new Promise((resolve, reject) => {
  crypto.scrypt(password, salt, 64, (error, key) => error ? reject(error) : resolve(`${salt.toString("hex")}:${key.toString("hex")}`));
});
async function passwordMatches(password, encoded) {
  const [saltHex, keyHex] = String(encoded || "").split(":");
  if (!saltHex || !keyHex) return false;
  const expected = Buffer.from(keyHex, "hex");
  const actual = await new Promise((resolve, reject) => crypto.scrypt(password, Buffer.from(saltHex, "hex"), expected.length, (e, k) => e ? reject(e) : resolve(k)));
  return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
}
const sha256 = value => crypto.createHash("sha256").update(value).digest("hex");
const cleanText = (value, max) => typeof value === "string" ? value.trim().slice(0, max) : "";
const phoneKey = value => String(value || "").replace(/[^+\d]/g, "");
const validDate = value => /^\d{4}-\d{2}-\d{2}$/.test(String(value || "")) && !Number.isNaN(Date.parse(`${value}T12:00:00Z`)) && new Date(`${value}T12:00:00Z`).toISOString().slice(0, 10) === value;
const localToday = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const safeError = (res, status, message) => res.status(status).json({ error: message });

async function bootstrapAdmin() {
  const id = cleanText(process.env.BOOTSTRAP_ADMIN_ID, 80);
  const password = process.env.BOOTSTRAP_ADMIN_PASSWORD || "";
  if (!id && !password) return;
  if (!id || password.length < 12 || password.startsWith("CAMBIA_")) {
    throw new Error("Define BOOTSTRAP_ADMIN_ID y una BOOTSTRAP_ADMIN_PASSWORD de 12 caracteres o más en backend/.env.");
  }
  const [existing] = await pool.execute("SELECT id, role FROM app_user WHERE user_id = ? LIMIT 1", [id]);
  if (existing.length) {
    if (existing[0].role !== "ADMIN") throw new Error("El ID inicial ya pertenece a una cuenta USER; elige otro BOOTSTRAP_ADMIN_ID.");
    return;
  }
  const digest = await hashPassword(password);
  await pool.execute("INSERT INTO app_user (user_id, password_hash, role) VALUES (?, ?, 'ADMIN')", [id, digest]);
  console.log(`Cuenta administrativa inicial creada: ${id}`);
}

async function requireUser(req, res, next) {
  try {
    const token = (req.get("authorization") || "").match(/^Bearer ([A-Za-z0-9_-]+)$/)?.[1];
    if (!token) return safeError(res, 401, "Inicia sesión para continuar.");
    const [rows] = await pool.execute(
      "SELECT u.id, u.user_id, u.role, u.active FROM app_session s JOIN app_user u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > UTC_TIMESTAMP() LIMIT 1",
      [sha256(token)]
    );
    if (!rows.length || !rows[0].active) return safeError(res, 401, "La sesión venció. Inicia sesión de nuevo.");
    req.user = { id: rows[0].id, userId: rows[0].user_id, role: rows[0].role };
    next();
  } catch (error) { next(error); }
}
const requireAdmin = (req, res, next) => req.user?.role === "ADMIN" ? next() : safeError(res, 403, "Esta operación requiere una cuenta administradora.");
const makeSession = async user => {
  const token = crypto.randomBytes(32).toString("base64url");
  await pool.execute("INSERT INTO app_session (user_id, token_hash, expires_at) VALUES (?, ?, DATE_ADD(UTC_TIMESTAMP(), INTERVAL ? HOUR))", [user.id, sha256(token), sessionHours]);
  return { token, user: { id: user.id, userId: user.user_id, role: user.role } };
};

app.get("/api/health", async (_req, res, next) => {
  try { await pool.query("SELECT 1"); res.json({ status: "ok", database: "connected" }); }
  catch (error) { next(error); }
});

app.post("/api/auth/register", registerLimiter, async (req, res, next) => {
  try {
    const userId = cleanText(req.body?.userId, 80);
    const password = String(req.body?.password || "");
    if (!/^[\p{L}\p{N}_.-]{3,80}$/u.test(userId) || password.length < 5 || password.length > 200) return safeError(res, 400, "Usa un ID de 3 a 80 caracteres y una contraseña de al menos 5 caracteres.");
    const digest = await hashPassword(password);
    const [result] = await pool.execute("INSERT INTO app_user (user_id, password_hash, role) VALUES (?, ?, 'USER')", [userId, digest]);
    res.status(201).json({ user: { id: String(result.insertId), userId, role: "USER" } });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") return safeError(res, 409, "Ese ID ya está registrado.");
    next(error);
  }
});

app.post("/api/auth/login", authLimiter, async (req, res, next) => {
  try {
    const userId = cleanText(req.body?.userId, 80);
    const password = String(req.body?.password || "");
    const [rows] = await pool.execute("SELECT id, user_id, password_hash, role, failed_attempts, locked_until, active FROM app_user WHERE user_id = ? LIMIT 1", [userId]);
    const user = rows[0];
    if (!user || !user.active) return safeError(res, 401, "ID o contraseña incorrectos.");
    if (user.locked_until && new Date(`${user.locked_until.replace(" ", "T")}Z`) > new Date()) return safeError(res, 423, "La cuenta está bloqueada temporalmente. Inténtalo más tarde.");
    const matched = await passwordMatches(password, user.password_hash);
    if (!matched) {
      const attempts = Number(user.failed_attempts || 0) + 1;
      if (attempts >= 3) await pool.execute("UPDATE app_user SET failed_attempts = 3, locked_until = DATE_ADD(UTC_TIMESTAMP(), INTERVAL 10 MINUTE) WHERE id = ?", [user.id]);
      else await pool.execute("UPDATE app_user SET failed_attempts = ? WHERE id = ?", [attempts, user.id]);
      return safeError(res, 401, "ID o contraseña incorrectos.");
    }
    await pool.execute("UPDATE app_user SET failed_attempts = 0, locked_until = NULL WHERE id = ?", [user.id]);
    res.json(await makeSession(user));
  } catch (error) { next(error); }
});

app.get("/api/auth/session", requireUser, (req, res) => res.json({ user: { id: req.user.id, userId: req.user.userId, role: req.user.role } }));
app.post("/api/auth/logout", requireUser, async (req, res, next) => {
  try { const token = req.get("authorization").slice(7); await pool.execute("DELETE FROM app_session WHERE token_hash = ?", [sha256(token)]); res.json({ ok: true }); }
  catch (error) { next(error); }
});

async function readProducts() {
  const [rows] = await pool.execute("SELECT id, name, category, quantity, unit_price, photo_data, active FROM product WHERE active = TRUE ORDER BY name, id");
  return rows.map(p => ({ id: String(p.id), name: p.name, category: p.category, quantity: Number(p.quantity), price: Number(p.unit_price), photo: p.photo_data || "" }));
}
async function readOrders(user) {
  const params = [];
  let query = "SELECT o.*, c.name AS customer_name, c.phone, c.address, u.user_id AS requester FROM rental_order o JOIN customer c ON c.id = o.customer_id JOIN app_user u ON u.id = o.requested_by";
  if (user.role !== "ADMIN") { query += " WHERE o.requested_by = ?"; params.push(user.id); }
  query += " ORDER BY o.created_at, o.id";
  const [rows] = await pool.execute(query, params);
  const ids = rows.map(row => row.id);
  if (!ids.length) return [];
  const marks = ids.map(() => "?").join(",");
  const [items] = await pool.execute(`SELECT order_id, product_id, product_name_snapshot, quantity, unit_price_snapshot FROM rental_order_item WHERE order_id IN (${marks}) ORDER BY id`, ids);
  const [history] = await pool.execute(`SELECT order_id, old_status, new_status, detail, changed_at FROM order_status_history WHERE order_id IN (${marks}) ORDER BY changed_at, id`, ids);
  const itemMap = new Map(), historyMap = new Map();
  for (const item of items) {
    if (!itemMap.has(item.order_id)) itemMap.set(item.order_id, []);
    itemMap.get(item.order_id).push({ name: item.product_name_snapshot, productId: item.product_id == null ? null : String(item.product_id), quantity: Number(item.quantity), price: Number(item.unit_price_snapshot) });
  }
  for (const item of history) {
    if (!historyMap.has(item.order_id)) historyMap.set(item.order_id, []);
    historyMap.get(item.order_id).push({ status: item.new_status, at: new Date(`${item.changed_at.replace(" ", "T")}Z`).toISOString(), detail: item.detail || "" });
  }
  return rows.map(o => ({
    id: o.folio, date: o.event_date, customer: o.customer_name, phone: o.phone, address: o.address,
    items: itemMap.get(o.id) || [], subtotal: Number(o.subtotal), tax: Number(o.tax), total: Number(o.total),
    paymentMethod: o.payment_method, paymentVerified: Boolean(o.payment_verified), requestedReturnDate: o.requested_return_date,
    returnDate: o.authorized_return_date || o.requested_return_date, rentalDays: o.rental_days == null ? null : Number(o.rental_days),
    requestedBy: o.requester, status: o.status, statusHistory: historyMap.get(o.id) || [],
    inventoryDeducted: Boolean(o.inventory_deducted), cancelReason: o.cancellation_reason || ""
  }));
}

app.get("/api/products", requireUser, async (_req, res, next) => {
  try { res.json(await readProducts()); } catch (error) { next(error); }
});
app.post("/api/products", requireUser, requireAdmin, async (req, res, next) => {
  try {
    const { name, category, quantity, price, photo = "" } = req.body || {};
    const title = cleanText(name, 160), group = cleanText(category, 80), stock = Number(quantity), cost = Number(price);
    if (!title || !group || !Number.isSafeInteger(stock) || stock < 0 || !Number.isFinite(cost) || cost <= 0 || cost > 9999999999.99) return safeError(res, 400, "Revisa nombre, categoría, cantidad y precio.");
    if (typeof photo !== "string" || photo.length > 2800000) return safeError(res, 400, "La imagen supera el límite permitido.");
    if (req.body.id && /^\d+$/.test(String(req.body.id))) {
      await pool.execute("UPDATE product SET name=?, category=?, quantity=?, unit_price=?, photo_data=?, active=TRUE WHERE id=?", [title, group, stock, cost, photo || null, req.body.id]);
    } else {
      await pool.execute("INSERT INTO product (name, category, quantity, unit_price, photo_data, active) VALUES (?, ?, ?, ?, ?, TRUE)", [title, group, stock, cost, photo || null]);
    }
    res.json(await readProducts());
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") return safeError(res, 409, "Ya existe un producto con ese nombre y categoría.");
    next(error);
  }
});
app.delete("/api/products/:id", requireUser, requireAdmin, async (req, res, next) => {
  const cx = await pool.getConnection();
  try {
    await cx.beginTransaction();
    const [rows] = await cx.execute("SELECT quantity FROM product WHERE id=? AND active=TRUE FOR UPDATE", [req.params.id]);
    if (!rows.length) { await cx.rollback(); return safeError(res, 404, "No se encontró el artículo."); }
    if (Number(rows[0].quantity) !== 0) { await cx.rollback(); return safeError(res, 409, "Solo se puede eliminar un artículo con cero existencias."); }
    const [active] = await cx.execute("SELECT COUNT(*) AS total FROM rental_order_item i JOIN rental_order o ON o.id=i.order_id WHERE i.product_id=? AND o.status IN ('Entregada','Pagada')", [req.params.id]);
    if (Number(active[0].total)) { await cx.rollback(); return safeError(res, 409, "El artículo está asignado a una renta activa."); }
    await cx.execute("UPDATE product SET active=FALSE WHERE id=?", [req.params.id]);
    await cx.commit(); res.json(await readProducts());
  } catch (error) { await cx.rollback(); next(error); }
  finally { cx.release(); }
});

app.get("/api/orders", requireUser, async (req, res, next) => {
  try { res.json(await readOrders(req.user)); } catch (error) { next(error); }
});
app.post("/api/orders", requireUser, async (req, res, next) => {
  const cx = await pool.getConnection();
  try {
    const customer = cleanText(req.body?.customer, 160), phone = cleanText(req.body?.phone, 24), address = cleanText(req.body?.address, 500);
    const eventDate = req.body?.date, returnDate = req.body?.requestedReturnDate;
    const paymentMethod = req.body?.paymentMethod;
    const items = Array.isArray(req.body?.items) ? req.body.items : [];
    if (!customer || !/^\+?[0-9\s()-]{8,18}$/.test(phone) || !address || !validDate(eventDate) || !validDate(returnDate) || eventDate < localToday() || returnDate < eventDate || !["Efectivo", "Tarjeta de crédito", "Tarjeta de débito"].includes(paymentMethod) || !items.length || items.length > 50) return safeError(res, 400, "Revisa los datos del cliente, fechas, forma de pago y artículos.");
    await cx.beginTransaction();
    const normalized = phoneKey(phone);
    await cx.execute("INSERT INTO customer (name, phone, phone_normalized, address) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE name=VALUES(name), phone=VALUES(phone), address=VALUES(address)", [customer, phone, normalized, address]);
    const [[cust]] = await cx.execute("SELECT id FROM customer WHERE phone_normalized=?", [normalized]);
    let subtotal = 0;
    const requestedItems = new Map();
    for (const line of items) {
      const qty = Number(line.quantity), productId = Number(line.productId);
      if (!Number.isSafeInteger(qty) || qty < 1 || !Number.isSafeInteger(productId) || productId < 1) throw Object.assign(new Error("Revisa las cantidades y productos de la solicitud."), { status: 400 });
      requestedItems.set(productId, (requestedItems.get(productId) || 0) + qty);
    }
    const orderItems = [];
    for (const [productId, qty] of requestedItems) {
      const [[product]] = await cx.execute("SELECT id, name, quantity, unit_price FROM product WHERE id=? AND active=TRUE FOR UPDATE", [productId]);
      if (!product || qty > Number(product.quantity)) throw Object.assign(new Error("La disponibilidad cambió. Actualiza el catálogo e inténtalo de nuevo."), { status: 409 });
      const price = Number(product.unit_price); subtotal += price * qty;
      orderItems.push({ product, quantity: qty, price });
    }
    if (!Number.isFinite(subtotal) || subtotal <= 0 || subtotal > 9999999999.99) throw Object.assign(new Error("El total de la solicitud está fuera del límite."), { status: 400 });
    const tax = Math.round(subtotal * 0.16 * 100) / 100, total = subtotal + tax;
    const folio = `REN-${Date.now()}-${crypto.randomInt(100, 1000)}`;
    const [insert] = await cx.execute(
      "INSERT INTO rental_order (folio, customer_id, requested_by, event_date, delivery_date, requested_return_date, payment_method, payment_verified, status, subtotal, tax, total) VALUES (?, ?, ?, ?, ?, ?, ?, FALSE, 'Solicitada', ?, ?, ?)",
      [folio, cust.id, req.user.id, eventDate, eventDate, returnDate, paymentMethod, subtotal, tax, total]
    );
    for (const line of orderItems) await cx.execute("INSERT INTO rental_order_item (order_id, product_id, product_name_snapshot, quantity, unit_price_snapshot) VALUES (?, ?, ?, ?, ?)", [insert.insertId, line.product.id, line.product.name, line.quantity, line.price]);
    await cx.execute("INSERT INTO order_status_history (order_id, changed_by, old_status, new_status, detail) VALUES (?, ?, NULL, 'Solicitada', 'Solicitud creada')", [insert.insertId, req.user.id]);
    await cx.commit();
    const orders = await readOrders(req.user);
    res.status(201).json(orders.find(order => order.id === folio));
  } catch (error) { await cx.rollback(); if (error.status) return safeError(res, error.status, error.message); next(error); }
  finally { cx.release(); }
});

app.patch("/api/orders/:folio", requireUser, requireAdmin, async (req, res, next) => {
  const cx = await pool.getConnection();
  try {
    await cx.beginTransaction();
    const [rows] = await cx.execute("SELECT * FROM rental_order WHERE folio=? FOR UPDATE", [cleanText(req.params.folio, 24)]);
    if (!rows.length) { await cx.rollback(); return safeError(res, 404, "No se encontró la solicitud."); }
    const order = rows[0], action = req.body?.action;
    let nextStatus = order.status, detail = "", payment = Boolean(order.payment_verified), days = order.rental_days, authReturn = order.authorized_return_date;
    if (action === "payment" && order.status === "Solicitada") {
      payment = !payment; detail = payment ? "Pago registrado como recibido (simulación)" : "Verificación simulada retirada";
      await cx.execute("UPDATE rental_order SET payment_verified=?, payment_verified_by=?, payment_verified_at=? WHERE id=?", [payment, payment ? req.user.id : null, payment ? new Date() : null, order.id]);
    } else if (action === "approve" && order.status === "Solicitada") {
      days = Number(req.body?.days);
      if (!payment || !Number.isInteger(days) || days < 1 || days > 365) { await cx.rollback(); return safeError(res, 409, "Verifica el pago y asigna de 1 a 365 días para aprobar."); }
      nextStatus = "Aprobada"; detail = `Renta autorizada por ${days} día(s)`;
      const d = new Date(`${order.event_date}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + days); authReturn = d.toISOString().slice(0, 10);
      await cx.execute("UPDATE rental_order SET status=?, rental_days=?, authorized_return_date=? WHERE id=?", [nextStatus, days, authReturn, order.id]);
    } else if (action === "reject" && order.status === "Solicitada") {
      nextStatus = "Rechazada"; detail = cleanText(req.body?.reason || "Solicitud rechazada", 500);
      await cx.execute("UPDATE rental_order SET status=? WHERE id=?", [nextStatus, order.id]);
    } else if (action === "cancel" && ["Solicitada", "Aprobada"].includes(order.status)) {
      const reason = cleanText(req.body?.reason, 500);
      if (!reason) { await cx.rollback(); return safeError(res, 400, "Escribe el motivo de cancelación."); }
      nextStatus = "Cancelada"; detail = reason;
      await cx.execute("UPDATE rental_order SET status=?, cancellation_reason=? WHERE id=?", [nextStatus, reason, order.id]);
    } else if (action === "status") {
      const target = req.body?.status;
      const allowed = { Aprobada: ["Entregada"], Entregada: ["Pagada", "Devuelta"], Pagada: ["Devuelta"] };
      if (!(allowed[order.status] || []).includes(target)) { await cx.rollback(); return safeError(res, 409, "Ese cambio de estado no está permitido."); }
      if (target === "Entregada" && !order.inventory_deducted) {
        const [items] = await cx.execute("SELECT product_id, quantity FROM rental_order_item WHERE order_id=?", [order.id]);
        for (const item of items) {
          if (item.product_id == null) throw Object.assign(new Error("Falta un producto de esta solicitud en el catálogo."), { status: 409 });
          const [updated] = await cx.execute("UPDATE product SET quantity=quantity-? WHERE id=? AND active=TRUE AND quantity>=?", [item.quantity, item.product_id, item.quantity]);
          if (!updated.affectedRows) throw Object.assign(new Error("No hay existencias suficientes para entregar esta solicitud."), { status: 409 });
        }
        await cx.execute("UPDATE rental_order SET inventory_deducted=TRUE WHERE id=?", [order.id]);
      }
      if (target === "Devuelta" && order.inventory_deducted) {
        const [items] = await cx.execute("SELECT product_id, quantity FROM rental_order_item WHERE order_id=?", [order.id]);
        for (const item of items) if (item.product_id != null) await cx.execute("UPDATE product SET quantity=quantity+? WHERE id=?", [item.quantity, item.product_id]);
        await cx.execute("UPDATE rental_order SET inventory_deducted=FALSE WHERE id=?", [order.id]);
      }
      nextStatus = target; detail = `Estado actualizado a ${target}`;
      await cx.execute("UPDATE rental_order SET status=? WHERE id=?", [target, order.id]);
    } else { await cx.rollback(); return safeError(res, 409, "Acción no disponible para el estado actual."); }
    if (nextStatus !== order.status) await cx.execute("INSERT INTO order_status_history (order_id, changed_by, old_status, new_status, detail) VALUES (?, ?, ?, ?, ?)", [order.id, req.user.id, order.status, nextStatus, detail]);
    else if (action === "payment") await cx.execute("INSERT INTO order_status_history (order_id, changed_by, old_status, new_status, detail) VALUES (?, ?, ?, ?, ?)", [order.id, req.user.id, order.status, order.status, detail]);
    await cx.commit();
    const orders = await readOrders(req.user);
    res.json(orders.find(item => item.id === order.folio));
  } catch (error) { await cx.rollback(); if (error.status) return safeError(res, error.status, error.message); next(error); }
  finally { cx.release(); }
});

const prototypeDir = path.resolve(__dirname, process.platform === "win32" ? "../Prototipo" : "../prototipo");
app.use(express.static(prototypeDir, { index: "index.html", extensions: ["html"] }));
app.use((req, res) => req.path.startsWith("/api/") ? safeError(res, 404, "Ruta de API no encontrada.") : res.sendFile(path.join(prototypeDir, "index.html")));
app.use((error, _req, res, _next) => {
  if (error.type === "entity.too.large") return safeError(res, 413, "La imagen o solicitud supera el límite permitido.");
  console.error("Error de solicitud:", error.code || error.message);
  if (!res.headersSent) safeError(res, 500, "No se pudo completar la operación. Revisa que MySQL esté activo y la configuración local sea correcta.");
});

(async () => {
  await pool.query("SELECT 1");
  await bootstrapAdmin();
  app.listen(port, host, () => {
    console.log(`Aplicación local: http://${host}:${port}`);
    console.log("API y MySQL conectados. Detén el servidor con Ctrl+C.");
  });
})().catch(error => {
  console.error("No se pudo iniciar el servidor:", error.message);
  process.exitCode = 1;
});
