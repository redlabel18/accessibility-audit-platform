import { AppShell } from "@/components/layout/app-shell";

// Authenticated routes rely on client-side session verification against Express.
// Opt out of Next.js 16 instant-navigation dev warnings for this protected shell.
export const instant = false;

export default function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <AppShell>{children}</AppShell>;
}
