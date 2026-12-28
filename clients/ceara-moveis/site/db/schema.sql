-- Ceará Móveis · catálogo do site. Idempotente: pode rodar mais de uma vez.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS produtos (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug            text NOT NULL UNIQUE,
  nome            text NOT NULL,
  categoria       text NOT NULL,
  descricao       text NOT NULL DEFAULT '',
  altura_cm       numeric(7,2),
  largura_cm      numeric(7,2),
  profundidade_cm numeric(7,2),
  material        text,
  observacao      text,
  preco           numeric(10,2) NOT NULL CHECK (preco > 0),
  parcela_12x     numeric(10,2),
  preco_oferta    numeric(10,2),
  fotos           jsonb NOT NULL DEFAULT '[]'::jsonb,
  ativo           boolean NOT NULL DEFAULT true,
  destaque        boolean NOT NULL DEFAULT false,
  ordem           integer NOT NULL DEFAULT 0,
  criado_em       timestamptz NOT NULL DEFAULT now(),
  atualizado_em   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS produtos_categoria_idx ON produtos (categoria, ordem);

CREATE TABLE IF NOT EXISTS login_attempts (
  id      bigserial PRIMARY KEY,
  ip_hash text NOT NULL,
  ok      boolean NOT NULL,
  ts      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS login_attempts_ip_ts_idx ON login_attempts (ip_hash, ts)
