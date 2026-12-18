-- Portal sign-in links (decoded-ops-hub#458). Paste into the SQL editor by hand.
-- Re-check the number against the latest file when this lands.
-- Only a SHA-256 hash of the token is stored; the token itself is never kept.

create table if not exists portal_login_links (
  id uuid primary key default uuid_generate_v4(),
  token_hash text not null unique,
  email text not null,
  expires_at timestamp with time zone not null,
  used_at timestamp with time zone,
  created_at timestamp with time zone not null default now()
);

create index if not exists idx_portal_login_links_email on portal_login_links(email);
create index if not exists idx_portal_login_links_expires_at on portal_login_links(expires_at);

alter table portal_login_links enable row level security;
