-- MySQL 8.0+ | Esquema de Gestión y Control de Mobiliario
-- Ejecutar conectado a MySQL con permisos CREATE DATABASE y CREATE TABLE.
CREATE DATABASE IF NOT EXISTS gestion_control_mobiliario
  CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE gestion_control_mobiliario;

CREATE TABLE IF NOT EXISTS app_user (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id VARCHAR(80) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('ADMIN','USER') NOT NULL DEFAULT 'USER',
  failed_attempts TINYINT UNSIGNED NOT NULL DEFAULT 0,
  locked_until DATETIME NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK (failed_attempts <= 3)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS customer (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  phone VARCHAR(24) NOT NULL,
  phone_normalized VARCHAR(24) NOT NULL,
  address VARCHAR(500) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_customer_phone (phone_normalized),
  KEY ix_customer_name (name)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS product (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  category VARCHAR(80) NOT NULL,
  quantity INT UNSIGNED NOT NULL DEFAULT 0,
  unit_price DECIMAL(12,2) UNSIGNED NOT NULL,
  photo_data MEDIUMTEXT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_product_name_category (name, category),
  KEY ix_product_catalog (active, category, name)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS rental_order (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  folio VARCHAR(24) NOT NULL UNIQUE,
  customer_id BIGINT UNSIGNED NOT NULL,
  requested_by BIGINT UNSIGNED NOT NULL,
  event_date DATE NOT NULL,
  delivery_date DATE NOT NULL,
  requested_return_date DATE NOT NULL,
  authorized_return_date DATE NULL,
  rental_days SMALLINT UNSIGNED NULL,
  payment_method ENUM('Efectivo','Tarjeta de crédito','Tarjeta de débito') NOT NULL,
  payment_verified BOOLEAN NOT NULL DEFAULT FALSE,
  payment_verified_by BIGINT UNSIGNED NULL,
  payment_verified_at DATETIME NULL,
  status ENUM('Solicitada','Aprobada','Entregada','Pagada','Devuelta','Rechazada','Cancelada') NOT NULL DEFAULT 'Solicitada',
  subtotal DECIMAL(12,2) UNSIGNED NOT NULL,
  tax DECIMAL(12,2) UNSIGNED NOT NULL,
  total DECIMAL(12,2) UNSIGNED NOT NULL,
  cancellation_reason VARCHAR(500) NULL,
  inventory_deducted BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_order_customer FOREIGN KEY (customer_id) REFERENCES customer(id),
  CONSTRAINT fk_order_requester FOREIGN KEY (requested_by) REFERENCES app_user(id),
  CONSTRAINT fk_order_payment_verifier FOREIGN KEY (payment_verified_by) REFERENCES app_user(id),
  CONSTRAINT ck_order_event_delivery CHECK (delivery_date >= event_date),
  CONSTRAINT ck_order_delivery_return CHECK (requested_return_date >= delivery_date),
  CONSTRAINT ck_order_approved_paid CHECK (status <> 'Aprobada' OR payment_verified),
  KEY ix_orders_customer_date (customer_id, event_date),
  KEY ix_orders_status_date (status, created_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS rental_order_item (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  order_id BIGINT UNSIGNED NOT NULL,
  product_id BIGINT UNSIGNED NULL,
  product_name_snapshot VARCHAR(160) NOT NULL,
  quantity SMALLINT UNSIGNED NOT NULL,
  unit_price_snapshot DECIMAL(12,2) UNSIGNED NOT NULL,
  CONSTRAINT fk_item_order FOREIGN KEY (order_id) REFERENCES rental_order(id) ON DELETE CASCADE,
  CONSTRAINT fk_item_product FOREIGN KEY (product_id) REFERENCES product(id) ON DELETE SET NULL,
  CONSTRAINT ck_item_quantity CHECK (quantity > 0),
  KEY ix_items_order (order_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS order_status_history (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  order_id BIGINT UNSIGNED NOT NULL,
  changed_by BIGINT UNSIGNED NOT NULL,
  old_status VARCHAR(16) NULL,
  new_status VARCHAR(16) NOT NULL,
  detail VARCHAR(500) NULL,
  changed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_history_order FOREIGN KEY (order_id) REFERENCES rental_order(id) ON DELETE CASCADE,
  CONSTRAINT fk_history_user FOREIGN KEY (changed_by) REFERENCES app_user(id),
  KEY ix_history_order_time (order_id, changed_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS app_session (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  token_hash CHAR(64) NOT NULL UNIQUE,
  expires_at DATETIME NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_session_user FOREIGN KEY (user_id) REFERENCES app_user(id) ON DELETE CASCADE,
  KEY ix_session_expiry (expires_at)
) ENGINE=InnoDB;
