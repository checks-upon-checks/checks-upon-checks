-- Toolshelf: made-up example code. Never run or deploy it.
create table users (
  id bigserial primary key,
  email text not null unique,
  first_name text,
  neighbourhood text,
  phone text,
  credit_cents bigint not null default 0
);
create table sign_in_codes (email text not null, code_hash text not null, expires_at timestamptz not null);
create table tools (
  id bigserial primary key,
  lender_id bigint not null references users (id),
  name text not null,
  listed boolean not null default false
);
create table bookings (
  id bigserial primary key,
  tool_id bigint not null references tools (id),
  borrower_id bigint not null references users (id),
  starts_on date not null,
  pickup_address text not null,
  cancelled_at timestamptz
);
create table payment_events (
  id bigserial primary key,
  event_id text not null,
  user_id bigint not null references users (id),
  cents bigint not null
);
create index payment_events_event_id on payment_events (event_id);
create table photos (id bigserial primary key, user_id bigint not null references users (id), bytes bytea not null);
