create extension if not exists "pgcrypto";

create table if not exists students (
  id uuid primary key default gen_random_uuid(),
  first_name text not null,
  last_name text not null,
  email text unique,
  grade_level int not null check (grade_level between 1 and 12),
  advisor text not null,
  risk_level text not null check (risk_level in ('low','medium','high')),
  enrolled_at timestamptz not null default now(),
  unique (first_name, last_name, grade_level, advisor)
);

create table if not exists courses (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references students(id) on delete cascade,
  name text not null,
  teacher text not null,
  term text not null,
  percent_complete numeric(5,2) not null check (percent_complete between 0 and 100),
  unique (student_id, name, teacher, term)
);

create table if not exists grades (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references students(id) on delete cascade,
  course_id uuid references courses(id) on delete set null,
  assignment text not null,
  score numeric(8,2) not null,
  possible_score numeric(8,2) not null,
  status text not null check (status in ('submitted','missing','late')),
  due_date date not null,
  unique (student_id, assignment, due_date)
);

create table if not exists attendance (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references students(id) on delete cascade,
  date date not null,
  status text not null check (status in ('present','absent','tardy')),
  unique (student_id, date)
);

create table if not exists notes (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references students(id) on delete cascade,
  created_at timestamptz not null default now(),
  category text not null,
  content text not null,
  created_by text not null
);

create table if not exists milestones (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references students(id) on delete cascade,
  title text not null,
  date date not null,
  status text not null check (status in ('achieved','upcoming','missed')),
  unique (student_id, title, date)
);

alter table students enable row level security;
alter table courses enable row level security;
alter table grades enable row level security;
alter table attendance enable row level security;
alter table notes enable row level security;
alter table milestones enable row level security;

create policy "Authenticated can read students" on students for select to authenticated using (true);
create policy "Authenticated can read courses" on courses for select to authenticated using (true);
create policy "Authenticated can read grades" on grades for select to authenticated using (true);
create policy "Authenticated can read attendance" on attendance for select to authenticated using (true);
create policy "Authenticated can read notes" on notes for select to authenticated using (true);
create policy "Authenticated can read milestones" on milestones for select to authenticated using (true);
