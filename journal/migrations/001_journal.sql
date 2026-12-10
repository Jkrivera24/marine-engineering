create table days (
  id text primary key,
  owner text not null,
  log_date date not null,
  watch text not null,
  voyage text not null default '',
  plant_note text not null default '',
  handover text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (owner, log_date, watch)
);

create table works (
  id text primary key,
  owner text not null,
  day_id text not null references days (id) on delete cascade,
  title text not null,
  detail text not null default '',
  system text not null default 'General',
  status text not null default 'done',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table ideas (
  id text primary key,
  owner text not null,
  day_id text references days (id) on delete set null,
  title text not null,
  system text not null default 'General',
  symptom text not null default '',
  hypothesis text not null default '',
  next_check text not null default '',
  finding text not null default '',
  status text not null default 'open',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index days_owner_log_idx on days (owner, log_date desc);
create index works_day_idx on works (day_id, sort_order);
create index works_owner_idx on works (owner);
create index ideas_owner_updated_idx on ideas (owner, updated_at desc);
create index ideas_day_idx on ideas (day_id);
