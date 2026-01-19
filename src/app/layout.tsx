import "./globals.css";
import type { Metadata } from "next";
import { ToastProvider } from "@/components/ToastProvider";

export const metadata: Metadata = {
  title: "Turnos IA | Asistente de turnos 24/7",
  description:
    "Chatbot web para reservar, reprogramar y cancelar turnos automáticamente. Ideal para clínicas, ópticas y salones.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body className="min-h-screen bg-white text-slate-900">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
