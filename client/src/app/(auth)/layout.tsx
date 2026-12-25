import { Shield, Terminal, Layers, Lock } from "lucide-react";
import { BrandLogo } from "@/components/shared/brand-logo";

const highlights = [
  {
    icon: Shield,
    title: "Isolated Chromium & axe-core",
    description:
      "Every audit runs inside a hardened scanner worker behind a strict egress proxy.",
  },
  {
    icon: Terminal,
    title: "Node-Level HTML Diagnostics",
    description:
      "Inspect exact rule IDs, CSS selectors, HTML snippets, and remediation summaries.",
  },
  {
    icon: Layers,
    title: "Queued Async Execution",
    description:
      "Live status monitoring with real attempt tracking and automatic retry visibility.",
  },
  {
    icon: Lock,
    title: "HTTP-Only Cookie Sessions",
    description:
      "JWTs never touch browser storage; authentication stays strictly server-verified.",
  },
];

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="bg-grid-subtle relative grid min-h-screen lg:grid-cols-12">
      {/* Left branding panel (desktop) */}
      <aside className="relative hidden flex-col justify-between overflow-hidden border-r border-border/70 bg-gradient-to-br from-[#080d1a] via-[#0b1224] to-[#12102b] p-10 lg:col-span-6 lg:flex xl:p-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 -left-24 size-96 rounded-full bg-blue-600/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -bottom-32 size-96 rounded-full bg-purple-600/15 blur-3xl"
        />

        <div className="relative z-10">
          <BrandLogo />
        </div>

        <div className="relative z-10 max-w-lg space-y-8">
          <div className="space-y-4">
            <h1 className="text-3xl leading-tight font-semibold tracking-tight text-white xl:text-4xl">
              Precision accessibility audits built for{" "}
              <span className="text-gradient-brand">modern web teams.</span>
            </h1>
            <p className="text-sm leading-relaxed text-slate-300/85 xl:text-base">
              Run real Playwright and axe-core scans on any public URL, monitor
              background execution, and pinpoint every affected DOM node with
              clarity.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {highlights.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-slate-400/10 bg-white/[0.025] p-4"
                >
                  <div className="mb-2.5 flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500/20 to-purple-500/20 text-blue-300">
                    <Icon className="size-4" aria-hidden="true" />
                  </div>
                  <h2 className="text-sm font-medium text-white">
                    {item.title}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <p className="relative z-10 text-xs text-muted-foreground">
          Secured with HTTP-only session cookies &amp; isolated scanner workers.
        </p>
      </aside>

      {/* Right form panel */}
      <main className="flex flex-col items-center justify-center px-5 py-10 sm:px-8 lg:col-span-6">
        <div className="mb-8 lg:hidden">
          <BrandLogo />
        </div>
        <div className="animate-fade-in-up w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}
