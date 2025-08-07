"use client";
import { AppSidebar } from "@/components/app-sidebar";
import { FileUpload } from "@/components/file-upload";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import Link from "next/link";
import { useState } from "react";

export default function Page() {
  const [uploadSuccess, setUploadSuccess] = useState(false);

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
        <SiteHeader title="Upload" />
        <div className="flex flex-1 items-center justify-center py-12 bg-muted/50">
          <div className="w-full max-w-md mx-auto flex flex-col items-center gap-6">
            <div className="text-center">
              <h1 className="text-2xl md:text-3xl font-bold mb-2">
                Upload a Recording
              </h1>
              <p className="text-muted-foreground mb-4 text-base">
                Select an audio file to transcribe and summarize.
                <br />
                Supported formats: mp3, wav, m4a.
              </p>
            </div>
            {uploadSuccess ? (
              <div className="flex flex-col items-center gap-4 w-full">
                <div className="text-green-600 font-semibold text-lg">
                  Upload complete! Your recording is being processed.
                </div>
                <Button asChild className="w-full">
                  <Link href="/recordings">Go to My Recordings</Link>
                </Button>
              </div>
            ) : (
              <FileUpload onUploadComplete={() => setUploadSuccess(true)} />
            )}
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
