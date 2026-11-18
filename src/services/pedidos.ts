import { apiFetch } from "@/services/api";
import type { Pedido } from "@/types/pedido";

/** Pedidos del usuario con sesión, del más reciente al más antiguo. */
export async function getPedidos(): Promise<Pedido[]> {
  const res = await apiFetch("/api/pedidos/");
  if (!res.ok) throw new Error("SERVIDOR");
  return res.json();
}

/** Un pedido del usuario. Si no es suyo o no existe, el backend responde 404. */
export async function getPedido(id: number | string): Promise<Pedido> {
  const res = await apiFetch(`/api/pedidos/${id}/`);
  if (res.status === 404) throw new Error("NO_ENCONTRADO");
  if (!res.ok) throw new Error("SERVIDOR");
  return res.json();
}

const MESES = [
  "ene", "feb", "mar", "abr", "may", "jun",
  "jul", "ago", "sep", "oct", "nov", "dic",
];

/**
 * Fecha legible en la hora local del teléfono: "18 nov 2026, 11:23".
 * Se arma a mano para que se vea igual en Android, iOS y web.
 */
export function formatoFecha(iso: string, conHora = true): string {
  const f = new Date(iso);
  if (Number.isNaN(f.getTime())) return iso;
  const fecha = `${f.getDate()} ${MESES[f.getMonth()]} ${f.getFullYear()}`;
  if (!conHora) return fecha;
  const hh = String(f.getHours()).padStart(2, "0");
  const mm = String(f.getMinutes()).padStart(2, "0");
  return `${fecha}, ${hh}:${mm}`;
}

/** Texto y color del estado. Hoy el backend solo usa "confirmado". */
export function infoEstado(estado: string): { texto: string; tono: "ok" | "neutro" | "malo" } {
  switch (estado) {
    case "confirmado":
      return { texto: "Confirmado", tono: "ok" };
    case "enviado":
      return { texto: "Enviado", tono: "neutro" };
    case "entregado":
      return { texto: "Entregado", tono: "ok" };
    case "cancelado":
      return { texto: "Cancelado", tono: "malo" };
    default:
      return { texto: estado.charAt(0).toUpperCase() + estado.slice(1), tono: "neutro" };
  }
}