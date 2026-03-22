export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          username: string | null;
          email: string | null;
          avatar_url: string | null;
          bio: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          username?: string | null;
          email?: string | null;
          avatar_url?: string | null;
          bio?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string | null;
          username?: string | null;
          email?: string | null;
          avatar_url?: string | null;
          bio?: string | null;
          updated_at?: string;
        };
      };
      user_settings: {
        Row: {
          user_id: string;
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
        };
        Insert: {
          user_id: string;
          dark_mode?: boolean;
          language?: string;
          compact_sidebar?: boolean;
          email_notifs?: boolean;
          push_notifs?: boolean;
          weekly_digest?: boolean;
          course_reminders?: boolean;
          profile_public?: boolean;
          show_progress?: boolean;
          ai_suggestions?: boolean;
          ai_auto_notes?: boolean;
          ai_difficulty?: "adaptive" | "manual";
        };
        Update: {
          dark_mode?: boolean;
          language?: string;
          compact_sidebar?: boolean;
          email_notifs?: boolean;
          push_notifs?: boolean;
          weekly_digest?: boolean;
          course_reminders?: boolean;
          profile_public?: boolean;
          show_progress?: boolean;
          ai_suggestions?: boolean;
          ai_auto_notes?: boolean;
          ai_difficulty?: "adaptive" | "manual";
        };
      };
      instructors: {
        Row: {
          id: string;
          name: string;
          role: string | null;
          image_url: string | null;
          bio: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          role?: string | null;
          image_url?: string | null;
          bio?: string | null;
          created_at?: string;
        };
        Update: {
          name?: string;
          role?: string | null;
          image_url?: string | null;
          bio?: string | null;
        };
      };
      courses: {
        Row: {
          id: string;
          slug: string;
          title: string;
          description: string | null;
          category: string | null;
          level: "Beginner" | "Intermediate" | "Advanced" | null;
          image_url: string | null;
          duration_minutes: number;
          total_lessons: number;
          total_quizzes: number;
          is_ai_enhanced: boolean;
          instructor_id: string | null;
          created_by: string | null;
          source_url: string | null;
          published: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          title: string;
          description?: string | null;
          category?: string | null;
          level?: "Beginner" | "Intermediate" | "Advanced" | null;
          image_url?: string | null;
          duration_minutes?: number;
          total_lessons?: number;
          total_quizzes?: number;
          is_ai_enhanced?: boolean;
          instructor_id?: string | null;
          created_by?: string | null;
          source_url?: string | null;
          published?: boolean;
        };
        Update: {
          slug?: string;
          title?: string;
          description?: string | null;
          category?: string | null;
          level?: "Beginner" | "Intermediate" | "Advanced" | null;
          image_url?: string | null;
          duration_minutes?: number;
          total_lessons?: number;
          total_quizzes?: number;
          is_ai_enhanced?: boolean;
          instructor_id?: string | null;
          source_url?: string | null;
          published?: boolean;
        };
      };
      modules: {
        Row: {
          id: string;
          course_id: string;
          position: number;
          title: string;
          duration_minutes: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          course_id: string;
          position: number;
          title: string;
          duration_minutes?: number;
        };
        Update: {
          position?: number;
          title?: string;
          duration_minutes?: number;
        };
      };
      lessons: {
        Row: {
          id: string;
          module_id: string;
          position: number;
          display_id: string | null;
          title: string;
          duration_seconds: number;
          video_url: string | null;
          transcript: string | null;
          summary: string | null;
          takeaways: Json | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          module_id: string;
          position: number;
          display_id?: string | null;
          title: string;
          duration_seconds?: number;
          video_url?: string | null;
          transcript?: string | null;
          summary?: string | null;
          takeaways?: Json | null;
        };
        Update: {
          position?: number;
          display_id?: string | null;
          title?: string;
          duration_seconds?: number;
          video_url?: string | null;
          transcript?: string | null;
          summary?: string | null;
          takeaways?: Json | null;
        };
      };
      quiz_questions: {
        Row: {
          id: string;
          lesson_id: string;
          position: number;
          question: string;
          options: Json;
          correct_index: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          lesson_id: string;
          position?: number;
          question: string;
          options: Json;
          correct_index: number;
        };
        Update: {
          position?: number;
          question?: string;
          options?: Json;
          correct_index?: number;
        };
      };
      enrollments: {
        Row: {
          id: string;
          user_id: string;
          course_id: string;
          is_favorite: boolean;
          progress: number;
          lessons_completed: number;
          enrolled_at: string;
          last_accessed_at: string;
          completed_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          course_id: string;
          is_favorite?: boolean;
          progress?: number;
          lessons_completed?: number;
          enrolled_at?: string;
          last_accessed_at?: string;
          completed_at?: string | null;
        };
        Update: {
          is_favorite?: boolean;
          progress?: number;
          lessons_completed?: number;
          last_accessed_at?: string;
          completed_at?: string | null;
        };
      };
      lesson_progress: {
        Row: {
          id: string;
          user_id: string;
          lesson_id: string;
          status: "locked" | "available" | "completed";
          completed_at: string | null;
          watch_position: number;
        };
        Insert: {
          id?: string;
          user_id: string;
          lesson_id: string;
          status?: "locked" | "available" | "completed";
          completed_at?: string | null;
          watch_position?: number;
        };
        Update: {
          status?: "locked" | "available" | "completed";
          completed_at?: string | null;
          watch_position?: number;
        };
      };
      quiz_attempts: {
        Row: {
          id: string;
          user_id: string;
          question_id: string;
          selected_index: number;
          is_correct: boolean;
          attempted_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          question_id: string;
          selected_index: number;
          is_correct: boolean;
          attempted_at?: string;
        };
        Update: {
          selected_index?: number;
          is_correct?: boolean;
        };
      };
      import_jobs: {
        Row: {
          id: string;
          user_id: string;
          source_type: "youtube_playlist" | "pdf_syllabus";
          source_url: string;
          status: "extracting" | "analyzing" | "generating" | "synthesizing" | "completed" | "failed";
          progress: number;
          current_step: number;
          error_message: string | null;
          course_id: string | null;
          preview_data: Json | null;
          started_at: string;
          completed_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          source_type: "youtube_playlist" | "pdf_syllabus";
          source_url: string;
          status?: "extracting" | "analyzing" | "generating" | "synthesizing" | "completed" | "failed";
          progress?: number;
          current_step?: number;
          error_message?: string | null;
          course_id?: string | null;
          preview_data?: Json | null;
        };
        Update: {
          status?: "extracting" | "analyzing" | "generating" | "synthesizing" | "completed" | "failed";
          progress?: number;
          current_step?: number;
          error_message?: string | null;
          course_id?: string | null;
          preview_data?: Json | null;
          completed_at?: string | null;
        };
      };
      activity_log: {
        Row: {
          id: string;
          user_id: string;
          event_type: string;
          title: string;
          detail: string | null;
          metadata: Json | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          event_type: string;
          title: string;
          detail?: string | null;
          metadata?: Json | null;
        };
        Update: {
          event_type?: string;
          title?: string;
          detail?: string | null;
          metadata?: Json | null;
        };
      };
      ai_notes: {
        Row: {
          id: string;
          lesson_id: string;
          user_id: string;
          time_range: string | null;
          content: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          lesson_id: string;
          user_id: string;
          time_range?: string | null;
          content: string;
        };
        Update: {
          time_range?: string | null;
          content?: string;
        };
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
}

// Convenience type aliases
export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type UserSettings = Database["public"]["Tables"]["user_settings"]["Row"];
export type Instructor = Database["public"]["Tables"]["instructors"]["Row"];
export type Course = Database["public"]["Tables"]["courses"]["Row"];
export type Module = Database["public"]["Tables"]["modules"]["Row"];
export type Lesson = Database["public"]["Tables"]["lessons"]["Row"];
export type QuizQuestion = Database["public"]["Tables"]["quiz_questions"]["Row"];
export type Enrollment = Database["public"]["Tables"]["enrollments"]["Row"];
export type LessonProgress = Database["public"]["Tables"]["lesson_progress"]["Row"];
export type QuizAttempt = Database["public"]["Tables"]["quiz_attempts"]["Row"];
export type ImportJob = Database["public"]["Tables"]["import_jobs"]["Row"];
export type ActivityLogEntry = Database["public"]["Tables"]["activity_log"]["Row"];
export type AiNote = Database["public"]["Tables"]["ai_notes"]["Row"];

// Joined types for common queries
export type CourseWithInstructor = Course & {
  instructor: Instructor | null;
};

export type CourseWithEnrollment = Course & {
  instructor: Instructor | null;
  enrollment: Enrollment | null;
};

export type ModuleWithLessons = Module & {
  lessons: (Lesson & { progress: LessonProgress | null })[];
};
