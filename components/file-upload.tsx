/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, File, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";

export function FileUpload({
  onUploadComplete,
}: {
  onUploadComplete?: () => void;
}) {
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{
    [key: string]: number;
  }>({});

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setFiles(acceptedFiles);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "audio/*": [".mp3", ".wav", ".m4a"],
    },
    maxFiles: 1,
  });

  const removeFile = (file: File) => {
    const newFiles = [...files];
    newFiles.splice(newFiles.indexOf(file), 1);
    setFiles(newFiles);
  };

  const uploadFiles = async () => {
    if (!files.length) return;

    setUploading(true);
    setProcessing(false);
    const supabase = createClient();
    const { data: userData, error: sessionError } =
      await supabase.auth.getUser();
    if (sessionError) {
      throw sessionError;
    }

    const userId = userData.user.id;

    for (const file of files) {
      try {
        // Create a unique filename
        const fileExt = file.name.split(".").pop();
        const fileName = `${Math.random().toString(36).substring(2, 15)}.${fileExt}`;
        const filePath = `${userId}/${fileName}`;

        // Update upload progress state
        setUploadProgress((prev) => ({ ...prev, [file.name]: 0 }));

        // Upload the file to Supabase Storage
        const { error } = await supabase.storage
          .from("recordings")
          .upload(filePath, file);

        if (error) {
          throw error;
        }

        // Create a record in the database
        const { error: dbError } = await supabase.from("recordings").insert({
          user_id: userId,
          file_name: file.name,
          file_path: filePath,
          status: "pending",
          size: file.size,
        });

        if (dbError) {
          // Remove the file from storage if DB insert fails
          console.error("Error inserting into DB:", dbError);
          try {
            await supabase.storage.from("recordings").remove([filePath]);
          } catch (ignore) {}

          throw dbError;
        }

        // Trigger the processing via API route
        setUploading(false);
        setProcessing(true);
        const res = await fetch("/api/process-recording", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ filePath }),
        });
        if (!res.ok) {
          const body = await res.json();
          console.error("Error processing recording:", body.error);
          throw new Error("Failed to process recording");
        }
        setProcessing(false);
      } catch (error) {
        alert("Error uploading file: " + error);
        console.error("Error uploading file:", error);
        setUploading(false);
        setProcessing(false);
      }
    }

    // Reset the state
    setFiles([]);
    setUploadProgress({});
    if (onUploadComplete) onUploadComplete();
  };

  return (
    <Card className="w-full">
      <CardContent className="p-6">
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-lg p-10 text-center cursor-pointer transition-colors ${
            isDragActive ? "border-primary bg-primary/5" : "border-border"
          } ${uploading || processing ? "pointer-events-none opacity-60" : ""}`}
        >
          <input {...getInputProps()} disabled={uploading || processing} />
          <div className="flex flex-col items-center justify-center gap-4">
            <div className="rounded-full bg-primary/10 p-4">
              <Upload className="h-8 w-8 text-primary" />
            </div>
            <div>
              <p className="font-medium">
                Drag audio files here or click to browse
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Supports MP3, WAV, M4A, and OGG files
              </p>
            </div>
          </div>
        </div>

        {files.length > 0 && (
          <div className="mt-6 space-y-4">
            <h3 className="font-medium">Selected Files</h3>
            <div className="space-y-2">
              {files.map((file) => (
                <div
                  key={file.name}
                  className="flex items-center justify-between rounded-md border p-3"
                >
                  <div className="flex items-center gap-3">
                    <File className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="font-medium">{file.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {uploading && uploadProgress[file.name] !== undefined && (
                      <div className="text-sm">
                        {uploadProgress[file.name]}%
                      </div>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeFile(file)}
                      disabled={uploading || processing}
                    >
                      <X className="h-4 w-4" />
                      <span className="sr-only">Remove file</span>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
            <Button
              className="w-full"
              onClick={uploadFiles}
              disabled={uploading || processing}
            >
              {uploading
                ? "Uploading..."
                : processing
                  ? "Processing..."
                  : "Upload and Process"}
            </Button>
          </div>
        )}

        {processing && !uploading && (
          <div className="flex flex-col items-center gap-4 mt-6">
            <span className="flex items-center gap-2 text-green-600 font-medium">
              <svg
                className="animate-spin h-5 w-5 text-green-600"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8v8z"
                ></path>
              </svg>
              Done!
            </span>
            <Button asChild className="w-full">
              <Link href="/recordings">Go to My Recordings</Link>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
