-- Espaço Móveis · catálogo do site. Idempotente: pode rodar mais de uma vez.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS produtos (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug          text NOT NULL UNIQUE,
  nome          text NOT NULL,
  categoria     text NOT NULL,
  cores         jsonb NOT NULL DEFAULT '[]'::jsonb,
  fotos         jsonb NOT NULL DEFAULT '[]'::jsonb,
  avista        numeric(10,2) NOT NULL CHECK (avista > 0),
  total_cartao  numeric(10,2) NOT NULL CHECK (total_cartao > 0),
  parcelas      integer NOT NULL DEFAULT 12 CHECK (parcelas BETWEEN 1 AND 24),
  dims          jsonb NOT NULL DEFAULT '{}'::jsonb,
  info          jsonb NOT NULL DEFAULT '[]'::jsonb,
  ativo         boolean NOT NULL DEFAULT true,
  destaque      boolean NOT NULL DEFAULT false,
  ordem         integer NOT NULL DEFAULT 0,
  criado_em     timestamptz NOT NULL DEFAULT now(),
  atualizado_em timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS produtos_categoria_idx ON produtos (categoria, ordem);

CREATE TABLE IF NOT EXISTS login_attempts (
  id      bigserial PRIMARY KEY,
  ip_hash text NOT NULL,
  ok      boolean NOT NULL,
  ts      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS login_attempts_ip_ts_idx ON login_attempts (ip_hash, ts)
