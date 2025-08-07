import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-20 gap-16 sm:p-20 font-[family-name:var(--font-geist-sans)]">
      <main className="flex flex-col gap-[32px] row-start-2 items-center sm:items-start">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Welcome to Voicely.ai</CardTitle>
            <CardDescription>
              Transcribe your audio and get instant summaries. Secure, fast, and easy to use.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 items-center">
            <p className="text-muted-foreground text-center">
              Upload or record audio, and let our AI turn your voice into text and concise summaries. Start by logging in to your account.
            </p>
            <Button asChild className="w-full max-w-xs mt-2">
              <a href="/login">Log in to get started</a>
            </Button>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
