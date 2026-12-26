-- Günlük toplamlar (Türkiye saatine göre gün)
CREATE TABLE IF NOT EXISTS daily (
  day     TEXT PRIMARY KEY,
  views   INTEGER NOT NULL DEFAULT 0,
  uniques INTEGER NOT NULL DEFAULT 0
);

-- Sayfa bazında günlük görüntülenme
CREATE TABLE IF NOT EXISTS pages (
  day   TEXT NOT NULL,
  path  TEXT NOT NULL,
  views INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, path)
);

-- Günlük tekil ziyaretçi ayırıcı: yalnızca günlük tuzlanmış özet, 3 günden eskisi silinir
CREATE TABLE IF NOT EXISTS seen (
  day TEXT NOT NULL,
  h   TEXT NOT NULL,
  PRIMARY KEY (day, h)
);

-- Ziyaretçi yorumları (status: pending | approved)
CREATE TABLE IF NOT EXISTS comments (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT NOT NULL,
  text       TEXT NOT NULL,
  rating     INTEGER,
  lang       TEXT NOT NULL DEFAULT 'tr',
  status     TEXT NOT NULL DEFAULT 'pending',
  created_at TEXT NOT NULL,
  ip_hash    TEXT
);
CREATE INDEX IF NOT EXISTS comments_status ON comments (status, id);

CREATE TABLE IF NOT EXISTS members(id INTEGER PRIMARY KEY AUTOINCREMENT,name TEXT NOT NULL,email TEXT NOT NULL UNIQUE,phone TEXT,pass TEXT,role TEXT NOT NULL DEFAULT 'Üye',status TEXT NOT NULL DEFAULT 'Beklemede',created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS sessions(h TEXT PRIMARY KEY,member_id INTEGER NOT NULL,exp INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS tries(k TEXT NOT NULL,at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS kv(k TEXT PRIMARY KEY,v TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS resets(h TEXT PRIMARY KEY,member_id INTEGER NOT NULL,exp INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS sends(at TEXT NOT NULL,subject TEXT NOT NULL,total INTEGER NOT NULL);
