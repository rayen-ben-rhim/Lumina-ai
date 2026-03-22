-- ============================================================
-- Lumina Learning — Initial Schema
-- Supabase (PostgreSQL) Migration
-- ============================================================

-- Enable required extensions
create extension if not exists "uuid-ossp";

-- ============================================================
-- 1. profiles (extends auth.users)
-- ============================================================
create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text,
  username    text unique,
  email       text,
  avatar_url  text,
  bio         text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- ============================================================
-- 2. user_settings (1:1 with profiles)
-- ============================================================
create table public.user_settings (
  user_id          uuid primary key references public.profiles(id) on delete cascade,
  dark_mode        boolean not null default false,
  language         text    not null default 'en',
  compact_sidebar  boolean not null default false,
  email_notifs     boolean not null default true,
  push_notifs      boolean not null default true,
  weekly_digest    boolean not null default false,
  course_reminders boolean not null default true,
  profile_public   boolean not null default true,
  show_progress    boolean not null default true,
  ai_suggestions   boolean not null default true,
  ai_auto_notes    boolean not null default false,
  ai_difficulty    text    not null default 'adaptive'
    check (ai_difficulty in ('adaptive', 'manual'))
);

alter table public.user_settings enable row level security;

create policy "Users can view own settings"
  on public.user_settings for select
  using (auth.uid() = user_id);

create policy "Users can update own settings"
  on public.user_settings for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can insert own settings"
  on public.user_settings for insert
  with check (auth.uid() = user_id);

-- Now that user_settings exists, add the public profiles policy
create policy "Users can view public profiles"
  on public.profiles for select
  using (
    exists (
      select 1 from public.user_settings us
      where us.user_id = profiles.id and us.profile_public = true
    )
  );

-- ============================================================
-- 3. instructors
-- ============================================================
create table public.instructors (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  role       text,
  image_url  text,
  bio        text,
  created_at timestamptz not null default now()
);

alter table public.instructors enable row level security;

create policy "Instructors readable by authenticated users"
  on public.instructors for select
  using (auth.role() = 'authenticated');

-- ============================================================
-- 4. courses
-- ============================================================
create table public.courses (
  id               uuid primary key default gen_random_uuid(),
  slug             text unique not null,
  title            text not null,
  description      text,
  category         text,
  level            text check (level in ('Beginner', 'Intermediate', 'Advanced')),
  image_url        text,
  duration_minutes integer not null default 0,
  total_lessons    integer not null default 0,
  total_quizzes    integer not null default 0,
  is_ai_enhanced   boolean not null default false,
  instructor_id    uuid references public.instructors(id) on delete set null,
  created_by       uuid references public.profiles(id) on delete set null,
  source_url       text,
  published        boolean not null default false,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create index idx_courses_slug on public.courses(slug);

alter table public.courses enable row level security;

create policy "Courses readable by authenticated users"
  on public.courses for select
  using (auth.role() = 'authenticated');

create policy "Courses insertable by authenticated users"
  on public.courses for insert
  with check (auth.uid() = created_by);

create policy "Courses updatable by creator"
  on public.courses for update
  using (auth.uid() = created_by)
  with check (auth.uid() = created_by);

-- ============================================================
-- 5. modules
-- ============================================================
create table public.modules (
  id               uuid primary key default gen_random_uuid(),
  course_id        uuid not null references public.courses(id) on delete cascade,
  position         integer not null,
  title            text not null,
  duration_minutes integer not null default 0,
  created_at       timestamptz not null default now(),
  unique (course_id, position)
);

create index idx_modules_course_position on public.modules(course_id, position);

alter table public.modules enable row level security;

create policy "Modules readable by authenticated users"
  on public.modules for select
  using (auth.role() = 'authenticated');

create policy "Modules insertable by course creator"
  on public.modules for insert
  with check (
    exists (
      select 1 from public.courses c
      where c.id = course_id and c.created_by = auth.uid()
    )
  );

-- ============================================================
-- 6. lessons
-- ============================================================
create table public.lessons (
  id               uuid primary key default gen_random_uuid(),
  module_id        uuid not null references public.modules(id) on delete cascade,
  position         integer not null,
  display_id       text,
  title            text not null,
  duration_seconds integer not null default 0,
  video_url        text,
  transcript       text,
  summary          text,
  takeaways        jsonb,
  created_at       timestamptz not null default now(),
  unique (module_id, position)
);

create index idx_lessons_module_position on public.lessons(module_id, position);

alter table public.lessons enable row level security;

create policy "Lessons readable by authenticated users"
  on public.lessons for select
  using (auth.role() = 'authenticated');

create policy "Lessons insertable by course creator"
  on public.lessons for insert
  with check (
    exists (
      select 1 from public.modules m
      join public.courses c on c.id = m.course_id
      where m.id = module_id and c.created_by = auth.uid()
    )
  );

-- ============================================================
-- 7. quiz_questions
-- ============================================================
create table public.quiz_questions (
  id            uuid primary key default gen_random_uuid(),
  lesson_id     uuid not null references public.lessons(id) on delete cascade,
  position      integer not null default 0,
  question      text not null,
  options       jsonb not null,
  correct_index integer not null,
  created_at    timestamptz not null default now()
);

alter table public.quiz_questions enable row level security;

create policy "Quiz questions readable by authenticated users"
  on public.quiz_questions for select
  using (auth.role() = 'authenticated');

-- ============================================================
-- 8. enrollments (user <-> course)
-- ============================================================
create table public.enrollments (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references public.profiles(id) on delete cascade,
  course_id         uuid not null references public.courses(id) on delete cascade,
  is_favorite       boolean not null default false,
  progress          integer not null default 0 check (progress >= 0 and progress <= 100),
  lessons_completed integer not null default 0,
  enrolled_at       timestamptz not null default now(),
  last_accessed_at  timestamptz not null default now(),
  completed_at      timestamptz,
  unique (user_id, course_id)
);

create index idx_enrollments_user on public.enrollments(user_id);
create index idx_enrollments_user_course on public.enrollments(user_id, course_id);

alter table public.enrollments enable row level security;

create policy "Users can view own enrollments"
  on public.enrollments for select
  using (auth.uid() = user_id);

create policy "Users can insert own enrollments"
  on public.enrollments for insert
  with check (auth.uid() = user_id);

create policy "Users can update own enrollments"
  on public.enrollments for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own enrollments"
  on public.enrollments for delete
  using (auth.uid() = user_id);

-- ============================================================
-- 9. lesson_progress (per-user per-lesson)
-- ============================================================
create table public.lesson_progress (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references public.profiles(id) on delete cascade,
  lesson_id      uuid not null references public.lessons(id) on delete cascade,
  status         text not null default 'locked'
    check (status in ('locked', 'available', 'completed')),
  completed_at   timestamptz,
  watch_position integer not null default 0,
  unique (user_id, lesson_id)
);

create index idx_lesson_progress_user_lesson on public.lesson_progress(user_id, lesson_id);

alter table public.lesson_progress enable row level security;

create policy "Users can view own lesson progress"
  on public.lesson_progress for select
  using (auth.uid() = user_id);

create policy "Users can insert own lesson progress"
  on public.lesson_progress for insert
  with check (auth.uid() = user_id);

create policy "Users can update own lesson progress"
  on public.lesson_progress for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============================================================
-- 10. quiz_attempts
-- ============================================================
create table public.quiz_attempts (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references public.profiles(id) on delete cascade,
  question_id    uuid not null references public.quiz_questions(id) on delete cascade,
  selected_index integer not null,
  is_correct     boolean not null,
  attempted_at   timestamptz not null default now()
);

alter table public.quiz_attempts enable row level security;

create policy "Users can view own quiz attempts"
  on public.quiz_attempts for select
  using (auth.uid() = user_id);

create policy "Users can insert own quiz attempts"
  on public.quiz_attempts for insert
  with check (auth.uid() = user_id);

-- ============================================================
-- 11. import_jobs (playlist processing pipeline)
-- ============================================================
create table public.import_jobs (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.profiles(id) on delete cascade,
  source_type   text not null check (source_type in ('youtube_playlist', 'pdf_syllabus')),
  source_url    text not null,
  status        text not null default 'extracting'
    check (status in ('extracting', 'analyzing', 'generating', 'synthesizing', 'completed', 'failed')),
  progress      integer not null default 0 check (progress >= 0 and progress <= 100),
  current_step  integer not null default 1 check (current_step >= 1 and current_step <= 4),
  error_message text,
  course_id     uuid references public.courses(id) on delete set null,
  preview_data  jsonb,
  started_at    timestamptz not null default now(),
  completed_at  timestamptz
);

create index idx_import_jobs_user_status on public.import_jobs(user_id, status);

alter table public.import_jobs enable row level security;

create policy "Users can view own import jobs"
  on public.import_jobs for select
  using (auth.uid() = user_id);

create policy "Users can insert own import jobs"
  on public.import_jobs for insert
  with check (auth.uid() = user_id);

create policy "Users can update own import jobs"
  on public.import_jobs for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============================================================
-- 12. activity_log
-- ============================================================
create table public.activity_log (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles(id) on delete cascade,
  event_type text not null,
  title      text not null,
  detail     text,
  metadata   jsonb,
  created_at timestamptz not null default now()
);

create index idx_activity_log_user_created on public.activity_log(user_id, created_at desc);

alter table public.activity_log enable row level security;

create policy "Users can view own activity"
  on public.activity_log for select
  using (auth.uid() = user_id);

create policy "Users can insert own activity"
  on public.activity_log for insert
  with check (auth.uid() = user_id);

-- ============================================================
-- 13. ai_notes (AI-generated per lesson per user)
-- ============================================================
create table public.ai_notes (
  id         uuid primary key default gen_random_uuid(),
  lesson_id  uuid not null references public.lessons(id) on delete cascade,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  time_range text,
  content    text not null,
  created_at timestamptz not null default now()
);

alter table public.ai_notes enable row level security;

create policy "Users can view own AI notes"
  on public.ai_notes for select
  using (auth.uid() = user_id);

create policy "Users can insert own AI notes"
  on public.ai_notes for insert
  with check (auth.uid() = user_id);

create policy "Users can update own AI notes"
  on public.ai_notes for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own AI notes"
  on public.ai_notes for delete
  using (auth.uid() = user_id);
