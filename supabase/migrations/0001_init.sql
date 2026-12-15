-- CFC Logistics: initial schema.
-- Mirrors src/lib/domain/types.ts exactly.
--
-- SECURITY MODEL: we write our own auth (not Supabase Auth), so Postgres has no idea who
-- the "current user" is and auth.uid() based policies are impossible. Therefore:
--   * RLS is ENABLED on every table with NO policies => the anon/public key can read nothing.
--   * Only our Next.js server talks to the DB, using the SERVICE ROLE key (never exposed to the browser).
--   * Permissions are enforced in server code (src/lib/auth/dal.ts).

create extension if not exists "pgcrypto";

create type shipment_mode   as enum ('sea', 'air', 'express');
create type shipment_status as enum (
  'received','processing','departed_nigeria','in_transit','arrived_destination',
  'customs','out_for_delivery','delivered','on_hold','exception'
);
create type carrier         as enum ('cfc', 'dhl', 'fedex');
create type quote_status    as enum ('new', 'contacted', 'closed');
create type staff_role      as enum ('admin', 'staff');

create table staff_users (
  id            uuid primary key default gen_random_uuid(),
  email         text not null unique check (email = lower(email)),
  name          text not null,
  password_hash text not null,
  role          staff_role not null default 'staff',
  created_at    timestamptz not null default now()
);

create table shipments (
  id                      uuid primary key default gen_random_uuid(),
  tracking_number         text not null unique,
  mode                    shipment_mode not null,
  carrier                 carrier not null default 'cfc',
  carrier_tracking_number text,
  status                  shipment_status not null default 'received',

  sender_name          text not null,
  sender_phone         text not null,
  receiver_name        text not null,
  receiver_phone       text not null,
  receiver_address     text not null,
  destination_country  text not null,
  destination_city     text not null,

  description          text not null,
  packages             integer not null default 1 check (packages > 0),
  weight_kg            numeric(10,2),
  volume_cbm           numeric(10,3),
  vessel_or_flight     text,
  estimated_delivery   date,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index shipments_status_idx  on shipments (status);
create index shipments_created_idx on shipments (created_at desc);
create index shipments_carrier_tn_idx on shipments (upper(carrier_tracking_number));

create table tracking_events (
  id          uuid primary key default gen_random_uuid(),
  shipment_id uuid not null references shipments(id) on delete cascade,
  status      shipment_status not null,
  location    text not null,
  note        text not null default '',
  created_by  text not null,
  created_at  timestamptz not null default now()
);
create index tracking_events_shipment_idx on tracking_events (shipment_id, created_at desc);

create table quote_requests (
  id                   uuid primary key default gen_random_uuid(),
  name                 text not null,
  phone                text not null,
  email                text,
  destination_country  text not null,
  mode                 text not null check (mode in ('sea','air','express','not_sure')),
  item_description     text not null,
  estimated_weight_kg  numeric(10,2),
  status               quote_status not null default 'new',
  created_at           timestamptz not null default now()
);

alter table staff_users     enable row level security;
alter table shipments       enable row level security;
alter table tracking_events enable row level security;
alter table quote_requests  enable row level security;
-- (intentionally no policies: deny-all for anon/authenticated roles; service role bypasses RLS)
