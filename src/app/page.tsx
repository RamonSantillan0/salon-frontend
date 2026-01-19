import { ChatWidget } from "@/components/ChatWidget";

function SectionTitle({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
        {eyebrow}
      </p>
      <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
        {title}
      </h2>
      <p className="mt-3 text-sm text-slate-600">{subtitle}</p>
    </div>
  );
}

export default function Page() {
  return (
    <main>
      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-2xl bg-slate-900" />
            <div className="leading-tight">
              <p className="text-sm font-semibold">Turnos IA</p>
              <p className="text-xs text-slate-500">Chatbot web de turnos</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="#contacto"
              className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              Contacto
            </a>
            <a
              href="#demo"
              className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Probar demo
            </a>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:py-20 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="inline-flex items-center rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700">
              Agenda 24/7 · Web · Radix UI
            </p>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
              Asistente de turnos para{" "}
              <span className="underline decoration-slate-300 underline-offset-4">
                clínicas, ópticas y salones
              </span>
            </h1>
            <p className="mt-4 max-w-xl text-base text-slate-600">
              Automatizá reservas, reprogramaciones y cancelaciones desde tu web.
              Menos mensajes repetidos, menos ausencias y cero sobreturnos (con reglas).
            </p>

            <div id="demo" className="mt-8 flex flex-wrap gap-3">
              <a
                href="#contacto"
                className="rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800"
              >
                Quiero implementarlo
              </a>
              <a
                href="#como-funciona"
                className="rounded-full border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                Ver cómo funciona
              </a>
            </div>

            <div className="mt-6 flex flex-wrap gap-6 text-sm text-slate-600">
              <div>
                <p className="font-semibold text-slate-900">⚡ Respuesta inmediata</p>
                <p className="text-xs">Atiende aunque estés cerrado/a</p>
              </div>
              <div>
                <p className="font-semibold text-slate-900">🧩 Reglas de agenda</p>
                <p className="text-xs">Evita inventar horarios</p>
              </div>
              <div>
                <p className="font-semibold text-slate-900">📈 Datos ordenados</p>
                <p className="text-xs">Turnos + contactos registrados</p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold text-slate-900">Lo que recibe tu negocio</p>
            <ul className="mt-4 space-y-3 text-sm text-slate-700">
              <li className="rounded-2xl bg-slate-50 p-3">✅ Reservas automáticas 24/7</li>
              <li className="rounded-2xl bg-slate-50 p-3">✅ Reprogramar / Cancelar en 1 minuto</li>
              <li className="rounded-2xl bg-slate-50 p-3">✅ Confirmaciones y recordatorios (email/WhatsApp luego)</li>
              <li className="rounded-2xl bg-slate-50 p-3">✅ Panel simple (fase 2)</li>
            </ul>
            <p className="mt-4 text-xs text-slate-500">
              *En esta demo el bot simula la reserva. Después lo conectamos a agenda real (Google Calendar/Sheets o DB).
            </p>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <SectionTitle
            eyebrow="Beneficios"
            title="Menos trabajo manual, más turnos confirmados"
            subtitle="Diseñado para operaciones reales: horarios, duración por servicio y buffers para evitar sobreturnos."
          />

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              ["Agenda 24/7", "Tus clientes reservan aunque no atiendas el teléfono."],
              ["Cero sobreturnos", "Disponibilidad controlada por reglas (no “inventada”)."],
              ["Menos ausencias", "Confirmación + recordatorios automáticos (fase 2)."],
              ["Ahorro de tiempo", "Reduce mensajes repetidos y consultas por horarios."],
              ["Mejor experiencia", "Respuestas claras, rápidas y ordenadas."],
              ["Datos y métricas", "Turnos/servicios para analizar demanda y horarios pico."],
            ].map(([t, d]) => (
              <div key={t} className="rounded-3xl border border-slate-200 bg-white p-5">
                <p className="text-sm font-semibold text-slate-900">{t}</p>
                <p className="mt-2 text-sm text-slate-600">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="como-funciona" className="border-t border-slate-200">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <SectionTitle
            eyebrow="Cómo funciona"
            title="3 pasos, sin complicaciones"
            subtitle="Widget en tu web + lógica de agenda en backend (cuando lo conectemos)."
          />

          <div className="mt-10 grid gap-4 lg:grid-cols-3">
            {[
              ["1) El cliente escribe", "Desde tu web, en el chat integrado."],
              ["2) El bot ofrece horarios", "Según tus reglas: horarios, duración y buffers."],
              ["3) Se confirma el turno", "Queda registrado y se notifica al cliente."],
            ].map(([t, d]) => (
              <div key={t} className="rounded-3xl border border-slate-200 bg-white p-6">
                <p className="text-sm font-semibold text-slate-900">{t}</p>
                <p className="mt-2 text-sm text-slate-600">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA + Contact */}
      <section id="contacto" className="border-t border-slate-200 bg-slate-900 text-white">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
            <div>
              <h3 className="text-2xl font-semibold tracking-tight">
                ¿Querés que tu web reserve turnos sola?
              </h3>
              <p className="mt-3 text-sm text-slate-200">
                Te lo instalo con tu marca y tus horarios. Luego sumamos agenda real + recordatorios.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-100"
                  href="https://wa.me/XXXXXXXXXXX"
                  target="_blank"
                  rel="noreferrer"
                >
                  Hablar por WhatsApp
                </a>
                <a
                  className="rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10"
                  href="mailto:tuemail@dominio.com"
                >
                  Enviar email
                </a>
              </div>

              <p className="mt-4 text-xs text-slate-300">
                Reemplazá WhatsApp y email por los tuyos.
              </p>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
              <p className="text-sm font-semibold">Checklist de implementación</p>
              <ul className="mt-4 space-y-2 text-sm text-slate-200">
                <li>• Horarios por día + feriados</li>
                <li>• Duración por servicio + buffer</li>
                <li>• Datos a pedir al cliente (nombre + contacto)</li>
                <li>• Integración agenda (Google Calendar/Sheets o DB)</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Chat demo floating button */}
      <ChatWidget />
    </main>
  );
}
