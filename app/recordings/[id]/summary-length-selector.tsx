"use client";
import { useState, useTransition } from "react";
import { CopyButton } from "./copy-button";
import { DownloadButton } from "./download-button";
import { ShareButton } from "./share-button";

function isRTL(text: string) {
  return /[\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(
    text
  );
}

export function SummaryLengthSelector({
  initialSummary,
  recordingId,
  fileName,
}: {
  initialSummary: string;
  recordingId: string;
  fileName: string;
}) {
  const [summary, setSummary] = useState(initialSummary);
  const [length, setLength] = useState("medium");
  const [isPending, startTransition] = useTransition();
  const [processing, setProcessing] = useState(false);

  function handleLengthChange(e: React.ChangeEvent<HTMLSelectElement>) {
    setLength(e.target.value);
  }

  function handleUpdateClick() {
    setProcessing(true);
    startTransition(async () => {
      const res = await fetch("/api/edit-summary-length", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recordingId, length }),
      });
      if (res.ok) {
        const data = await res.json();
        setSummary(data.summary);
      }
      setProcessing(false);
    });
  }

  return (
    <div className="flex flex-col gap-2 mb-2">
      <div className="flex items-center gap-2">
        <label htmlFor="summary-length" className="text-sm font-medium">
          Summary Length:
        </label>
        <select
          id="summary-length"
          value={length}
          onChange={handleLengthChange}
          className="border rounded px-2 py-1 text-sm"
          disabled={isPending || processing}
        >
          <option value="short">Short (up to 4 sentences)</option>
          <option value="medium">Medium (5-8 sentences)</option>
          <option value="long">Long (8-10 sentences)</option>
        </select>
        <button
          className="border rounded px-3 py-1 text-sm bg-primary text-white disabled:opacity-60"
          onClick={handleUpdateClick}
          disabled={isPending || processing}
        >
          {processing ? "Processing..." : "Update Summary"}
        </button>
      </div>
      <div className="flex justify-end gap-2">
        <CopyButton text={summary} />
        <DownloadButton
          text={summary}
          filename={`${fileName.replace(/\.[^/.]+$/, "")}-summary.txt`}
        />
        <ShareButton text={summary} fileName={fileName} />
      </div>
      <div
        className="p-4 border rounded-md whitespace-pre-wrap"
        dir={isRTL(summary) ? "rtl" : "ltr"}
        style={isRTL(summary) ? { textAlign: "right" } : {}}
      >
        {summary || "No summary available."}
      </div>
    </div>
  );
}
