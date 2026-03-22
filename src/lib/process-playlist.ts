import { supabase } from "@/lib/supabase";

export async function startPlaylistProcessing(
  userId: string,
  sourceUrl: string
): Promise<{ importJobId: string; error: string | null }> {
  // 1. Create the import_job row
  const { data: job, error: insertErr } = await supabase
    .from("import_jobs")
    .insert({
      user_id: userId,
      source_type: "youtube_playlist" as const,
      source_url: sourceUrl,
      status: "extracting",
      progress: 0,
      current_step: 1,
    })
    .select("id")
    .single();

  if (insertErr || !job) {
    return {
      importJobId: "",
      error: insertErr?.message ?? "Failed to create import job",
    };
  }

  // 2. Invoke the Edge Function (fire-and-forget from the client's perspective)
  supabase.functions
    .invoke("process-playlist", {
      body: { import_job_id: job.id },
    })
    .then(({ error }) => {
      if (error) {
        console.error("Edge function invocation error:", error);
      }
    });

  return { importJobId: job.id, error: null };
}
