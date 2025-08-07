import { createClient } from "@/lib/supabase/server";
import { Recording } from "@/lib/types";
import { SupabaseClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    // Parse the incoming WhatsApp message from Twilio
    const formData = await request.formData();
    const from = formData.get("From") as string;
    const body = formData.get("Body") as string;
    const numMedia = parseInt((formData.get("NumMedia") as string) || "0");

    // Clean the phone number (remove WhatsApp: prefix and any spaces)
    const phoneNumber = from.replace("whatsapp:", "").replace(/\s/g, "");

    const supabase = await createClient();

    // Find user by phone number
    const { data: profile } = await supabase
      .from("profiles")
      .select("id, whatsapp_enabled")
      .eq("phone", phoneNumber)
      .single();

    if (!profile || !profile.whatsapp_enabled) {
      return generateTwilioResponse(
        "Your number is not registered or WhatsApp integration is not enabled."
      );
    }

    // Handle commands
    if (body && body.startsWith("!")) {
      return handleCommand(body.toLowerCase(), profile.id, supabase);
    }

    // Handle media (audio files)
    if (numMedia > 0) {
      // Get the media URL
      //const mediaUrl = formData.get("MediaUrl0") as string;
      const contentType = formData.get("MediaContentType0") as string;

      // Only process audio files
      if (contentType && contentType.startsWith("audio/")) {
        // Create a record in the database
        const { data, error } = await supabase
          .from("recordings")
          .insert({
            file_name: `WhatsApp_Audio_${new Date().toISOString()}.mp3`,
            file_path: "pending_download", // We'll update this once we download and store the file
            status: "pending",
            source: "whatsapp",
            user_id: profile.id,
          })
          .select("id")
          .single();

        if (error || !data) {
          return generateTwilioResponse(
            "Error processing your audio. Please try again."
          );
        }

        // Trigger background processing of WhatsApp audio
        // In a real application, you would download the audio from the Twilio URL,
        // upload it to Supabase Storage, and then start processing

        // For the MVP, we'll respond with a success message
        return generateTwilioResponse(
          "Thank you! Your audio is being processed. " +
            "You will receive a notification when the transcription is ready."
        );
      }

      return generateTwilioResponse("Sorry, I can only process audio files.");
    }

    // Default response for text messages
    return generateTwilioResponse(
      "Hello! Please send an audio recording or use one of these commands:\n" +
        "!help - Show available commands\n" +
        "!list - List your recent recordings\n" +
        "!summary - Get summary of your latest recording"
    );
  } catch (error) {
    console.error("Error handling WhatsApp webhook:", error);
    return generateTwilioResponse(
      "Sorry, an error occurred. Please try again."
    );
  }
}

// Helper function to handle commands
async function handleCommand(
  command: string,
  userId: string,
  supabase: SupabaseClient
) {
  switch (command) {
    case "!help":
      return generateTwilioResponse(
        "Available commands:\n" +
          "!list - List your recent recordings\n" +
          "!summary - Get summary of your latest recording\n" +
          "!help - Show this help message\n\n" +
          "You can also send audio recordings directly for transcription."
      );

    case "!list":
      try {
        // Get the user's 5 most recent recordings
        const { data: recordings } = await supabase
          .from("recordings")
          .select("id, file_name, status, created_at")
          .eq("user_id", userId)
          .order("created_at", { ascending: false })
          .limit(5);

        if (!recordings || recordings.length === 0) {
          return generateTwilioResponse("You don't have any recordings yet.");
        }

        const recordingsList = (recordings as Recording[])
          .map((rec, index: number) => {
            const date = new Date(rec.created_at).toLocaleDateString();
            return `${index + 1}. ${rec.file_name} (${rec.status}) - ${date}`;
          })
          .join("\n");

        return generateTwilioResponse(
          `Your recent recordings:\n\n${recordingsList}`
        );
      } catch (error) {
        console.error("Error fetching recordings:", error);
        return generateTwilioResponse(
          "Error fetching your recordings. Please try again."
        );
      }

    case "!summary":
      try {
        // Get the user's most recent completed recording
        const { data: recording } = await supabase
          .from("recordings")
          .select("id, file_name, summary, transcript")
          .eq("user_id", userId)
          .eq("status", "completed")
          .order("created_at", { ascending: false })
          .limit(1)
          .single();

        if (!recording || !recording.summary) {
          return generateTwilioResponse(
            "No completed recordings found with summaries."
          );
        }

        return generateTwilioResponse(
          `Summary of "${recording.file_name}":\n\n${recording.summary}`
        );
      } catch (error) {
        console.error("Error fetching summary:", error);
        return generateTwilioResponse(
          "Error fetching your summary. Please try again."
        );
      }

    default:
      return generateTwilioResponse(
        "Unknown command. Type !help to see available commands."
      );
  }
}

// Helper function to generate a Twilio response
function generateTwilioResponse(message: string) {
  const twilioResponse = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Message>${message}</Message>
</Response>`;

  return new NextResponse(twilioResponse, {
    headers: {
      "Content-Type": "text/xml",
    },
  });
}
