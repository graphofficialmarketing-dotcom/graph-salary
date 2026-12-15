-- วางทั้งหมดใน Supabase > SQL Editor แล้วกด Run (รันซ้ำได้ ข้อมูลเดิมไม่หาย)

-- 1) รายชื่ออีเมลที่มีสิทธิ์ใช้งาน
create table if not exists public.members (
  email text primary key,
  added_at timestamptz not null default now()
);

-- 2) ที่เก็บข้อมูลพนักงานและไฟล์ Batch
create table if not exists public.docs (
  path text primary key,
  coll text not null,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by text
);
create index if not exists docs_coll on public.docs (coll);

-- 3) ตรวจว่าคนที่ล็อกอินอยู่ในรายชื่อหรือไม่
create or replace function public.is_payroll_member() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.members m
    where lower(m.email) = lower(auth.jwt() ->> 'email')
  );
$$;

-- 4) บันทึกว่าใครแก้ล่าสุด
create or replace function public.docs_stamp() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  new.updated_by := auth.jwt() ->> 'email';
  return new;
end $$;
drop trigger if exists docs_stamp on public.docs;
create trigger docs_stamp before insert or update on public.docs
  for each row execute function public.docs_stamp();

-- 5) กันสิทธิ์: ต้องล็อกอินและอยู่ในรายชื่อเท่านั้น
alter table public.members enable row level security;
alter table public.docs enable row level security;
revoke all on public.members from anon, authenticated;
revoke all on public.docs from anon, authenticated;
grant select, insert, update, delete on public.docs to authenticated;
revoke all on function public.is_payroll_member() from public, anon;
grant execute on function public.is_payroll_member() to authenticated;

drop policy if exists payroll_members on public.docs;
create policy payroll_members on public.docs for all to authenticated
  using ((select public.is_payroll_member()))
  with check ((select public.is_payroll_member()));
