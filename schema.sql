-- شغّل هذا الملف مرة واحدة في Supabase > SQL Editor
create table if not exists jobs_users (
  uid text primary key,
  username text not null,
  updated_at timestamptz not null default now()
);
create table if not exists jobs_ads (
  id bigint generated always as identity primary key,
  uid text not null,
  username text not null,
  type text not null check (type in ('job','seeker')),
  title text not null,
  company text default '',
  location text default '',
  description text not null,
  price numeric not null check (price >= 0),
  contact text not null,
  created_at timestamptz not null default now()
);
create table if not exists jobs_rewards (
  payment_id text primary key,
  uid text not null,
  amount numeric not null,
  txid text,
  created_at timestamptz not null default now()
);
create table if not exists jobs_lock ( id int primary key );

-- لا يصل أحد للجداول إلا الخادم
alter table jobs_users enable row level security;
alter table jobs_ads enable row level security;
alter table jobs_rewards enable row level security;
alter table jobs_lock enable row level security;
grant all on jobs_users, jobs_ads, jobs_rewards, jobs_lock to service_role;
