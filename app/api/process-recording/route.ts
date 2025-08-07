import { createClient } from "@/lib/supabase/server";
import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
import { SupabaseClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const elevenlabs = new ElevenLabsClient({
  apiKey: process.env.ELEVENLABS_API_KEY,
});

export async function POST(request: Request) {
  try {
    const supabase = await createClient();

    const { filePath } = await getFilePathFromRequest(request);
    const recording = await fetchRecordingByFilePath(supabase, filePath);
    await updateRecordingStatus(supabase, recording.id, "processing");
    const signedUrl = await getSignedUrl(supabase, filePath);

    const transcript1 = await processTranscription(
      supabase,
      recording.id,
      signedUrl,
      transcribeUsingWhisper,
      "api1"
    );
    const transcript2 = await processTranscription(
      supabase,
      recording.id,
      signedUrl,
      transcribeUsingELApi,
      "api2"
    );
    const summary = await generateAndStoreSummary(
      supabase,
      recording.id,
      transcript1,
      transcript2
    );
    await finalizeRecording(supabase, recording.id, transcript1, summary);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error processing recording:", error);
    return NextResponse.json(
      { error: "Failed to process recording" },
      { status: 500 }
    );
  }
}

async function getFilePathFromRequest(
  request: Request
): Promise<{ filePath: string }> {
  const { filePath } = await request.json();
  if (!filePath) {
    throw new Error("File path is required");
  }
  return { filePath };
}

async function fetchRecordingByFilePath(
  supabase: SupabaseClient,
  filePath: string
) {
  const { data, error } = await supabase
    .from("recordings")
    .select("*")
    .eq("file_path", filePath)
    .single();
  if (error || !data) {
    throw new Error("Recording not found");
  }
  return data;
}

async function updateRecordingStatus(
  supabase: SupabaseClient,
  recordingId: string,
  status: string
) {
  const { error } = await supabase
    .from("recordings")
    .update({ status })
    .eq("id", recordingId);
  if (error) {
    throw new Error(`Failed to update status to ${status}`);
  }
}

async function getSignedUrl(
  supabase: SupabaseClient,
  filePath: string
): Promise<string> {
  supabase.storage.from("recordings").download(filePath, {});
  const { data, error } = await supabase.storage
    .from("recordings")
    .createSignedUrl(filePath, 60 * 60);
  if (error || !data?.signedUrl) {
    throw new Error("Could not generate signed URL for file");
  }
  return data.signedUrl;
}

async function processTranscription(
  supabase: SupabaseClient,
  recordingId: string,
  fileUrl: string,
  transcribeFn: (fileUrl: string) => Promise<string>,
  source: string
): Promise<string> {
  try {
    const transcript = await transcribeFn(fileUrl);
    await insertTranscript(supabase, recordingId, source, transcript);
    return transcript;
  } catch (error) {
    console.error(`Error processing Transcription '${source}':`, error);
    await handleProcessingError(supabase, recordingId);
    throw new Error(`Error in ${source} processing`);
  }
}

async function insertTranscript(
  supabase: SupabaseClient,
  recordingId: string,
  source: string,
  content: string
) {
  const { error } = await supabase.from("transcriptions").insert({
    recording_id: recordingId,
    source,
    content,
    status: "completed",
  });
  if (error) {
    console.error(`Error inserting ${source} transcript:`, error);
    throw new Error(`Failed to insert ${source} transcript`);
  }
}

async function generateAndStoreSummary(
  supabase: SupabaseClient,
  recordingId: string,
  transcript1: string,
  transcript2: string
): Promise<string> {
  const summary = await generateSummary(transcript1, transcript2);
  await insertTranscript(supabase, recordingId, "summary", summary);
  return summary;
}

async function finalizeRecording(
  supabase: SupabaseClient,
  recordingId: string,
  transcript: string,
  summary: string
) {
  const { error, data } = await supabase
    .from("recordings")
    .update({
      status: "completed",
      transcript,
      summary,
    })
    .eq("id", recordingId)
    .select();

  if (error || data?.length == 0) {
    console.error("Error updating recording to completed:", error);
    throw new Error("Failed to update recording to completed");
  }
}

// Helper function to handle processing errors
async function handleProcessingError(
  supabase: SupabaseClient,
  recordingId: string
) {
  const { error } = await supabase
    .from("recordings")
    .update({ status: "error" })
    .eq("id", recordingId);
  if (error) {
    console.error("Error updating recording to error status:", error);
  }
}

async function transcribeUsingWhisper(fileUrl: string): Promise<string> {
  const stream = await fetch(fileUrl);

  const transcription = await openai.audio.transcriptions.create({
    file: stream,
    model: "gpt-4o-transcribe",
  });

  return transcription.text;
}

async function transcribeUsingELApi(fileUrl: string): Promise<string> {
  const response = await fetch(fileUrl);
  if (!response.ok || !response.body) {
    throw new Error("Failed to fetch audio file");
  }

  const audioBuffer = await response.arrayBuffer();

  const audioBlob = new Blob([audioBuffer], {
    type: "audio/mp3",
  });

  const res = await elevenlabs.speechToText.convert({
    modelId: "scribe_v1",
    file: audioBlob,
    diarize: false,
  });
  return res.text;
}

// Generate a summary from the two transcripts
async function generateSummary(
  transcript1: string,
  transcript2: string
): Promise<string> {
  // Use OpenAI GPT-4o for summarization, preserving language and details
  const systemPrompt = `You are a helpful assistant. The following two transcripts are from the same audio file, generated by different transcription engines. Use both transcripts together to improve accuracy and generate a concise summary in the same language as the input. Preserve all important details, such as dates, names, and numbers. The summary should be clear and easy to understand.`;

  const userPrompt = `Transcript 1:\n${transcript1}\n\nTranscript 2:\n${transcript2}`;

  const completion = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    temperature: 0.3,
    max_tokens: 512,
  });

  return completion.choices[0]?.message?.content?.trim() || "";
}
