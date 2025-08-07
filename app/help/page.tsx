"use client";
import { AppSidebar } from "@/components/app-sidebar";
import { SiteHeader } from "@/components/site-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default function HelpPage() {
  return (
    <SidebarProvider
      style={{
        "--sidebar-width": "calc(var(--spacing) * 72)",
        "--header-height": "calc(var(--spacing) * 12)",
      } as React.CSSProperties}
    >
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader title="Help"/>
        <div className="flex flex-1 flex-col items-center justify-center px-4 py-8">
          <div className="w-full max-w-2xl space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Help &amp; Getting Started</CardTitle>
                <CardDescription>
                  Learn how to use the app and get the most out of your experience.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <h2 className="text-lg font-semibold">Overview</h2>
                  <p className="text-muted-foreground">
                    Welcome to the app! This platform helps you manage your recordings, view analytics, and customize your settings. Use the sidebar to navigate between different sections.
                  </p>
                </div>
                <Separator />
                <div className="space-y-2">
                  <h2 className="text-lg font-semibold">Navigation</h2>
                  <Card className="bg-muted">
                    <CardContent className="py-4 space-y-2">
                      <div>
                        <span className="font-medium">Dashboard:</span> View a summary of your activity and recent recordings.
                      </div>
                      <div>
                        <span className="font-medium">Recordings:</span> Browse, play, copy, or download your recordings.
                      </div>
                      <div>
                        <span className="font-medium">Settings:</span> Update your profile and app preferences.
                      </div>
                    </CardContent>
                  </Card>
                </div>
                <Separator />
                <div className="space-y-2">
                  <h2 className="text-lg font-semibold">How to Use</h2>
                  <Card className="bg-muted">
                    <CardContent className="py-4 space-y-2">
                      <div>Sign up or log in to your account.</div>
                      <div>Upload or record new audio files from the dashboard or recordings page.</div>
                      <div>Click on a recording to view details, copy, or download it.</div>
                      <div>Use the settings page to update your information or preferences.</div>
                    </CardContent>
                  </Card>
                </div>
                <Separator />
                <div className="space-y-2">
                  <h2 className="text-lg font-semibold">Tips</h2>
                  <Card className="bg-muted">
                    <CardContent className="py-4 space-y-2">
                      <div>Use the sidebar for quick navigation.</div>
                      <div>Check the dashboard for recent activity and stats.</div>
                      <div>Contact support if you encounter any issues.</div>
                    </CardContent>
                  </Card>
                </div>
                <Separator />
                <div className="space-y-2">
                  <h2 className="text-lg font-semibold">Need More Help?</h2>
                  <p className="text-muted-foreground">
                    If you have questions or need assistance, please contact our support team.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
