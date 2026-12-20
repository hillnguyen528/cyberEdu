-- Đấu trường (Cyber Range) cyberEdu. Chạy tự động khi khởi động (CREATE ... IF NOT EXISTS).
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(60) UNIQUE NOT NULL,
  display_name VARCHAR(120) NOT NULL,
  role VARCHAR(10) NOT NULL DEFAULT 'player' CHECK (role IN ('admin', 'player')),
  team VARCHAR(20) CHECK (team IN ('alpha', 'bravo', 'charlie', 'delta')),
  class_name VARCHAR(200),
  source VARCHAR(20) NOT NULL DEFAULT 'training',
  disabled BOOLEAN NOT NULL DEFAULT FALSE,
  last_login TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS exercises (
  id UUID PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'running', 'paused', 'finished')),
  duration_min INTEGER NOT NULL DEFAULT 45,
  state JSONB NOT NULL DEFAULT '{}',
  created_by INTEGER REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  started_at TIMESTAMPTZ,
  ended_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS events (
  id BIGSERIAL PRIMARY KEY,
  exercise_id UUID REFERENCES exercises(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id),
  team VARCHAR(20),
  kind VARCHAR(30) NOT NULL,
  command TEXT,
  message TEXT,
  ok BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS scores (
  id BIGSERIAL PRIMARY KEY,
  exercise_id UUID NOT NULL REFERENCES exercises(id) ON DELETE CASCADE,
  team VARCHAR(20) NOT NULL,
  category VARCHAR(40) NOT NULL,
  points INTEGER NOT NULL,
  reason TEXT,
  user_id INTEGER REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Nhật ký quản trị & đăng nhập (kể cả thao tác bị từ chối)
CREATE TABLE IF NOT EXISTS audit (
  id BIGSERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  action VARCHAR(60) NOT NULL,
  detail TEXT,
  ip VARCHAR(64),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS settings (
  key VARCHAR(40) PRIMARY KEY,
  value JSONB NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_events_ex ON events(exercise_id, created_at);
CREATE INDEX IF NOT EXISTS idx_scores_ex ON scores(exercise_id, team);
CREATE INDEX IF NOT EXISTS idx_audit_t ON audit(created_at);
