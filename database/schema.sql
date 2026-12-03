CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);

CREATE TABLE IF NOT EXISTS services (
  id BIGINT PRIMARY KEY, title TEXT NOT NULL, cat TEXT NOT NULL DEFAULT 'Nail Art',
  price INT NOT NULL DEFAULT 0, mins INT NOT NULL DEFAULT 60, c INT NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT TRUE, img TEXT
);

CREATE TABLE IF NOT EXISTS products (
  id BIGINT PRIMARY KEY, name TEXT NOT NULL, cat TEXT NOT NULL DEFAULT 'Nails',
  price INT NOT NULL DEFAULT 0, sale INT NOT NULL DEFAULT 0,
  stock INT NOT NULL DEFAULT 0 CHECK (stock >= 0), c INT NOT NULL DEFAULT 0, img TEXT
);

CREATE TABLE IF NOT EXISTS bookings (
  id BIGSERIAL PRIMARY KEY, name TEXT NOT NULL, phone TEXT NOT NULL,
  sid BIGINT REFERENCES services(id) ON DELETE SET NULL,
  title TEXT NOT NULL, custom BOOLEAN NOT NULL DEFAULT FALSE,
  date DATE NOT NULL, time TEXT NOT NULL, price INT NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending','Confirmed','Completed','Cancelled')),
  imgs JSONB NOT NULL DEFAULT '[]', notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- one active booking per slot, even under simultaneous requests
CREATE UNIQUE INDEX IF NOT EXISTS uniq_active_slot ON bookings (date, time) WHERE status <> 'Cancelled';

CREATE TABLE IF NOT EXISTS orders (
  id BIGSERIAL PRIMARY KEY, name TEXT NOT NULL, phone TEXT NOT NULL,
  items JSONB NOT NULL, total INT NOT NULL, notes TEXT NOT NULL DEFAULT '',
  paid TEXT NOT NULL DEFAULT 'Unpaid' CHECK (paid IN ('Paid','Unpaid')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS blocked_days (date DATE PRIMARY KEY);
CREATE TABLE IF NOT EXISTS blocked_slots (date DATE NOT NULL, time TEXT NOT NULL, PRIMARY KEY (date, time));

-- public gallery: custom-design uploads are stored here so they can be browsed and moderated
CREATE TABLE IF NOT EXISTS gallery (
  id BIGSERIAL PRIMARY KEY,
  img TEXT NOT NULL,
  title TEXT NOT NULL DEFAULT '',
  bookmarked BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- customer reviews with photos of their done nails
CREATE TABLE IF NOT EXISTS reviews (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  rating INT NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
  text TEXT NOT NULL DEFAULT '',
  imgs JSONB NOT NULL DEFAULT '[]',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- M-Pesa STK (Lipa Na M-Pesa) deposit payments
CREATE TABLE IF NOT EXISTS payments (
  id BIGSERIAL PRIMARY KEY,
  booking_id BIGINT REFERENCES bookings(id) ON DELETE SET NULL,
  phone TEXT NOT NULL,
  amount INT NOT NULL,
  checkout_request_id TEXT,
  merchant_request_id TEXT,
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending','Paid','Failed','Cancelled')),
  result_code INT,
  result_desc TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- starter data (edit or delete from the owner dashboard)
INSERT INTO settings VALUES ('wa', '254700000000') ON CONFLICT DO NOTHING;
INSERT INTO settings VALUES ('pay', '') ON CONFLICT DO NOTHING;
INSERT INTO settings VALUES ('paytype', 'M-Pesa Till Number') ON CONFLICT DO NOTHING;
INSERT INTO settings VALUES ('siteurl', '') ON CONFLICT DO NOTHING;
INSERT INTO services (id,title,cat,price,mins,c) VALUES
 (1,'Classic Gel Polish','Gel Polish',1500,60,0),(2,'Acrylic Full Set','Acrylics',3500,120,1),
 (3,'BIAB Overlay','BIAB',3000,90,2),(4,'Chrome Nail Art','Nail Art',2800,90,3),
 (5,'Spa Pedicure','Pedicure',2200,75,4),(6,'French Tips Acrylic','Acrylics',3800,120,5),
 (7,'Cluster Lash Installation','Lashes',2500,90,6)
ON CONFLICT DO NOTHING;
INSERT INTO products (id,name,cat,price,sale,stock,c) VALUES
 (1,'Press-on Nails Set','Nails',1800,1400,12,6),(2,'Cuticle Oil','Nails',600,0,30,7),
 (3,'Lash Strips (3 pairs)','Lashes',900,0,0,1),(4,'Lash Glue','Lashes',500,0,18,0),
 (5,'Lash Serum','Lashes',1600,1300,7,3),(6,'Cluster Lash Installation','Lashes',2500,0,0,2)
ON CONFLICT DO NOTHING;
