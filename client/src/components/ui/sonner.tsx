"use client";

import { Toaster as Sonner, type ToasterProps } from "sonner";

function Toaster(props: ToasterProps) {
  return (
    <Sonner
      theme="dark"
      position="bottom-right"
      richColors
      toastOptions={{
        classNames: {
          toast:
            "!bg-[#0e1528] !border !border-slate-400/15 !text-slate-100 !shadow-2xl",
          description: "!text-slate-400",
          actionButton: "!bg-primary !text-white",
          cancelButton: "!bg-secondary !text-slate-200",
        },
      }}
      {...props}
    />
  );
}

export { Toaster };
