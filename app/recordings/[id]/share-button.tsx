"use client";
import { Button } from "@/components/ui/button";
import { Share2 } from "lucide-react";
import { useState } from "react";

export function ShareButton({
  text,
  fileName,
}: {
  text: string;
  fileName: string;
}) {
  const [shared, setShared] = useState(false);

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: fileName,
          text,
        });
        setShared(true);
        setTimeout(() => setShared(false), 1200);
      } catch {
        // Cancel or error, we ignore
      }
    } else {
      // Fallback: open mail client with transcript in body
      const subject = encodeURIComponent(`Transcript: ${fileName}`);
      const body = encodeURIComponent(text);
      window.open(`mailto:?subject=${subject}&body=${body}`);
    }
  };

  return (
    <Button variant="outline" size="sm" onClick={handleShare}>
      <Share2 className="h-4 w-4 mr-2" />
      {shared ? "Shared!" : "Share"}
    </Button>
  );
}
