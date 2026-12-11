-- 005: address + Google place id for places picked from search
alter table public.places add column if not exists address text;
alter table public.places add column if not exists gplace_id text;
