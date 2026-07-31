import { queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";

/*
 * Shared React Query layer. All Supabase reads go through these hooks so
 * pages share one cache entry per dataset instead of refetching on every
 * mount. Query keys always include the user id.
 */

/* ── Enrollments (dashboard + courses page) ─────────────────────── */

export interface EnrolledCourse {
  id: string;
  slug: string;
  title: string;
  image_url: string | null;
  level: string | null;
  category: string | null;
  is_ai_enhanced: boolean;
  total_lessons: number;
  instructor_name: string | null;
  progress: number;
  lessons_completed: number;
  is_favorite: boolean;
  completed_at: string | null;
}

export function enrollmentsQueryOptions(userId: string | undefined) {
  return queryOptions({
    queryKey: ["enrollments", userId],
    enabled: !!userId,
    queryFn: async (): Promise<EnrolledCourse[]> => {
      const { data } = await supabase
        .from("enrollments")
        .select(`
          progress, lessons_completed, is_favorite, completed_at,
          courses (
            id, slug, title, image_url, level, category, is_ai_enhanced, total_lessons,
            instructor:instructors ( name )
          )
        `)
        .eq("user_id", userId!)
        .order("last_accessed_at", { ascending: false });

      return (data ?? [])
        .filter((e: any) => e.courses)
        .map((e: any) => ({
          id: e.courses.id,
          slug: e.courses.slug,
          title: e.courses.title,
          image_url: e.courses.image_url,
          level: e.courses.level,
          category: e.courses.category,
          is_ai_enhanced: e.courses.is_ai_enhanced,
          total_lessons: e.courses.total_lessons,
          instructor_name: e.courses.instructor?.name ?? null,
          progress: e.progress ?? 0,
          lessons_completed: e.lessons_completed ?? 0,
          is_favorite: e.is_favorite ?? false,
          completed_at: e.completed_at ?? null,
        }));
    },
  });
}

export function useEnrollments() {
  const { user } = useAuth();
  return useQuery(enrollmentsQueryOptions(user?.id));
}

/* ── Dashboard stats (lessons completed + quiz average) ─────────── */

export interface LearningStats {
  lessonsCompleted: number;
  avgScore: number;
}

export function useLearningStats() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["learning-stats", user?.id],
    enabled: !!user,
    queryFn: async (): Promise<LearningStats> => {
      const [lessonRes, quizRes] = await Promise.all([
        supabase
          .from("lesson_progress")
          .select("id", { count: "exact", head: true })
          .eq("user_id", user!.id)
          .eq("status", "completed"),
        supabase
          .from("quiz_attempts")
          .select("is_correct")
          .eq("user_id", user!.id),
      ]);

      const attempts = ((quizRes.data ?? []) as { is_correct: boolean }[]);
      let avgScore = 0;
      if (attempts.length > 0) {
        const correct = attempts.filter((q) => q.is_correct).length;
        avgScore = Math.round((correct / attempts.length) * 100);
      }

      return { lessonsCompleted: lessonRes.count ?? 0, avgScore };
    },
  });
}

/* ── Recent activity ────────────────────────────────────────────── */

export interface ActivityItem {
  id: string;
  event_type: string;
  title: string;
  detail: string | null;
  created_at: string;
}

export function useRecentActivity() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["recent-activity", user?.id],
    enabled: !!user,
    queryFn: async (): Promise<ActivityItem[]> => {
      const { data } = await supabase
        .from("activity_log")
        .select("id, event_type, title, detail, created_at")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false })
        .limit(5);
      return data ?? [];
    },
  });
}

/* ── User settings (shared by AuthContext + Settings page) ──────── */

export interface UserSettings {
  dark_mode: boolean;
  language: string;
  compact_sidebar: boolean;
  email_notifs: boolean;
  push_notifs: boolean;
  weekly_digest: boolean;
  course_reminders: boolean;
  profile_public: boolean;
  show_progress: boolean;
  ai_suggestions: boolean;
  ai_auto_notes: boolean;
  ai_difficulty: "adaptive" | "manual";
}

export function userSettingsQueryOptions(userId: string | undefined) {
  return queryOptions({
    queryKey: ["user-settings", userId],
    enabled: !!userId,
    queryFn: async (): Promise<UserSettings | null> => {
      const { data } = await supabase
        .from("user_settings")
        .select(
          "dark_mode, language, compact_sidebar, email_notifs, push_notifs, weekly_digest, course_reminders, profile_public, show_progress, ai_suggestions, ai_auto_notes, ai_difficulty"
        )
        .eq("user_id", userId!)
        .single();
      return (data as UserSettings | null) ?? null;
    },
  });
}

export function useUserSettings() {
  const { user } = useAuth();
  return useQuery(userSettingsQueryOptions(user?.id));
}

/* ── Profile ────────────────────────────────────────────────────── */

export interface ProfileData {
  full_name: string;
  username: string;
  email: string;
  bio: string;
  avatar_url: string | null;
}

export function useProfile() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["profile", user?.id],
    enabled: !!user,
    queryFn: async (): Promise<ProfileData> => {
      const { data } = await supabase
        .from("profiles")
        .select("full_name, username, email, bio, avatar_url")
        .eq("id", user!.id)
        .single();
      const d = data as any;
      return {
        full_name: d?.full_name ?? "",
        username: d?.username ?? "",
        email: d?.email ?? user!.email ?? "",
        bio: d?.bio ?? "",
        avatar_url: d?.avatar_url ?? null,
      };
    },
  });
}

/* ── Course detail (course + modules + lessons + progress) ──────── */

export interface LessonRow {
  id: string;
  display_id: string | null;
  title: string;
  duration_seconds: number;
  position: number;
  status: "locked" | "available" | "completed";
}

export interface ModuleRow {
  id: string;
  position: number;
  title: string;
  duration_minutes: number;
  lessons: LessonRow[];
}

export interface CourseDetail {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  category: string | null;
  level: string | null;
  image_url: string | null;
  duration_minutes: number;
  total_lessons: number;
  total_quizzes: number;
  is_ai_enhanced: boolean;
  instructor: {
    name: string;
    role: string | null;
    image_url: string | null;
    bio: string | null;
  } | null;
  modules: ModuleRow[];
  progress: number;
  lessons_completed: number;
}

export function courseDetailQueryOptions(slug: string | undefined, userId: string | undefined) {
  return queryOptions({
    queryKey: ["course", slug, userId],
    enabled: !!slug && !!userId,
    queryFn: async (): Promise<CourseDetail | null> => {
      // Hop 1: course + instructor + modules + lessons in a single request
      const { data: courseRow, error } = await supabase
        .from("courses")
        .select(`
          id, slug, title, description, category, level, image_url,
          duration_minutes, total_lessons, total_quizzes, is_ai_enhanced,
          instructor:instructors ( name, role, image_url, bio ),
          modules (
            id, position, title, duration_minutes,
            lessons ( id, display_id, title, duration_seconds, position )
          )
        `)
        .eq("slug", slug!)
        .single();

      if (error || !courseRow) return null;

      const modulesData = ([...((courseRow as any).modules ?? [])] as any[]).sort(
        (a, b) => a.position - b.position
      );
      const allLessonIds = modulesData.flatMap((m: any) =>
        (m.lessons ?? []).map((l: any) => l.id)
      );

      // Hop 2: enrollment + lesson progress in parallel
      const [{ data: enrollment }, progressRes] = await Promise.all([
        supabase
          .from("enrollments")
          .select("progress, lessons_completed")
          .eq("user_id", userId!)
          .eq("course_id", (courseRow as any).id)
          .single(),
        allLessonIds.length > 0
          ? supabase
              .from("lesson_progress")
              .select("lesson_id, status")
              .eq("user_id", userId!)
              .in("lesson_id", allLessonIds)
          : Promise.resolve({ data: [] as { lesson_id: string; status: string }[] }),
      ]);

      const lessonStatuses: Record<string, string> = {};
      for (const row of progressRes.data ?? []) {
        lessonStatuses[row.lesson_id] = row.status;
      }

      const modules: ModuleRow[] = modulesData.map((m: any) => ({
        id: m.id,
        position: m.position,
        title: m.title,
        duration_minutes: m.duration_minutes,
        lessons: [...(m.lessons ?? [])]
          .sort((a: any, b: any) => a.position - b.position)
          .map((l: any) => ({
            id: l.id,
            display_id: l.display_id,
            title: l.title,
            duration_seconds: l.duration_seconds,
            position: l.position,
            status: (lessonStatuses[l.id] as LessonRow["status"]) ?? "available",
          })),
      }));

      const c = courseRow as any;
      return {
        id: c.id,
        slug: c.slug,
        title: c.title,
        description: c.description,
        category: c.category,
        level: c.level,
        image_url: c.image_url,
        duration_minutes: c.duration_minutes,
        total_lessons: c.total_lessons,
        total_quizzes: c.total_quizzes,
        is_ai_enhanced: c.is_ai_enhanced,
        instructor: c.instructor as CourseDetail["instructor"],
        modules,
        progress: (enrollment as any)?.progress ?? 0,
        lessons_completed: (enrollment as any)?.lessons_completed ?? 0,
      };
    },
  });
}

export function useCourseDetail(slug: string | undefined) {
  const { user } = useAuth();
  return useQuery(courseDetailQueryOptions(slug, user?.id));
}

/** Prefetch a course on hover so opening it renders instantly. */
export function usePrefetchCourse() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useCallback(
    (slug: string) => {
      if (!user) return;
      queryClient.prefetchQuery(courseDetailQueryOptions(slug, user.id));
    },
    [queryClient, user]
  );
}

/* ── Lesson detail (lesson + siblings + quiz + notes + progress) ── */

export interface SiblingLesson {
  id: string;
  title: string;
  position: number;
}

export interface QuizQ {
  id: string;
  question: string;
  options: string[];
  correct_index: number;
}

export interface AINote {
  time_range: string | null;
  content: string;
}

export interface LessonDetail {
  id: string;
  title: string;
  display_id: string | null;
  video_url: string | null;
  duration_seconds: number;
  summary: string | null;
  takeaways: string[] | null;
  module_id: string;
  module_title: string;
  module_position: number;
  course_id: string;
  course_title: string;
  course_slug: string;
  siblings: SiblingLesson[];
  quizzes: QuizQ[];
  aiNotes: AINote[];
  completed: boolean;
}

export function lessonDetailQueryOptions(id: string | undefined, userId: string | undefined) {
  return queryOptions({
    queryKey: ["lesson", id, userId],
    enabled: !!id && !!userId,
    queryFn: async (): Promise<LessonDetail | null> => {
      // Hop 1: lesson + module (with sibling lessons) + course in one request
      const { data: lessonRow } = await supabase
        .from("lessons")
        .select(`
          id, title, display_id, video_url, duration_seconds, summary, takeaways,
          module:modules (
            id, title, position,
            course:courses ( id, title, slug ),
            lessons ( id, title, position )
          )
        `)
        .eq("id", id!)
        .single();

      if (!lessonRow || !(lessonRow as any).module) return null;

      const mod = (lessonRow as any).module;
      const course = mod.course;
      const siblings: SiblingLesson[] = [...(mod.lessons ?? [])].sort(
        (a: any, b: any) => a.position - b.position
      );

      // Hop 2: quiz questions + AI notes + completion status in parallel
      const [quizRes, notesRes, progressRes] = await Promise.all([
        supabase
          .from("quiz_questions")
          .select("id, question, options, correct_index")
          .eq("lesson_id", id!)
          .order("position", { ascending: true }),
        supabase
          .from("ai_notes")
          .select("time_range, content")
          .eq("lesson_id", id!)
          .eq("user_id", userId!)
          .order("created_at", { ascending: true }),
        supabase
          .from("lesson_progress")
          .select("status")
          .eq("user_id", userId!)
          .eq("lesson_id", id!)
          .single(),
      ]);

      const l = lessonRow as any;
      return {
        id: l.id,
        title: l.title,
        display_id: l.display_id,
        video_url: l.video_url,
        duration_seconds: l.duration_seconds,
        summary: l.summary,
        takeaways: l.takeaways as string[] | null,
        module_id: mod.id,
        module_title: mod.title,
        module_position: mod.position,
        course_id: course.id,
        course_title: course.title,
        course_slug: course.slug,
        siblings,
        quizzes: (quizRes.data ?? []).map((q: any) => ({
          id: q.id,
          question: q.question,
          options: q.options as string[],
          correct_index: q.correct_index,
        })),
        aiNotes: (notesRes.data ?? []) as AINote[],
        completed: (progressRes.data as any)?.status === "completed",
      };
    },
  });
}

export function useLessonDetail(id: string | undefined) {
  const { user } = useAuth();
  return useQuery(lessonDetailQueryOptions(id, user?.id));
}
