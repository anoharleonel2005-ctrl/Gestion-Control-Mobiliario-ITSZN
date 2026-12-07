(function () {
  "use strict";
  var TOKEN_KEY = "gcm-session", state = { products: [], orders: [] }, cart = {}, role = "user", currentUser = "", timer, authMode = "login";
  var token = sessionStorage.getItem(TOKEN_KEY) || "";
  function api(path, options) {
    options = options || {};
    var headers = Object.assign({ "Content-Type": "application/json" }, options.headers || {});
    if (token) headers.Authorization = "Bearer " + token;
    return fetch("/api" + path, { method: options.method || "GET", headers: headers, body: options.body === undefined ? undefined : JSON.stringify(options.body) })
      .then(function (response) { return response.json().catch(function () { return {}; }).then(function (data) { if (!response.ok) throw new Error(data.error || "No se pudo completar la operación."); return data; }); });
  }
  function esc(v) { return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function mx(v) { return new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(Number(v) || 0); }
  function date(v) { return v ? new Intl.DateTimeFormat("es-MX", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(v + "T12:00:00")) : "—"; }
  function localToday() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function notice(v) { var t = document.getElementById("toast"); t.textContent = v; t.hidden = false; clearTimeout(timer); timer = setTimeout(function () { t.hidden = true; }, 3200); }
  function fail(err, target) { if (target) target.textContent = err.message; else notice(err.message); }
  function setAuthMode(mode) {
    authMode = mode;
    var registering = mode === "register", error = document.getElementById("loginError"), password = document.getElementById("loginPassword");
    document.getElementById("authTitle").textContent = registering ? "Crear cuenta de usuario" : "Iniciar sesión";
    document.getElementById("authIntro").textContent = registering ? "Crea tu cuenta para consultar el catálogo y enviar órdenes de renta." : "Ingresa tu ID y contraseña para acceder al sistema.";
    document.getElementById("authSubmit").textContent = registering ? "Crear cuenta" : "Ingresar al sistema";
    document.getElementById("loginUser").placeholder = registering ? "ID único, de 3 a 80 caracteres" : "Ingresa tu ID";
    document.getElementById("loginUser").placeholder = registering ? "ID único, de 3 a 80 caracteres" : "Ingresa tu ID";
    document.getElementById("registerEntry").hidden = registering;
    document.getElementById("loginEntry").hidden = !registering;
    document.getElementById("adminEntry").hidden = registering;
    document.getElementById("authHint").textContent = registering ? "La contraseña debe tener al menos 5 caracteres. Después de crear la cuenta, inicia sesión con tu ID y contraseña." : "¿Primera vez? Selecciona “Crear cuenta de usuario”. La contraseña requiere al menos 5 caracteres.";
    password.minLength = registering ? 5 : 0;
    password.autocomplete = registering ? "new-password" : "current-password";
    password.placeholder = registering ? "Mínimo 5 caracteres" : "Escribe tu contraseña";
    error.textContent = "";
    error.classList.remove("success");
  }
  function updateRoleVisibility() {
    document.querySelectorAll(".admin-only").forEach(function (e) { e.hidden = role !== "admin"; });
    document.querySelectorAll(".user-only").forEach(function (e) { e.hidden = role === "admin"; });
  }
  function enter(user) {
    role = user.role === "ADMIN" ? "admin" : "user"; currentUser = user.userId;
    document.getElementById("loginView").hidden = true; document.getElementById("appView").hidden = false;
    document.getElementById("userName").textContent = currentUser; document.getElementById("userRole").textContent = role === "admin" ? "Administrador" : "Usuario";
    document.getElementById("avatar").textContent = currentUser.slice(0, 2).toUpperCase(); updateRoleVisibility(); drawDashboard(); go("dashboard");
  }
  function refreshData() {
    return Promise.all([api("/products"), api("/orders")]).then(function (data) { state.products = data[0]; state.orders = data[1]; drawDashboard(); if (role === "admin") drawInventory(); drawCatalog(); drawOrders(); });
  }
  function go(page) {
    if (role === "admin" && page === "rental") return; if (role !== "admin" && page === "inventory") return;
    document.querySelectorAll(".screen").forEach(function (s) { s.classList.toggle("active", s.id === "page-" + page); });
    document.querySelectorAll(".nav button").forEach(function (b) { b.classList.toggle("active", b.dataset.page === page); });
    document.getElementById("topTitle").textContent = ({ dashboard: "Resumen", inventory: "Inventario", rental: "Nueva solicitud", orders: "Solicitudes" })[page];
    document.getElementById("sidebar").classList.remove("open");
    if (page === "inventory") drawInventory(); if (page === "rental") { drawCatalog(); drawCart(); } if (page === "orders") drawOrders(); window.scrollTo(0, 0);
  }
  function visibleOrders() { return role === "admin" ? state.orders : state.orders.filter(function (o) { return o.requestedBy === currentUser; }); }
  function drawDashboard() {
    var orders = visibleOrders(); document.getElementById("metricProducts").textContent = state.products.length;
    document.getElementById("metricStock").textContent = state.products.reduce(function (a, p) { return a + Number(p.quantity); }, 0);
    document.getElementById("metricOrders").textContent = orders.length;
    var recent = orders.slice().reverse().slice(0, 4);
    document.getElementById("recentRows").innerHTML = recent.length ? recent.map(function (o) { return "<tr><td><b>" + esc(o.id) + "</b></td><td>" + esc(o.customer) + "</td><td>" + o.items.length + " productos</td><td>" + mx(o.total) + "</td><td><span class='pill'>" + esc(o.status) + "</span></td></tr>"; }).join("") : "<tr><td colspan='5' class='empty'>Aún no hay solicitudes.</td></tr>";
  }
  function thumb(p) { return "<span class='thumb'>" + (p.photo ? "<img alt='' src='" + esc(p.photo) + "'>" : ({ Mesa: "▤", Silla: "▥", Mantel: "▱", Carpa: "⌂", Vajilla: "◉" }[p.category] || "◇")) + "</span>"; }
  function stockStatus(p) { return Number(p.quantity) === 0 ? "<span class='pill out'>Sin existencias</span>" : Number(p.quantity) <= 5 ? "<span class='pill low'>Pocas unidades</span>" : "<span class='pill'>Disponible</span>"; }
  function drawInventory() {
    if (role !== "admin") return; var q = document.getElementById("inventorySearch").value.toLowerCase(), products = state.products.filter(function (p) { return (p.name + " " + p.category).toLowerCase().includes(q); });
    document.getElementById("inventoryRows").innerHTML = products.length ? products.map(function (p) { return "<tr><td><div class='product'>" + thumb(p) + esc(p.name) + "</div></td><td>" + esc(p.category) + "</td><td>" + p.quantity + " unidades</td><td>" + mx(p.price) + "</td><td>" + stockStatus(p) + "</td><td><button class='btn small' data-edit='" + esc(p.id) + "'>Editar</button> <button class='btn small' data-delete='" + esc(p.id) + "'>Eliminar</button></td></tr>"; }).join("") : "<tr><td colspan='6' class='empty'>No encontramos artículos.</td></tr>";
    document.querySelectorAll("[data-edit]").forEach(function (b) { b.onclick = function () { openProduct(b.dataset.edit); }; });
    document.querySelectorAll("[data-delete]").forEach(function (b) { b.onclick = function () { deleteProduct(b.dataset.delete); }; });
  }
  function drawCatalog() {
    var q = document.getElementById("catalogSearch").value.toLowerCase(), products = state.products.filter(function (p) { return (p.name + " " + p.category).toLowerCase().includes(q); });
    document.getElementById("catalogGrid").innerHTML = products.map(function (p) { var n = Number(p.quantity); return "<article class='item'><div class='itemtop'>" + thumb(p) + stockStatus(p) + "</div><h3>" + esc(p.name) + "</h3><p>" + esc(p.category) + " · precio unitario</p><div class='price'>" + mx(p.price) + " <small>/ unidad</small></div><div class='stock'><small>" + n + " disponibles</small><span><input class='qty' type='number' id='q-" + esc(p.id) + "' min='1' max='" + n + "' value='1' " + (n < 1 ? "disabled" : "") + "><button class='btn primary small add' data-id='" + esc(p.id) + "' " + (n < 1 ? "disabled" : "") + ">Agregar</button></span></div></article>"; }).join("") || "<div class='empty'>No hay artículos disponibles.</div>";
    document.querySelectorAll(".add").forEach(function (b) { b.onclick = function () { add(b.dataset.id); }; });
  }
  function add(id) {
    var p = state.products.find(function (x) { return x.id === id; }), n = Math.floor(Number(document.getElementById("q-" + id).value) || 0), m = document.getElementById("availabilityMessage"); m.classList.remove("ok");
    if (!p || n < 1) { m.textContent = "Indica al menos una unidad."; return; }
    if ((cart[id] || 0) + n > Number(p.quantity)) { m.textContent = "No hay disponibilidad suficiente. Quedan " + Math.max(0, p.quantity - (cart[id] || 0)) + " unidades de " + p.name + "."; return; }
    cart[id] = (cart[id] || 0) + n; m.classList.add("ok"); m.textContent = p.name + " se agregó a la solicitud."; drawCart();
  }
  function drawCart() {
    var ids = Object.keys(cart), units = ids.reduce(function (s, id) { return s + cart[id]; }, 0); document.getElementById("cartCount").textContent = units + " unidades";
    document.getElementById("cartLines").innerHTML = ids.map(function (id) { var p = state.products.find(function (x) { return x.id === id; }); return p ? "<div class='cartline'><div><b>" + esc(p.name) + "</b><small>" + mx(p.price) + " × " + cart[id] + "</small></div><div class='cartctrl'><button data-cart='minus' data-id='" + esc(id) + "'>−</button><span>" + cart[id] + "</span><button data-cart='plus' data-id='" + esc(id) + "'>+</button></div></div>" : ""; }).join("") || "<div class='empty'>Agrega mobiliario del catálogo para comenzar.</div>";
    var sub = ids.reduce(function (s, id) { var p = state.products.find(function (x) { return x.id === id; }); return s + (p ? p.price * cart[id] : 0); }, 0), tax = Math.round(sub * 16) / 100;
    document.getElementById("subtotal").textContent = mx(sub); document.getElementById("tax").textContent = mx(tax); document.getElementById("total").textContent = mx(sub + tax);
    document.querySelectorAll("[data-cart]").forEach(function (b) { b.onclick = function () { var id = b.dataset.id, p = state.products.find(function (x) { return x.id === id; }); if (b.dataset.cart === "minus") { cart[id]--; if (cart[id] <= 0) delete cart[id]; } else if (cart[id] < p.quantity) cart[id]++; else { document.getElementById("availabilityMessage").textContent = "No hay disponibilidad suficiente."; return; } drawCart(); drawCatalog(); }; });
  }
  function drawOrders() {
    var q = document.getElementById("ordersSearch").value.toLowerCase(), filter = document.getElementById("ordersStatus").value, from = document.getElementById("ordersFrom").value, to = document.getElementById("ordersTo").value;
    var orders = visibleOrders().slice().reverse().filter(function (o) { return (o.id + " " + o.customer + " " + (o.phone || "")).toLowerCase().includes(q) && (!filter || o.status === filter) && (!from || o.date >= from) && (!to || o.date <= to); });
    document.getElementById("orderRows").innerHTML = orders.map(function (o) {
      var units = o.items.reduce(function (a, i) { return a + Number(i.quantity); }, 0), payment = o.paymentVerified ? "<span class='pill'>Registrado · simulado</span>" : "<span class='pill low'>Pendiente · simulado</span>", rental = o.rentalDays ? o.rentalDays + " día(s) · devuelve " + date(o.returnDate) : "Solicitada: " + date(o.requestedReturnDate), actions = "";
      if (role === "admin") {
        if (o.status === "Solicitada") { actions += "<button class='btn small' data-payment='" + esc(o.id) + "'>" + (o.paymentVerified ? "Retirar verificación" : "Registrar pago simulado") + "</button> "; if (o.paymentVerified) actions += "<input class='qty rental-days' type='number' min='1' max='365' value='" + Math.max(1, Number(o.rentalDays) || 1) + "' aria-label='Días de renta'><button class='btn small primary' data-approve='" + esc(o.id) + "'>Aprobar</button> "; actions += "<button class='btn small' data-reject='" + esc(o.id) + "'>Rechazar</button> "; }
        if (o.status === "Aprobada") actions += "<button class='btn small primary' data-status='Entregada' data-id='" + esc(o.id) + "'>Marcar entregado</button> ";
        if (o.status === "Entregada") actions += "<button class='btn small primary' data-status='Pagada' data-id='" + esc(o.id) + "'>Marcar pagado</button> <button class='btn small' data-status='Devuelta' data-id='" + esc(o.id) + "'>Marcar devuelto</button> ";
        if (o.status === "Pagada") actions += "<button class='btn small' data-status='Devuelta' data-id='" + esc(o.id) + "'>Marcar devuelto</button> ";
        if (["Solicitada", "Aprobada"].includes(o.status)) actions += "<button class='btn small' data-cancel='" + esc(o.id) + "'>Cancelar</button> ";
      }
      actions += "<button class='btn small' data-note='" + esc(o.id) + "'>Nota / PDF</button>";
      var hist = (o.statusHistory || []).map(function (h) { return h.status + " · " + new Date(h.at).toLocaleString("es-MX") + (h.detail ? " · " + h.detail : ""); }).join("\n");
      return "<tr><td><b>" + esc(o.id) + "</b></td><td>" + date(o.date) + "</td><td title='" + esc((o.phone || "") + " · " + (o.address || "")) + "'>" + esc(o.customer) + "</td><td>" + units + " unidades</td><td><b>" + mx(o.total) + "</b></td><td>" + payment + "<br><small>" + esc(o.paymentMethod || "—") + "</small></td><td>" + rental + "</td><td title='" + esc(hist) + "'><span class='pill'>" + esc(o.status) + "</span></td><td>" + actions + "</td></tr>";
    }).join("") || "<tr><td colspan='9' class='empty'>No hay solicitudes con estos filtros.</td></tr>";
    document.querySelectorAll("[data-payment]").forEach(function (b) { b.onclick = function () { updateOrder(b.dataset.payment, "payment"); }; });
    document.querySelectorAll("[data-approve]").forEach(function (b) { b.onclick = function () { var days = Math.floor(Number(b.parentNode.querySelector(".rental-days").value) || 0); if (days < 1 || days > 365) { notice("Indica una renta de 1 a 365 días."); return; } updateOrder(b.dataset.approve, "approve", days); }; });
    document.querySelectorAll("[data-reject]").forEach(function (b) { b.onclick = function () { updateOrder(b.dataset.reject, "reject"); }; });
    document.querySelectorAll("[data-status]").forEach(function (b) { b.onclick = function () { updateOrder(b.dataset.id, "status", b.dataset.status); }; });
    document.querySelectorAll("[data-cancel]").forEach(function (b) { b.onclick = function () { var reason = prompt("Motivo de cancelación:"); if (reason && reason.trim()) updateOrder(b.dataset.cancel, "cancel", reason.trim()); }; });
    document.querySelectorAll("[data-note]").forEach(function (b) { b.onclick = function () { printNote(b.dataset.note); }; });
  }
  function updateOrder(id, action, value) {
    var body = { action: action }; if (action === "approve") body.days = value; if (action === "status") body.status = value; if (action === "cancel") body.reason = value;
    api("/orders/" + encodeURIComponent(id), { method: "PATCH", body: body }).then(function () { return refreshData(); }).then(function () { drawInventory(); drawCatalog(); notice(action === "payment" ? "Pago registrado como simulación. No se realizó ningún cargo." : "Solicitud actualizada correctamente."); }).catch(function (e) { notice(e.message); });
  }
  function printNote(id) {
    var o = state.orders.find(function (x) { return x.id === id; }); if (!o) return;
    var rows = o.items.map(function (i) { return "<tr><td>" + esc(i.name) + "</td><td>" + i.quantity + "</td><td>" + mx(i.price) + "</td><td>" + mx(i.price * i.quantity) + "</td></tr>"; }).join(""), w = window.open("", "_blank", "width=800,height=700");
    if (!w) { notice("Permite ventanas emergentes para imprimir la nota."); return; }
    w.document.write("<!doctype html><html lang='es'><meta charset='utf-8'><title>Nota de venta " + esc(o.id) + "</title><style>body{font:14px Arial;margin:35px;color:#321c1c}h1{color:#92263b}table{width:100%;border-collapse:collapse;margin-top:20px}td,th{padding:9px;border-bottom:1px solid #ead8d1;text-align:left}.total{text-align:right;margin-top:20px}</style><h1>Nota de venta · " + esc(o.id) + "</h1><p>Cliente: " + esc(o.customer) + "<br>Teléfono: " + esc(o.phone || "—") + "<br>Dirección: " + esc(o.address || "—") + "<br>Evento / entrega: " + date(o.date) + "<br>Devolución prevista: " + date(o.returnDate || o.requestedReturnDate) + "<br>Forma de pago: " + esc(o.paymentMethod || "—") + "</p><table><thead><tr><th>Producto</th><th>Cantidad</th><th>Precio</th><th>Importe</th></tr></thead><tbody>" + rows + "</tbody></table><div class='total'>Subtotal: " + mx(o.subtotal) + "<br>IVA 16%: " + mx(o.tax) + "<h2>Total: " + mx(o.total) + "</h2></div><p>Estado: " + esc(o.status) + "</p><p>El registro de pago es una simulación; no se procesó un cargo.</p><script>window.onload=function(){window.print()}</scr" + "ipt></html>"); w.document.close();
  }
  function openProduct(id) {
    var p = id ? state.products.find(function (x) { return x.id === id; }) : null, f = document.getElementById("productForm"); f.reset(); f.dataset.id = p ? p.id : "";
    document.getElementById("productError").textContent = ""; document.getElementById("modalTitle").textContent = p ? "Editar mobiliario" : "Agregar mobiliario";
    document.getElementById("productName").value = p ? p.name : ""; document.getElementById("category").value = p ? p.category : ""; document.getElementById("quantity").value = p ? p.quantity : ""; document.getElementById("price").value = p ? p.price : "";
    document.getElementById("photoHelp").textContent = p && p.photo ? "La foto actual se conserva si no eliges otra." : "La imagen se guarda en el servidor local.";
    document.getElementById("modal").hidden = false; document.getElementById("productName").focus();
  }
  function closeProduct() { document.getElementById("modal").hidden = true; }
  function deleteProduct(id) {
    var p = state.products.find(function (x) { return x.id === id; }); if (!p || Number(p.quantity) > 0) { notice("Solo puedes eliminar un artículo con cero existencias."); return; }
    if (!confirm("¿Eliminar " + p.name + " del catálogo?")) return;
    api("/products/" + encodeURIComponent(id), { method: "DELETE" }).then(function () { return refreshData(); }).then(function () { notice("Artículo eliminado del catálogo."); }).catch(function (e) { notice(e.message); });
  }

  document.getElementById("loginForm").addEventListener("submit", function (e) {
    e.preventDefault(); var userId = document.getElementById("loginUser").value.trim(), password = document.getElementById("loginPassword").value, err = document.getElementById("loginError"); err.textContent = ""; err.classList.remove("success");
    if (authMode === "register") {
      if (!/^[\p{L}\p{N}_.-]{3,80}$/u.test(userId)) { err.textContent = "El ID debe tener entre 3 y 80 caracteres, sin espacios."; return; }
      if (password.length < 5) { err.textContent = "La contraseña debe tener al menos 5 caracteres."; return; }
      api("/auth/register", { method: "POST", body: { userId: userId, password: password } }).then(function () {
        token = ""; sessionStorage.removeItem(TOKEN_KEY); document.getElementById("loginPassword").value = ""; setAuthMode("login");
        err.classList.add("success"); err.textContent = "Cuenta creada. Ahora inicia sesión con tu ID y contraseña.";
      }).catch(function (error) { fail(error, err); });
      return;
    }
    api("/auth/login", { method: "POST", body: { userId: userId, password: password } }).then(function (result) { token = result.token; sessionStorage.setItem(TOKEN_KEY, token); return refreshData().then(function () { enter(result.user); }); }).catch(function (error) { fail(error, err); });
  });
  document.getElementById("registerEntry").onclick = function () { setAuthMode("register"); document.getElementById("loginPassword").value = ""; document.getElementById("loginUser").focus(); };
  document.getElementById("loginEntry").onclick = function () { setAuthMode("login"); document.getElementById("loginPassword").value = ""; document.getElementById("loginUser").focus(); };
  document.getElementById("adminEntry").onclick = function () { document.getElementById("loginUser").focus(); document.getElementById("loginError").textContent = "Ingresa el ID y contraseña del administrador inicial configurado en el servidor."; };
  document.getElementById("logoutBtn").onclick = function () {
    api("/auth/logout", { method: "POST" }).catch(function () {}).finally(function () { token = ""; sessionStorage.removeItem(TOKEN_KEY); role = "user"; currentUser = ""; state = { products: [], orders: [] }; cart = {}; document.getElementById("appView").hidden = true; document.getElementById("loginView").hidden = false; document.getElementById("loginForm").reset(); setAuthMode("login"); });
  };
  document.querySelectorAll(".nav button").forEach(function (b) { b.onclick = function () { go(b.dataset.page); }; });
  document.querySelectorAll("[data-go]").forEach(function (b) { b.onclick = function () { go(b.dataset.go); }; });
  document.getElementById("menuToggle").onclick = function () { document.getElementById("sidebar").classList.toggle("open"); };
  document.getElementById("addProductBtn").onclick = function () { openProduct(); }; document.getElementById("closeModal").onclick = closeProduct; document.getElementById("cancel").onclick = closeProduct;
  document.getElementById("modal").onclick = function (e) { if (e.target === this) closeProduct(); };
  document.getElementById("inventorySearch").oninput = drawInventory; document.getElementById("catalogSearch").oninput = drawCatalog; document.getElementById("ordersSearch").oninput = drawOrders;
  ["ordersStatus", "ordersFrom", "ordersTo"].forEach(function (id) { document.getElementById(id).onchange = drawOrders; });
  document.getElementById("submitRequest").onclick = function () {
    var name = document.getElementById("customerName").value.trim(), phone = document.getElementById("customerPhone").value.trim(), address = document.getElementById("customerAddress").value.trim(), eventDate = document.getElementById("eventDate").value, returnDate = document.getElementById("requestedReturnDate").value, paymentMethod = document.getElementById("paymentMethod").value, ids = Object.keys(cart), m = document.getElementById("availabilityMessage"); m.classList.remove("ok");
    if (!name || !phone || !address || !eventDate || !returnDate || !paymentMethod) { m.textContent = "Completa los datos del cliente, las fechas y la forma de pago."; return; }
    if (!/^\+?[0-9\s()-]{8,18}$/.test(phone)) { m.textContent = "Escribe un teléfono válido."; return; }
    if (eventDate < localToday() || returnDate < eventDate) { m.textContent = "Revisa las fechas de evento y devolución."; return; }
    if (!ids.length) { m.textContent = "Agrega al menos un artículo."; return; }
    var items = ids.map(function (id) { var p = state.products.find(function (x) { return x.id === id; }); return { productId: id, quantity: cart[id] }; });
    api("/orders", { method: "POST", body: { customer: name, phone: phone, address: address, date: eventDate, requestedReturnDate: returnDate, paymentMethod: paymentMethod, items: items } }).then(function (order) {
      cart = {}; ["customerName", "customerPhone", "customerAddress", "eventDate", "requestedReturnDate", "paymentMethod"].forEach(function (id) { document.getElementById(id).value = ""; });
      return refreshData().then(function () { drawCart(); go("orders"); notice("Solicitud " + order.id + " guardada en MySQL."); });
    }).catch(function (error) { m.textContent = error.message; });
  };
  document.getElementById("photo").onchange = function () { if (this.files[0]) document.getElementById("photoHelp").textContent = this.files[0].name; };
  document.getElementById("eventDate").min = localToday(); document.getElementById("requestedReturnDate").min = localToday(); document.getElementById("eventDate").onchange = function () { document.getElementById("requestedReturnDate").min = this.value; };
  document.getElementById("productForm").addEventListener("submit", function (e) {
    e.preventDefault(); var f = e.currentTarget, id = f.dataset.id || "", name = document.getElementById("productName").value.trim(), category = document.getElementById("category").value, quantity = Number(document.getElementById("quantity").value), price = Number(document.getElementById("price").value), file = document.getElementById("photo").files[0], old = id ? state.products.find(function (p) { return p.id === id; }) : null, err = document.getElementById("productError"); err.textContent = "";
    function save(photo) { api("/products", { method: "POST", body: { id: id, name: name, category: category, quantity: quantity, price: price, photo: photo || "" } }).then(function () { return refreshData(); }).then(function () { closeProduct(); notice(old ? "Artículo actualizado en MySQL." : "Artículo agregado al inventario."); }).catch(function (error) { fail(error, err); }); }
    if (file) { if (file.size > 2097152) { err.textContent = "La imagen debe pesar menos de 2 MB."; return; } var reader = new FileReader(); reader.onload = function () { save(String(reader.result)); }; reader.onerror = function () { err.textContent = "No se pudo leer la imagen."; }; reader.readAsDataURL(file); } else save(old ? old.photo : "");
  });
  document.getElementById("eventDate").value = "";
  if (token) api("/auth/session").then(function (result) { return refreshData().then(function () { enter(result.user); }); }).catch(function () { token = ""; sessionStorage.removeItem(TOKEN_KEY); });
})();
