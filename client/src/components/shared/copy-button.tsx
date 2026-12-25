"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface CopyButtonProps {
  value: string;
  label?: string;
  className?: string;
  size?: "sm" | "icon-sm";
}

export function CopyButton({
  value,
  label = "Copy",
  className,
  size = "sm",
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast.success("Copied to clipboard");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Unable to copy to clipboard");
    }
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size={size}
      onClick={handleCopy}
      aria-label={copied ? "Copied" : label}
      className={cn(
        "h-7 gap-1.5 rounded-md border border-border/70 bg-background/50 px-2 text-xs text-muted-foreground hover:text-foreground",
        className
      )}
    >
      {copied ? (
        <>
          <Check className="size-3 text-emerald-400" aria-hidden="true" />
          {size !== "icon-sm" && <span className="text-emerald-300">Copied</span>}
        </>
      ) : (
        <>
          <Copy className="size-3" aria-hidden="true" />
          {size !== "icon-sm" && <span>{label}</span>}
        </>
      )}
    </Button>
  );
}
