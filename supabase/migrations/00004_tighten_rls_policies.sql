-- Tighten RLS: users should only see courses they created or are enrolled in.
-- This prevents User A from seeing User B's courses.

-- ── Courses: only visible to creator or enrolled users ──
drop policy if exists "Courses readable by authenticated users" on public.courses;

create policy "Users can view own courses"
  on public.courses for select
  using (
    created_by = auth.uid()
    or exists (
      select 1 from public.enrollments e
      where e.course_id = id and e.user_id = auth.uid()
    )
  );

-- ── Modules: only visible if user owns/enrolled in the parent course ──
drop policy if exists "Modules readable by authenticated users" on public.modules;

create policy "Users can view modules of own courses"
  on public.modules for select
  using (
    exists (
      select 1 from public.courses c
      where c.id = course_id
      and (
        c.created_by = auth.uid()
        or exists (
          select 1 from public.enrollments e
          where e.course_id = c.id and e.user_id = auth.uid()
        )
      )
    )
  );

-- ── Lessons: only visible if user owns/enrolled in the parent course ──
drop policy if exists "Lessons readable by authenticated users" on public.lessons;

create policy "Users can view lessons of own courses"
  on public.lessons for select
  using (
    exists (
      select 1 from public.modules m
      join public.courses c on c.id = m.course_id
      where m.id = module_id
      and (
        c.created_by = auth.uid()
        or exists (
          select 1 from public.enrollments e
          where e.course_id = c.id and e.user_id = auth.uid()
        )
      )
    )
  );

-- ── Quiz questions: only visible if user owns/enrolled in the parent course ──
drop policy if exists "Quiz questions readable by authenticated users" on public.quiz_questions;

create policy "Users can view quizzes of own courses"
  on public.quiz_questions for select
  using (
    exists (
      select 1 from public.lessons l
      join public.modules m on m.id = l.module_id
      join public.courses c on c.id = m.course_id
      where l.id = lesson_id
      and (
        c.created_by = auth.uid()
        or exists (
          select 1 from public.enrollments e
          where e.course_id = c.id and e.user_id = auth.uid()
        )
      )
    )
  );
