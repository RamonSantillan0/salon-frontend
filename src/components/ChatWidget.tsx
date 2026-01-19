"use client";

import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import * as ScrollArea from "@radix-ui/react-scroll-area";
import { MessageCircle, X, Send } from "lucide-react";
import { useToast } from "@/components/ToastProvider";

type Role = "user" | "bot";
type Msg = { id: string; role: Role; text: string };

type Slot = { start: string; end: string };

type AgentResponse = {
  intent: string;
  reply: string;
  missing: string[];
  service?: string | null;
  day?: string | null;
  time_hint?: string | null;
  slots?: Slot[] | null;
  suggestions?: { day: string; label: string }[] | null;
};

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8000";


function uid() {
  return Math.random().toString(36).slice(2);
}

function fmtTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleTimeString("es-AR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

// helpers.tsx (o en el mismo archivo, arriba del componente)

async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  ms = 15000
) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(id);
  }
}

function fmtDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("es-AR");
}

function slotLabel(s: Slot) {
  return `${fmtDate(s.start)} · ${fmtTime(s.start)}–${fmtTime(s.end)}`;
}

function serviceEmoji(service: string) {
  const s = service.toLowerCase();
  if (s.includes("corte")) return "💇‍♀️";
  if (s.includes("color")) return "🎨";
  if (s.includes("peinado")) return "✨";
  if (s.includes("uñas") || s.includes("unas")) return "💅";
  return "📌";
}

export function ChatWidget() {
  const { notify } = useToast();
  const [open, setOpen] = React.useState(false);
  const [input, setInput] = React.useState("");
  const [isTyping, setIsTyping] = React.useState(false);

  // ✅ Paso 5 (prep): sessionId por conversación
  const sessionIdRef = React.useRef<string>(
    typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : uid()
  );

  function confirmationText(args: {
    bookingId: number;
    service: string;
    start: string;
    end: string;
    name: string;
    contact: string;
  }) {
    return (
      "✅ Turno confirmado ✨\n\n" +
      "🧾 Detalle\n" +
      `• ID: ${args.bookingId}\n` +
      `• Servicio: ${serviceEmoji(args.service)} ${args.service}\n` +
      `• Fecha: ${fmtDate(args.start)}\n` +
      `• Horario: ${fmtTime(args.start)}–${fmtTime(args.end)}\n` +
      `• Cliente: ${args.name}\n` +
      `• Contacto: ${args.contact}\n\n` +
      "Si necesitás cambiar o cancelar, guardá el ID."
    );
  }

  const WELCOME_TEXT =
    "¡Hola! 👋 Soy tu asistente de turnos del salón 💇‍♀️✨\n\n" +
    "Podés escribirme algo como:\n" +
    "• “Quiero un turno para corte mañana a la tarde”\n" +
    "• “Necesito color el 2026-01-20”\n" +
    "• “Quiero uñas el viernes a la mañana”\n\n" +
    "O elegí una opción:";

  const [messages, setMessages] = React.useState<Msg[]>([
    { id: uid(), role: "bot", text: WELCOME_TEXT },
  ]);

  const [slotOptions, setSlotOptions] = React.useState<Slot[] | null>(null);
  const [dateSuggestions, setDateSuggestions] = React.useState<
    { day: string; label: string }[] | null
  >(null);

  const [pending, setPending] = React.useState<{
    service?: string;
    day?: string;
    chosenSlot?: Slot;
  }>({});

  const [awaitingContact, setAwaitingContact] = React.useState(false);

  // Cancelación por ID
  const [cancelMode, setCancelMode] = React.useState(false);
  const [cancelDraft, setCancelDraft] = React.useState<{ id?: number; contact?: string }>({});


  const push = (role: Role, text: string) =>
    setMessages((m) => [...m, { id: uid(), role, text }]);

  const withTyping = async <T,>(fn: () => Promise<T>) => {
    setIsTyping(true);
    try {
      return await fn();
    } finally {
      setIsTyping(false);
    }
  };

  const reset = () => {
    setSlotOptions(null);
    setDateSuggestions(null); // ✅ importante
    setPending({});
    setAwaitingContact(false);
    setMessages([{ id: uid(), role: "bot", text: WELCOME_TEXT }]);
    setInput("");
    setCancelMode(false);
    setCancelDraft({});

    // ✅ Paso 5: nueva sesión
    sessionIdRef.current =
      typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : uid();
  };

  async function sendToAgent(
    text: string,
    context?: { service?: string; day?: string; time_hint?: string }
  ): Promise<AgentResponse> {
    const res = await fetchWithTimeout(`${API_BASE}/agent`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: text,
        context,
        session_id: sessionIdRef.current, // ✅ Paso 5 (prep)
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      throw new Error(err || "Error en /agent");
    }

    return (await res.json()) as AgentResponse;
  }

  async function bookTurn(service: string, startISO: string, name: string, contact: string) {
    const res = await fetchWithTimeout(`${API_BASE}/book`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ service, start: startISO, name, contact }),
    });

    if (res.status === 409) throw new Error("Ese horario ya está ocupado.");
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err?.detail ?? "No se pudo reservar el turno.");
    }

    return (await res.json()) as {
      booking_id: number;
      service: string;
      start: string;
      end: string;
      name: string;
      contact: string;
      status: string;
    };
  }


  async function cancelTurn(bookingId: number, contact: string) {
    const res = await fetchWithTimeout(`${API_BASE}/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ booking_id: bookingId, contact }),
    });

    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.detail ?? "No se pudo cancelar el turno.");
    }

    return (await res.json()) as { ok: boolean };
    }



  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;

    push("user", text);
    setInput("");

    try {
        // --- FLUJO CANCELACIÓN ---
        const lower = text.toLowerCase();

        if (!cancelMode && (lower.includes("cancel") || lower.includes("anular"))) {
        setCancelMode(true);

        // ✅ Caso PRO: "cancelar turno 4 3855951065"
        const m2 = text.match(/(\d+).*(\d{6,})/);
        if (m2) {
            const id = Number(m2[1]);
            const contact = m2[2];

            push("bot", "Cancelando turno…");
            await withTyping(() => cancelTurn(id, contact));
            push("bot", `✅ Turno ID ${id} cancelado correctamente.`);

            notify({ title: "Turno cancelado ✅", description: `ID ${id}` });

            setCancelMode(false);
            setCancelDraft({});
            return;
        }

        // Caso intermedio: "cancelar 4"
        const m = text.match(/(\d+)/);
        const maybeId = m ? Number(m[1]) : undefined;

        if (maybeId) {
            setCancelDraft({ id: maybeId });
            push(
            "bot",
            `Ok ✅. Para cancelar el turno ID ${maybeId}, decime tu contacto (teléfono o email).`
            );
        } else {
            push("bot", "Ok ✅. Decime el ID del turno que querés cancelar. Ej: 4");
        }
        return;
        }


        // Si estamos en modo cancelación, completamos datos
        if (cancelMode) {
        // Si falta ID, este mensaje debería ser el ID
        if (!cancelDraft.id) {
            const id = Number(text);
            if (!Number.isFinite(id) || id <= 0) {
            push("bot", "Pasame un ID válido (número). Ej: 4");
            return;
            }
            setCancelDraft((d) => ({ ...d, id }));
            push("bot", `Perfecto. Ahora decime tu contacto para validar la cancelación.`);
            return;
        }

        // Si falta contacto, este mensaje debería ser contacto
        if (!cancelDraft.contact) {
            const contact = text.trim();
            if (contact.length < 3) {
            push("bot", "Pasame un contacto válido (teléfono o email).");
            return;
            }

            push("bot", "Cancelando turno…");

            const id = cancelDraft.id;
            setCancelDraft((d) => ({ ...d, contact }));

            await withTyping(() => cancelTurn(id!, contact));


            push("bot", `✅ Turno ID ${id} cancelado correctamente.`);
            notify({ title: "Turno cancelado ✅", description: `ID ${id}` });

            // limpiar cancelación
            setCancelMode(false);
            setCancelDraft({});
            return;
        }
        }


      // 1) Si ya eligió slot => esperamos "Nombre, contacto"
      if (awaitingContact) {
        const parts = text.split(",").map((s) => s.trim()).filter(Boolean);
        if (parts.length < 2) {
          push("bot", "Casi 😊 Enviame: Nombre, contacto. Ej: Ana, 3855951065");
          return;
        }

        const name = parts[0];
        const contact = parts.slice(1).join(", ");
        const service = pending.service;
        const chosen = pending.chosenSlot;

        if (!service || !chosen) {
          push("bot", "Me falta el horario o el servicio. Tocá Reiniciar y probamos de nuevo.");
          setAwaitingContact(false);
          setPending({});
          return;
        }

        push("bot", "Confirmando turno…");

        const booked = await withTyping(() => bookTurn(service, chosen.start, name, contact));

        push(
          "bot",
          confirmationText({
            bookingId: booked.booking_id,
            service: booked.service,
            start: booked.start,
            end: booked.end,
            name: booked.name,
            contact: booked.contact,
          })
        );

        push("bot", "¿Querés reservar otro servicio? Elegí una opción 👇");

        notify({
          title: "Turno confirmado ✅",
          description: `ID ${booked.booking_id} · ${booked.service} · ${fmtTime(booked.start)}`,
        });

        // ✅ limpiar estado de flujo
        setAwaitingContact(false);
        setPending({});
        setSlotOptions(null);
        setDateSuggestions(null); // ✅ importante
        return;
      }

      // 2) Caso normal: mandamos texto al agente
      const resp = await withTyping(() =>
        sendToAgent(text, { service: pending.service, day: pending.day })
      );

      push("bot", resp.reply);

      // 3) sugerencias de fechas
      if (resp.suggestions && resp.suggestions.length > 0) {
        setDateSuggestions(resp.suggestions);
        push("bot", "Elegí una fecha:");
        return;
      }

      // 4) slots
      if (resp.intent === "book" && resp.slots && resp.slots.length > 0) {
        setSlotOptions(resp.slots);
        setPending({
          service: resp.service ?? pending.service ?? undefined,
          day: resp.day ?? pending.day ?? undefined,
          chosenSlot: undefined,
        });
        return;
      }

      // (si no hay slots ni sugerencias, dejamos que el bot siga preguntando)
    } catch (err: any) {
      push("bot", `⚠️ ${err?.message ?? "Ocurrió un error."}`);
    }
  };

  // ... render abajo

 return (
  <Dialog.Root open={open} onOpenChange={setOpen}>
    <Dialog.Trigger asChild>
      <button
        className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-lg hover:bg-slate-800"
        aria-label="Abrir chat"
      >
        <MessageCircle className="h-5 w-5" />
        Probar demo
      </button>
    </Dialog.Trigger>

    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-40 bg-black/40" />
      <Dialog.Content className="fixed bottom-6 right-6 z-50 w-[92vw] max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <div className="flex flex-col">
            <Dialog.Title className="text-sm font-semibold">
              Asistente de Turnos · Salón 💇‍♀️✨
            </Dialog.Title>
            <Dialog.Description className="text-xs text-slate-500">
              Agenda real (SQLite + FastAPI) + IA (Ollama Cloud)
            </Dialog.Description>
          </div>
          <button
            onClick={() => setOpen(false)}
            className="rounded-xl p-2 hover:bg-slate-100"
            aria-label="Cerrar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <ScrollArea.Root className="h-[420px]">
          <ScrollArea.Viewport className="h-full w-full p-4">
            <div className="space-y-3">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3 py-2 text-sm ${
                    m.role === "user"
                      ? "ml-auto bg-slate-900 text-white"
                      : "mr-auto bg-slate-100 text-slate-900"
                  }`}
                >
                  {m.text}
                </div>
              ))}

              {/* typing bubble */}
              {isTyping ? (
                <div className="mr-auto inline-flex max-w-[60%] items-center gap-2 rounded-2xl bg-slate-100 px-3 py-2 text-sm text-slate-900">
                  <span className="text-slate-600">Escribiendo</span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-500 [animation-delay:-0.2s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-500 [animation-delay:-0.1s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-500" />
                  </span>
                </div>
              ) : null}

             {/* Quick actions (salón) */}
            {!cancelMode && !slotOptions && !awaitingContact && (!dateSuggestions || dateSuggestions.length === 0) ? (
            <div className="flex flex-wrap gap-2 pt-1">
                {[
                "Quiero un turno para corte",
                "Quiero un turno para color",
                "Quiero un turno para peinado",
                "Quiero un turno para uñas",
                "Cancelar turno",          // ✅ NUEVO
                "Consultas / precios",
                ].map((t) => (
                <button
                    key={t}
                    onClick={async () => {
                    // ✅ Atajo: si elige "Cancelar turno", NO usamos /agent
                    if (t.toLowerCase().includes("cancelar")) {
                        push("user", t);

                        // si estabas en otro flujo, lo cortamos limpio
                        setSlotOptions(null);
                        setDateSuggestions(null);
                        setAwaitingContact(false);
                        setPending({});

                        setCancelMode(true);
                        setCancelDraft({});
                        push("bot", "Ok ✅ Decime el ID del turno que querés cancelar. Ej: 4");
                        return;
                    }

                    // ✅ caso normal: reservar/consultas -> /agent
                    push("user", t);
                    try {
                        const resp = await withTyping(() => sendToAgent(t));
                        push("bot", resp.reply);

                        if (resp.suggestions && resp.suggestions.length > 0) {
                        setDateSuggestions(resp.suggestions);
                        push("bot", "Elegí una fecha:");
                        return;
                        }

                        if (resp.intent === "book" && resp.slots && resp.slots.length > 0) {
                        setSlotOptions(resp.slots);
                        setPending({
                            service: resp.service ?? undefined,
                            day: resp.day ?? undefined,
                            chosenSlot: undefined,
                        });
                        }
                    } catch (e: any) {
                        push("bot", `⚠️ ${e?.message ?? "Ocurrió un error."}`);
                    }
                    }}
                    className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                    {t}
                </button>
                ))}
            </div>
            ) : null}


              {/* date suggestions (dentro del scroll) */}
              {dateSuggestions && dateSuggestions.length > 0 ? (
                <div className="pt-1 space-y-2">
                  {dateSuggestions.map((s) => (
                    <button
                      key={s.day}
                      onClick={async () => {
                        setDateSuggestions(null);
                        push("bot", `Ok, probemos el día: ${s.day}`);

                        const service = pending.service ?? "Corte";
                        const msg = `Quiero un turno para ${service} el ${s.day}`;

                        const resp2 = await withTyping(() => sendToAgent(msg));
                        push("bot", resp2.reply);

                        if (resp2.intent === "book" && resp2.slots && resp2.slots.length > 0) {
                          setSlotOptions(resp2.slots);
                          setPending({
                            service: resp2.service ?? service,
                            day: resp2.day ?? s.day,
                            chosenSlot: undefined,
                            });
                        }
                      }}
                      className="block w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-sm font-semibold text-slate-800 hover:bg-slate-50"
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              ) : null}

              {/* slots */}
              {slotOptions && slotOptions.length > 0 ? (
                <div className="pt-1 space-y-2">
                  {slotOptions.map((s) => (
                    <button
                      key={s.start}
                      onClick={() => {
                        setPending((p) => ({ ...p, chosenSlot: s }));
                        setSlotOptions(null);

                        push("bot", `Elegiste: ${slotLabel(s)}`);
                        push(
                          "bot",
                          "Perfecto 💅 Decime tu nombre y un contacto.\nEj: Ana, 3855951065"
                        );
                        setAwaitingContact(true);
                      }}
                      className="block w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-sm font-semibold text-slate-800 hover:bg-slate-50"
                    >
                      {slotLabel(s)}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          </ScrollArea.Viewport>

          <ScrollArea.Scrollbar orientation="vertical" className="w-2">
            <ScrollArea.Thumb className="rounded-full bg-slate-300" />
          </ScrollArea.Scrollbar>
        </ScrollArea.Root>

        <form onSubmit={handleSubmit} className="border-t border-slate-200 p-3">
          <div className="flex items-center gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="h-11 flex-1 rounded-2xl border border-slate-200 px-3 text-sm outline-none focus:border-slate-400"
              placeholder={
                awaitingContact
                    ? "Ej: Ana, 3855951065"
                    : cancelMode
                    ? (!cancelDraft?.id ? "Ej: 4" : "Tu contacto (tel/email)")
                    : "Escribí tu mensaje…"
                }

            />
            <button
              type="submit"
              disabled={isTyping}
              className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-60 disabled:cursor-not-allowed"
              aria-label="Enviar"
            >
              <Send className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-2 flex items-center justify-between">
            <button
              type="button"
              onClick={reset}
              className="text-xs font-semibold text-slate-600 hover:text-slate-900"
            >
              Reiniciar
            </button>
            <span className="text-[11px] text-slate-500">Backend: {API_BASE}</span>
          </div>
        </form>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
);
}
