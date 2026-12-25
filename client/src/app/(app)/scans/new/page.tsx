import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { NewScanForm } from "@/components/scans/new-scan-form";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "New Website Scan",
};

export default function NewScanPage() {
  return (
    <div className="animate-fade-in-up space-y-6">
      <PageHeader
        title="New Website Scan"
        description="Queue an automated Playwright and axe-core accessibility audit for any publicly accessible web page."
        actions={
          <Button variant="outline" size="sm" asChild>
            <Link href="/scans">
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              Scan History
            </Link>
          </Button>
        }
      />
      <NewScanForm />
    </div>
  );
}
