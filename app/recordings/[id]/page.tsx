import { AppSidebar } from "@/components/app-sidebar";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { createClient } from "@/lib/supabase/server";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CopyButton } from "./copy-button";
import { DownloadButton } from "./download-button";
import { SummaryLengthSelector } from "./summary-length-selector";
import { PageProps } from "@/.next/types/app/recordings/[id]/page";

// Utility to check for RTL characters
function isRTL(text: string) {
  // Hebrew, Arabic, etc. Unicode ranges
  return /[\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(
    text
  );
}

export default async function RecordingPage(props: PageProps) {
  const { params } = props;
  const supabase = await createClient();
  const { id: recordingId } = await params;
  const { data: recording, error } = await supabase
    .from("recordings")
    .select("*")
    .eq("id", recordingId)
    .single();

  if (error || !recording) {
    notFound();
  }

  // Get the signed URL for the audio file
  const { data: fileData } = await supabase.storage
    .from("recordings")
    .createSignedUrl(recording.file_path, 60 * 60); // 1 hour expiry

  const audioUrl = fileData?.signedUrl || "";

  // Get all transcriptions for this recording
  const { data: transcriptions } = await supabase
    .from("transcriptions")
    .select("*")
    .eq("recording_id", recordingId);

  // Find the summary transcription
  const summary =
    transcriptions?.find((t) => t.source === "summary")?.content ||
    recording.summary ||
    "";


  // Find the main transcript (prefer API1)
  const fullTranscript =
    transcriptions?.find((t) => t.source === "api1")?.content ||
    recording.transcript ||
    "";

  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
          "--header-height": "calc(var(--spacing) * 12)",
        } as React.CSSProperties
      }
    >
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader title="Transcription"/>
        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
              <div className="px-4 lg:px-6">
                <div className="flex items-center gap-2 mb-6">
                  <Button variant="outline" size="sm" asChild>
                    <Link href="/upload">
                      <ChevronLeft className="h-4 w-4" />
                      <span>Upload</span>
                    </Link>
                  </Button>
                  <h1 className="text-2xl font-semibold">
                    {recording.file_name}
                  </h1>
                </div>

                <div className="grid gap-6">
                  {/* Audio Player */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Audio Recording</CardTitle>
                      <CardDescription>
                        Listen to your audio recording
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <audio controls src={audioUrl} className="w-full">
                        Your browser does not support the audio element.
                      </audio>
                    </CardContent>
                  </Card>

                  {/* Transcript and Summary Tabs */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Transcription Results</CardTitle>
                      <CardDescription>
                        View the full transcript and summary
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Tabs defaultValue="transcript" className="w-full">
                        <TabsList className="grid w-full grid-cols-2">
                          <TabsTrigger value="transcript">
                            Full Transcript
                          </TabsTrigger>
                          <TabsTrigger value="summary">Summary</TabsTrigger>
                        </TabsList>
                        <TabsContent value="transcript" className="mt-4">
                          <div className="flex justify-end gap-2 mb-2">
                            <CopyButton text={fullTranscript} />
                            <DownloadButton
                              text={fullTranscript}
                              filename={`${recording.file_name.replace(/\.[^/.]+$/, "")}-transcript.txt`}
                            />
                          </div>
                          <div
                            className="p-4 border rounded-md whitespace-pre-wrap"
                            dir={isRTL(fullTranscript) ? "rtl" : "ltr"}
                            style={
                              isRTL(fullTranscript)
                                ? { textAlign: "right" }
                                : {}
                            }
                          >
                            {fullTranscript || "No transcript available."}
                          </div>
                        </TabsContent>
                        <TabsContent value="summary" className="mt-4">
                          <SummaryLengthSelector
                            initialSummary={summary}
                            recordingId={recording.id}
                            fileName={recording.file_name}
                          />
                        </TabsContent>
                      </Tabs>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
