import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const YOUTUBE_API_KEY = Deno.env.get("YOUTUBE_API_KEY")!;
const OPENROUTER_API_KEY = Deno.env.get("OPENROUTER_API_KEY")!;
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const AI_MODELS = [
  "google/gemma-3-27b-it:free",
  "mistralai/mistral-small-3.1-24b-instruct:free",
  "nvidia/llama-3.1-nemotron-nano-8b-v1:free",
  "meta-llama/llama-3.3-70b-instruct:free",
  "qwen/qwen3-8b:free",
  "openrouter/auto",
];

// ── Types ───────────────────────────────────────────────────────

interface VideoMeta {
  title: string;
  description: string;
  durationSeconds: number;
  thumbnailUrl: string;
  videoUrl: string;
}

interface CourseStructure {
  course_title: string;
  description: string;
  category: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  modules: { title: string; video_indices: number[] }[];
}

interface QuizQuestion {
  lesson_index: number;
  question: string;
  options: string[];
  correct_index: number;
}

// ── Helpers ─────────────────────────────────────────────────────

function extractPlaylistId(url: string): string | null {
  try {
    const u = new URL(url);
    return u.searchParams.get("list");
  } catch {
    const match = url.match(/[?&]list=([a-zA-Z0-9_-]+)/);
    return match?.[1] ?? null;
  }
}

function parseISO8601Duration(iso: string): number {
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 0;
  const h = parseInt(match[1] || "0", 10);
  const m = parseInt(match[2] || "0", 10);
  const s = parseInt(match[3] || "0", 10);
  return h * 3600 + m * 60 + s;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);
}

async function updateJob(
  db: ReturnType<typeof createClient>,
  jobId: string,
  fields: Record<string, unknown>
) {
  await db.from("import_jobs").update(fields).eq("id", jobId);
}

async function callAI(prompt: string): Promise<string> {
  for (const model of AI_MODELS) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${OPENROUTER_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model,
            messages: [{ role: "user", content: prompt }],
            temperature: 0.3,
            max_tokens: 4096,
          }),
        });

        if (res.status === 429 || res.status === 503) {
          console.warn(`Rate limited/unavailable on ${model}, attempt ${attempt + 1}`);
          await new Promise((r) => setTimeout(r, 5000 * (attempt + 1)));
          continue;
        }

        if (!res.ok) {
          const text = await res.text();
          console.warn(`Error from ${model}: ${res.status} ${text}`);
          if (res.status >= 500) {
            await new Promise((r) => setTimeout(r, 2000));
          }
          break; // try next model
        }

        const data = await res.json();
        const content = data.choices?.[0]?.message?.content ?? "";
        if (content) {
          console.log(`Success with model: ${model}`);
          return content;
        }
      } catch (err) {
        console.warn(`Fetch error with ${model}:`, err);
        break;
      }
    }
  }

  throw new Error("All AI models are unavailable. Please try again in a minute.");
}

function extractJSON(text: string): string {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenced) return fenced[1].trim();
  const braces = text.match(/\{[\s\S]*\}/);
  if (braces) return braces[0];
  return text;
}

// ── YouTube fetch ───────────────────────────────────────────────

async function fetchPlaylistVideos(playlistId: string): Promise<VideoMeta[]> {
  const videos: VideoMeta[] = [];
  let pageToken = "";

  // Paginate through playlist items
  do {
    const url =
      `https://www.googleapis.com/youtube/v3/playlistItems?` +
      `part=snippet&maxResults=50&playlistId=${playlistId}` +
      `&key=${YOUTUBE_API_KEY}` +
      (pageToken ? `&pageToken=${pageToken}` : "");

    const res = await fetch(url);
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`YouTube playlistItems error (${res.status}): ${text}`);
    }

    const data = await res.json();
    const videoIds = data.items
      .map((item: any) => item.snippet?.resourceId?.videoId)
      .filter(Boolean);

    if (videoIds.length > 0) {
      const detailsUrl =
        `https://www.googleapis.com/youtube/v3/videos?` +
        `part=snippet,contentDetails&id=${videoIds.join(",")}` +
        `&key=${YOUTUBE_API_KEY}`;

      const detailsRes = await fetch(detailsUrl);
      if (!detailsRes.ok) {
        const text = await detailsRes.text();
        throw new Error(`YouTube videos error (${detailsRes.status}): ${text}`);
      }

      const detailsData = await detailsRes.json();
      for (const v of detailsData.items) {
        videos.push({
          title: v.snippet.title,
          description: (v.snippet.description || "").slice(0, 500),
          durationSeconds: parseISO8601Duration(
            v.contentDetails.duration || "PT0S"
          ),
          thumbnailUrl:
            v.snippet.thumbnails?.high?.url ||
            v.snippet.thumbnails?.default?.url ||
            "",
          videoUrl: `https://www.youtube.com/watch?v=${v.id}`,
        });
      }
    }

    pageToken = data.nextPageToken || "";
  } while (pageToken);

  return videos;
}

// ── Main handler ────────────────────────────────────────────────

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const db = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

  let jobId: string;
  try {
    const body = await req.json();
    jobId = body.import_job_id;
    if (!jobId) throw new Error("Missing import_job_id");
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e.message }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  // Read the job to get source_url and user_id
  const { data: job, error: jobErr } = await db
    .from("import_jobs")
    .select("*")
    .eq("id", jobId)
    .single();

  if (jobErr || !job) {
    return new Response(
      JSON.stringify({ error: "Import job not found" }),
      {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  // Run the pipeline in the background so we can return 200 immediately
  // (Edge Functions have up to 150s, but we don't want the client to wait)
  const pipeline = (async () => {
    try {
      // ─── Step 1: Extract playlist metadata ─────────────────
      const playlistId = extractPlaylistId(job.source_url);
      if (!playlistId) {
        throw new Error("Could not extract playlist ID from URL");
      }

      await updateJob(db, jobId, {
        status: "extracting",
        progress: 5,
        current_step: 1,
      });

      const videos = await fetchPlaylistVideos(playlistId);
      if (videos.length === 0) {
        throw new Error("Playlist is empty or not accessible");
      }

      const previewTitles = videos.slice(0, 5).map((v, i) => ({
        title: `${String(i + 1).padStart(2, "0")}. ${v.title}`,
      }));

      await updateJob(db, jobId, {
        status: "analyzing",
        progress: 25,
        current_step: 2,
        preview_data: { videos: previewTitles, total: videos.length },
      });

      // ─── Step 2: AI course structuring ─────────────────────
      const videoList = videos
        .map(
          (v, i) =>
            `${i}: "${v.title}" (${Math.floor(v.durationSeconds / 60)}m ${v.durationSeconds % 60}s)`
        )
        .join("\n");

      const structurePrompt = `You are an expert curriculum designer. Given the following YouTube playlist videos, create a structured online course.

Videos:
${videoList}

Return ONLY valid JSON (no markdown, no explanation) with this exact schema:
{
  "course_title": "A concise, professional course title",
  "description": "2-3 sentence course description",
  "category": "The subject category (e.g., Programming, Mathematics, Design)",
  "level": "Beginner" or "Intermediate" or "Advanced",
  "modules": [
    {
      "title": "Module N: Descriptive Title",
      "video_indices": [0, 1, 2]
    }
  ]
}

Rules:
- Group related videos into 2-6 logical modules
- Every video index (0 to ${videos.length - 1}) must appear in exactly one module
- Module titles should be descriptive and professional
- Preserve the original video order within each module
- Infer the difficulty level from the content`;

      const structureRaw = await callAI(structurePrompt);
      const structure: CourseStructure = JSON.parse(
        extractJSON(structureRaw)
      );

      // Validate all indices are covered
      const usedIndices = new Set(
        structure.modules.flatMap((m) => m.video_indices)
      );
      for (let i = 0; i < videos.length; i++) {
        if (!usedIndices.has(i)) {
          // AI missed a video; append to last module
          structure.modules[structure.modules.length - 1].video_indices.push(i);
        }
      }

      await updateJob(db, jobId, {
        status: "generating",
        progress: 50,
        current_step: 3,
      });

      // ─── Step 3: Insert course, modules, lessons ───────────
      const courseSlug = slugify(structure.course_title);
      const totalDurationMin = Math.ceil(
        videos.reduce((sum, v) => sum + v.durationSeconds, 0) / 60
      );

      const { data: courseRow, error: courseErr } = await db
        .from("courses")
        .insert({
          slug: courseSlug + "-" + Date.now().toString(36),
          title: structure.course_title,
          description: structure.description,
          category: structure.category,
          level: structure.level,
          image_url: videos[0]?.thumbnailUrl || null,
          duration_minutes: totalDurationMin,
          total_lessons: videos.length,
          total_quizzes: 0, // updated after quiz generation
          is_ai_enhanced: true,
          created_by: job.user_id,
          source_url: job.source_url,
          published: true,
        })
        .select("id, slug")
        .single();

      if (courseErr || !courseRow) {
        throw new Error(`Failed to insert course: ${courseErr?.message}`);
      }

      // Insert modules and lessons
      for (let mi = 0; mi < structure.modules.length; mi++) {
        const mod = structure.modules[mi];
        const modDuration = mod.video_indices.reduce(
          (sum, vi) => sum + Math.ceil((videos[vi]?.durationSeconds ?? 0) / 60),
          0
        );

        const { data: modRow, error: modErr } = await db
          .from("modules")
          .insert({
            course_id: courseRow.id,
            position: mi + 1,
            title: mod.title,
            duration_minutes: modDuration,
          })
          .select("id")
          .single();

        if (modErr || !modRow) {
          throw new Error(`Failed to insert module: ${modErr?.message}`);
        }

        const lessonRows = mod.video_indices.map((vi, li) => ({
          module_id: modRow.id,
          position: li + 1,
          display_id: `${mi + 1}.${li + 1}`,
          title: videos[vi].title,
          duration_seconds: videos[vi].durationSeconds,
          video_url: videos[vi].videoUrl,
        }));

        const { error: lessonErr } = await db
          .from("lessons")
          .insert(lessonRows);

        if (lessonErr) {
          throw new Error(`Failed to insert lessons: ${lessonErr.message}`);
        }
      }

      await updateJob(db, jobId, {
        status: "synthesizing",
        progress: 75,
        current_step: 4,
      });

      // ─── Step 4: Generate quizzes ──────────────────────────
      const moduleDescriptions = structure.modules
        .map((mod, mi) => {
          const lessonTitles = mod.video_indices
            .map((vi) => videos[vi].title)
            .join(", ");
          return `Module ${mi + 1}: "${mod.title}" — Lessons: ${lessonTitles}`;
        })
        .join("\n");

      const quizPrompt = `You are an expert quiz creator for online courses. Generate quiz questions for the following course modules.

${moduleDescriptions}

Return ONLY valid JSON (no markdown, no explanation) with this schema:
{
  "quizzes": [
    {
      "module_index": 0,
      "lesson_index": 0,
      "question": "What is...?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correct_index": 0
    }
  ]
}

Rules:
- Generate 2-3 questions per module
- Questions should test understanding, not memorization
- Each question must have exactly 4 options
- correct_index is 0-based
- module_index and lesson_index are 0-based`;

      let totalQuizzes = 0;
      try {
        const quizRaw = await callAI(quizPrompt);
        const quizData = JSON.parse(extractJSON(quizRaw)) as {
          quizzes: QuizQuestion[];
        };

        // Fetch the lesson IDs we just inserted, grouped by module position
        const { data: allModules } = await db
          .from("modules")
          .select("id, position, lessons ( id, position )")
          .eq("course_id", courseRow.id)
          .order("position", { ascending: true });

        if (allModules && quizData.quizzes) {
          const quizRows: any[] = [];
          for (const q of quizData.quizzes) {
            const mod = allModules[q.module_index ?? 0];
            if (!mod) continue;
            const sortedLessons = [...(mod as any).lessons].sort(
              (a: any, b: any) => a.position - b.position
            );
            const lesson = sortedLessons[q.lesson_index ?? 0];
            if (!lesson) continue;

            quizRows.push({
              lesson_id: lesson.id,
              position: quizRows.filter(
                (r: any) => r.lesson_id === lesson.id
              ).length,
              question: q.question,
              options: q.options,
              correct_index: q.correct_index,
            });
          }

          if (quizRows.length > 0) {
            await db.from("quiz_questions").insert(quizRows);
            totalQuizzes = quizRows.length;
          }
        }
      } catch (quizErr) {
        // Quiz generation is non-critical; log and continue
        console.error("Quiz generation failed:", quizErr);
      }

      // Update course with quiz count
      if (totalQuizzes > 0) {
        await db
          .from("courses")
          .update({ total_quizzes: totalQuizzes })
          .eq("id", courseRow.id);
      }

      // Create enrollment for the user
      await db.from("enrollments").insert({
        user_id: job.user_id,
        course_id: courseRow.id,
        progress: 0,
        lessons_completed: 0,
      });

      // Mark job as completed
      await updateJob(db, jobId, {
        status: "completed",
        progress: 100,
        current_step: 4,
        course_id: courseRow.id,
        completed_at: new Date().toISOString(),
      });
    } catch (err: any) {
      console.error("Pipeline error:", err);
      await updateJob(db, jobId, {
        status: "failed",
        error_message: err.message || "Unknown error occurred",
      });
    }
  })();

  // Use waitUntil to keep the function alive for the background pipeline
  // On Supabase Edge Functions, we can use EdgeRuntime.waitUntil or just await
  // Since Deno Deploy supports top-level await, we await the pipeline
  // but return immediately. For Supabase, we need to await to keep it alive.
  // The client won't wait because it subscribes to realtime.
  await pipeline;

  return new Response(
    JSON.stringify({ ok: true, import_job_id: jobId }),
    {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    }
  );
});
