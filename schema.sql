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
