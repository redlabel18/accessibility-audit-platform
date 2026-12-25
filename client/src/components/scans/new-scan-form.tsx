"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Globe,
  Loader2,
  ShieldCheck,
  Clock,
  Lock,
} from "lucide-react";
import { toast } from "sonner";
import { createScan } from "@/lib/api/scans";
import { ApiError } from "@/lib/api-client";
import { validateScanUrl } from "@/lib/url-validation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const safetyNotes = [
  {
    icon: Globe,
    title: "Public HTTP/HTTPS only",
    description:
      "Target must resolve to a publicly routable address. Localhost, private IPs, and .local/.internal domains are blocked.",
  },
  {
    icon: ShieldCheck,
    title: "Isolated scanner worker",
    description:
      "Playwright launches Chromium inside a sandboxed container routed through a Squid egress proxy before running axe-core.",
  },
  {
    icon: Clock,
    title: "Queued execution",
    description:
      "Scans are accepted immediately (HTTP 202) and processed sequentially in the background with up to 3 automatic retries.",
  },
  {
    icon: Lock,
    title: "No URL credentials",
    description:
      "Embedded usernames or passwords in target URLs are rejected for security.",
  },
];

export function NewScanForm() {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldError(null);
    setServerError(null);

    const validation = validateScanUrl(url);
    if (!validation.valid || !validation.normalizedUrl) {
      setFieldError(validation.error || "Please enter a valid website URL.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await createScan(validation.normalizedUrl);
      toast.success("Scan queued! Redirecting to live progress…");
      router.push(`/scans/${encodeURIComponent(response.scan.id)}/progress`);
    } catch (error) {
      if (error instanceof ApiError) {
        setServerError(error.message);
      } else {
        setServerError("Failed to start scan. Please try again.");
      }
      setIsSubmitting(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <Card className="surface-glass rounded-2xl p-6 sm:p-8 lg:col-span-7">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg text-white">Target Website</CardTitle>
          <CardDescription>
            Enter the full URL of the public web page you want to audit with
            Playwright and axe-core.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            {serverError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
              >
                <AlertCircle
                  className="mt-0.5 size-4 shrink-0 text-rose-400"
                  aria-hidden="true"
                />
                <span>{serverError}</span>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="scan-target-url">Website URL</Label>
              <div className="relative">
                <Globe
                  className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id="scan-target-url"
                  type="url"
                  inputMode="url"
                  autoComplete="url"
                  placeholder="https://example.com"
                  value={url}
                  onChange={(e) => {
                    setUrl(e.target.value);
                    if (fieldError) setFieldError(null);
                    if (serverError) setServerError(null);
                  }}
                  aria-invalid={Boolean(fieldError)}
                  className="h-12 pl-10 font-mono text-sm"
                />
              </div>
              {fieldError ? (
                <p className="text-xs text-rose-400" role="alert">
                  {fieldError}
                </p>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Include the protocol (<code className="font-mono">https://</code>{" "}
                  or <code className="font-mono">http://</code>).
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                type="submit"
                variant="brand"
                size="lg"
                disabled={isSubmitting || !url.trim()}
                className="w-full sm:w-auto"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    Submitting Scan…
                  </>
                ) : (
                  <>
                    Start Accessibility Audit
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="surface-glass rounded-2xl p-6 lg:col-span-5">
        <CardHeader className="pb-2">
          <CardTitle className="text-base text-white">
            Scan Security &amp; Execution
          </CardTitle>
          <CardDescription>
            How the backend validates and processes your audit request.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {safetyNotes.map((note) => {
            const Icon = note.icon;
            return (
              <div key={note.title} className="flex items-start gap-3">
                <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-blue-500/20 bg-blue-500/10 text-blue-400">
                  <Icon className="size-4" aria-hidden="true" />
                </div>
                <div className="space-y-0.5">
                  <h4 className="text-sm font-medium text-slate-100">
                    {note.title}
                  </h4>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {note.description}
                  </p>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
