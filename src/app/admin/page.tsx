"use client";

import * as React from "react";

const API_BASE = "http://localhost:8000";

type Booking = {
  id: number;
  service: string;
  start: string;
  end: string;
  name: string;
  contact: string;
  status: "booked" | "canceled";
  created_at: string;
};

function fmtDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("es-AR");
}

function fmtTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" });
}

function todayISO() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export default function AdminPage() {
  const [day, setDay] = React.useState<string>(todayISO());
  const [status, setStatus] = React.useState<string>("all");
  const [loading, setLoading] = React.useState(false);
  const [rows, setRows] = React.useState<Booking[]>([]);
  const [error, setError] = React.useState<string | null>(null);
  const [useDayFilter, setUseDayFilter] = React.useState(true);
  const [q, setQ] = React.useState("");

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (useDayFilter && day) params.set("day", day);
      if (status !== "all") params.set("status", status);

      const res = await fetch(`${API_BASE}/bookings?${params.toString()}`);
      if (!res.ok) throw new Error("No se pudo cargar la lista de turnos.");
      const data = (await res.json()) as Booking[];
      setRows(data);
    } catch (e: any) {
      setError(e?.message ?? "Error");
    } finally {
      setLoading(false);
    }
  }

  async function cancelAsAdmin(id: number) {
    if (!confirm(`¿Cancelar el turno ID ${id}?`)) return;

    const res = await fetch(`${API_BASE}/admin/cancel?booking_id=${id}`, {
      method: "POST",
    });

    if (!res.ok) {
      alert("No se pudo cancelar.");
      return;
    }

    // refrescar
    load();
  }

  React.useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const bookedCount = rows.filter((r) => r.status === "booked").length;
  const canceledCount = rows.filter((r) => r.status === "canceled").length;

  const filteredRows = rows.filter((r) => {
  const needle = q.trim().toLowerCase();
  if (!needle) return true;
  return (
    r.name.toLowerCase().includes(needle) ||
    r.contact.toLowerCase().includes(needle) ||
    r.service.toLowerCase().includes(needle) ||
    String(r.id).includes(needle)
  );
});


  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              Panel Admin · Turnos
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Gestioná turnos por día y cancelá en un click.
            </p>
          </div>

          <div className="flex flex-wrap items-end gap-3">
            <div className="flex flex-col">
              <label className="text-xs font-semibold text-slate-600">Día</label>
              <input
                type="date"
                value={day}
                onChange={(e) => setDay(e.target.value)}
                className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-slate-400"
              />
            </div>

            <div className="flex flex-col">
              <label className="text-xs font-semibold text-slate-600">Estado</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-slate-400"
              >
                <option value="all">Todos</option>
                <option value="booked">Confirmados</option>
                <option value="canceled">Cancelados</option>
              </select>
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-slate-600">
            <input
                type="checkbox"
                checked={useDayFilter}
                onChange={(e) => setUseDayFilter(e.target.checked)}
            />
            Filtrar por día
            </label>

            <div className="flex flex-col">
            <label className="text-xs font-semibold text-slate-600">Buscar</label>
            <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Nombre, contacto o servicio…"
                className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-slate-400"
            />
            </div>



            <button
              onClick={load}
              className="h-10 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-800"
            >
              {loading ? "Cargando…" : "Actualizar"}
            </button>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-xs text-slate-500">Día</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">{day}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-xs text-slate-500">Confirmados</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">{bookedCount}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-xs text-slate-500">Cancelados</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">{canceledCount}</p>
          </div>
        </div>

        <div className="mt-6 rounded-3xl border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-4 py-3">
            <p className="text-sm font-semibold text-slate-900">Turnos</p>
          </div>

          {error ? (
            <div className="p-4 text-sm text-red-600">{error}</div>
          ) : null}

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-600">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Fecha</th>
                  <th className="px-4 py-3">Hora</th>
                  <th className="px-4 py-3">Servicio</th>
                  <th className="px-4 py-3">Cliente</th>
                  <th className="px-4 py-3">Contacto</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3 text-right">Acciones</th>
                </tr>
              </thead>

              <tbody>
                {filteredRows.map((r) => (
                  <tr key={r.id} className="border-t border-slate-100">
                    <td className="px-4 py-3 font-semibold text-slate-900">{r.id}</td>
                    <td className="px-4 py-3">{fmtDate(r.start)}</td>
                    <td className="px-4 py-3">
                      {fmtTime(r.start)}–{fmtTime(r.end)}
                    </td>
                    <td className="px-4 py-3">{r.service}</td>
                    <td className="px-4 py-3">{r.name}</td>
                    <td className="px-4 py-3">{r.contact}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${
                          r.status === "booked"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {r.status === "booked" ? "Confirmado" : "Cancelado"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {r.status === "booked" ? (
                        <button
                          onClick={() => cancelAsAdmin(r.id)}
                          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                        >
                          Cancelar
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}

                {!loading && rows.length === 0 ? (
                  <tr>
                    <td className="px-4 py-6 text-sm text-slate-500" colSpan={8}>
                      No hay turnos para los filtros seleccionados.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>

          <div className="border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
            Backend: {API_BASE} · Ruta: <span className="font-semibold">/admin</span>
          </div>
        </div>
      </div>
    </main>
  );
}
