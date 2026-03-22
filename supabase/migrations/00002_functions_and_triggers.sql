-- ============================================================
-- Lumina Learning — Functions & Triggers
-- ============================================================

-- ============================================================
-- Auto-create profile + settings when a new auth user signs up
-- ============================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    new.email
  );

  insert into public.user_settings (user_id)
  values (new.id);

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- ============================================================
-- Auto-update updated_at on profiles
-- ============================================================
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger on_profile_updated
  before update on public.profiles
  for each row
  execute function public.set_updated_at();

create trigger on_course_updated
  before update on public.courses
  for each row
  execute function public.set_updated_at();

-- ============================================================
-- Recalculate enrollment progress when lesson_progress changes
-- ============================================================
create or replace function public.update_enrollment_progress()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
declare
  v_course_id   uuid;
  v_total       integer;
  v_completed   integer;
  v_progress    integer;
begin
  -- Find the course_id for this lesson
  select c.id into v_course_id
  from public.lessons l
  join public.modules m on m.id = l.module_id
  join public.courses c on c.id = m.course_id
  where l.id = coalesce(new.lesson_id, old.lesson_id);

  if v_course_id is null then
    return coalesce(new, old);
  end if;

  -- Count total lessons in course
  select count(*) into v_total
  from public.lessons l
  join public.modules m on m.id = l.module_id
  where m.course_id = v_course_id;

  -- Count completed lessons for this user in this course
  select count(*) into v_completed
  from public.lesson_progress lp
  join public.lessons l on l.id = lp.lesson_id
  join public.modules m on m.id = l.module_id
  where m.course_id = v_course_id
    and lp.user_id = coalesce(new.user_id, old.user_id)
    and lp.status = 'completed';

  -- Calculate percentage
  if v_total > 0 then
    v_progress := round((v_completed::numeric / v_total::numeric) * 100);
  else
    v_progress := 0;
  end if;

  -- Upsert enrollment
  update public.enrollments
  set
    progress          = v_progress,
    lessons_completed = v_completed,
    last_accessed_at  = now(),
    completed_at      = case when v_progress >= 100 then now() else null end
  where user_id  = coalesce(new.user_id, old.user_id)
    and course_id = v_course_id;

  return coalesce(new, old);
end;
$$;

create trigger on_lesson_progress_changed
  after insert or update on public.lesson_progress
  for each row
  execute function public.update_enrollment_progress();

-- ============================================================
-- Log activity when a lesson is completed
-- ============================================================
create or replace function public.log_lesson_completed()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
declare
  v_lesson_title text;
begin
  if new.status = 'completed' and (old is null or old.status != 'completed') then
    select l.title into v_lesson_title
    from public.lessons l where l.id = new.lesson_id;

    insert into public.activity_log (user_id, event_type, title, detail, metadata)
    values (
      new.user_id,
      'lesson_completed',
      'Lesson Completed',
      v_lesson_title,
      jsonb_build_object('lesson_id', new.lesson_id)
    );
  end if;
  return new;
end;
$$;

create trigger on_lesson_completed
  after insert or update on public.lesson_progress
  for each row
  execute function public.log_lesson_completed();

-- ============================================================
-- Enable Supabase Realtime for import_jobs (processing page)
-- ============================================================
alter publication supabase_realtime add table public.import_jobs;
