import { AppSidebar } from "@/components/app-sidebar";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Switch } from "@/components/ui/switch";
import { createClient } from "@/lib/supabase/server";
import { updateProfile } from "./actions";

export default async function SettingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Get the user profile from the database
  let profile = null;
  if (user) {
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    profile = data;
  }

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
        <SiteHeader title="Settings"/>
        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
              <div className="px-4 lg:px-6">
                <h1 className="text-2xl font-semibold">Settings</h1>
                <p className="text-muted-foreground mt-1 mb-6">
                  Manage your account preferences and integrations
                </p>

                <Card className="w-full max-w-2xl">
                  <form action={updateProfile}>
                    <CardHeader>
                      <CardTitle>Profile & Integrations</CardTitle>
                      <CardDescription>
                        Update your personal details, preferences, and
                        integrations
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-10">
                      {/* Profile Section */}
                      <div className="space-y-6">
                        <div className="space-y-2">
                          <Label htmlFor="email">Email</Label>
                          <Input
                            name="email"
                            type="email"
                            value={user?.email || ""}
                            disabled
                            readOnly
                          />
                          <p className="text-xs text-muted-foreground">
                            Your email address cannot be changed
                          </p>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="name">Name</Label>
                          <Input
                            name="name"
                            defaultValue={profile?.name || ""}
                            placeholder="Your name"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="language">Preferred Language</Label>
                          <Select
                            name="language"
                            defaultValue={
                              profile?.language_preference || "he-IL"
                            }
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select language" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectGroup>
                                <SelectLabel>Languages</SelectLabel>
                                <SelectItem value="he-IL">Hebrew</SelectItem>
                                <SelectItem value="en-US">
                                  English (US)
                                </SelectItem>
                                <SelectItem value="en-GB">
                                  English (UK)
                                </SelectItem>
                                <SelectItem value="es-ES">Spanish</SelectItem>
                                <SelectItem value="fr-FR">French</SelectItem>
                                <SelectItem value="de-DE">German</SelectItem>
                                <SelectItem value="ja-JP">Japanese</SelectItem>
                                <SelectItem value="zh-CN">
                                  Chinese (Simplified)
                                </SelectItem>
                              </SelectGroup>
                            </SelectContent>
                          </Select>
                          <p className="text-xs text-muted-foreground">
                            This language will be used for transcriptions when
                            available
                          </p>
                        </div>

                        <Separator />

                        {/* Integrations Section */}
                        <h2 className="text-lg font-semibold">
                          WhatsApp Integration
                        </h2>
                        <p className="text-muted-foreground mb-4">
                          Connect WhatsApp to receive transcriptions and send
                          audio recordings
                        </p>
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">
                              Enable WhatsApp Integration
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Receive notifications and submit audio via
                              WhatsApp
                            </p>
                          </div>
                          <Switch
                            name="whatsapp_enabled"
                            defaultChecked={profile?.whatsapp_enabled || false}
                          />
                        </div>

                        <Separator />

                        <div className="space-y-2">
                          <Label htmlFor="phone">WhatsApp Phone Number</Label>
                          <Input
                            name="phone"
                            type="tel"
                            defaultValue={profile?.phone || ""}
                            placeholder="+1234567890"
                          />
                          <p className="text-xs text-muted-foreground">
                            Enter your full phone number with country code
                            (e.g., +1 for US)
                          </p>
                        </div>

                        <div className="rounded-md bg-blue-50 p-4 text-sm text-blue-800">
                          <p>
                            <strong>How to use WhatsApp integration:</strong>
                          </p>
                          <ul className="mt-2 list-disc pl-5 space-y-1">
                            <li>
                              Send audio recordings directly to our WhatsApp
                              number
                            </li>
                          </ul>
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter>
                      <Button type="submit">Save Changes</Button>
                    </CardFooter>
                  </form>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
