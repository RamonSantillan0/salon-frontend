"use client";

import * as React from "react";
import * as Toast from "@radix-ui/react-toast";

type ToastCtx = {
  notify: (opts: { title: string; description?: string }) => void;
};

const ToastContext = React.createContext<ToastCtx | null>(null);

export function useToast() {
  const ctx = React.useContext(ToastContext);
  if (!ctx) throw new Error("useToast debe usarse dentro de <ToastProvider />");
  return ctx;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState<string | undefined>();

  const notify = React.useCallback((opts: { title: string; description?: string }) => {
    setTitle(opts.title);
    setDescription(opts.description);
    setOpen(false);
    requestAnimationFrame(() => setOpen(true));
  }, []);

  return (
    <ToastContext.Provider value={{ notify }}>
      <Toast.Provider swipeDirection="right">
        {children}

        <Toast.Root
          open={open}
          onOpenChange={setOpen}
          className="fixed bottom-5 right-5 w-[340px] rounded-2xl border border-slate-200 bg-white p-4 shadow-lg"
        >
          <Toast.Title className="text-sm font-semibold">{title}</Toast.Title>
          {description ? (
            <Toast.Description className="mt-1 text-sm text-slate-600">
              {description}
            </Toast.Description>
          ) : null}
        </Toast.Root>

        <Toast.Viewport className="fixed bottom-0 right-0 z-50 m-0 w-auto list-none p-0 outline-none" />
      </Toast.Provider>
    </ToastContext.Provider>
  );
}
