import { apiFetch } from "@/services/api";
import type { GrupoTallas, Publico, TipoTalla } from "@/types/talla";

/** Tallas válidas por tipo de categoría y público. */
export async function getTallas(): Promise<GrupoTallas[]> {
  const res = await apiFetch("/api/tallas/");
  if (!res.ok) throw new Error("SERVIDOR");
  return res.json();
}

export const TIPOS_TALLA: { valor: TipoTalla; nombre: string; ayuda: string }[] = [
  { valor: "ropa", nombre: "Ropa", ayuda: "XS a XXL · niños 2 a 16 años" },
  { valor: "calzado", nombre: "Calzado", ayuda: "22 a 31 MX · niños 12 a 21 MX" },
  { valor: "unitalla", nombre: "Unitalla", ayuda: "Gorras, bolsas, cinturones…" },
];

export const PUBLICOS: { valor: Publico; nombre: string }[] = [
  { valor: "adulto", nombre: "Adulto" },
  { valor: "infantil", nombre: "Infantil" },
];

/**
 * Texto de la talla para mostrar junto a una prenda: "Talla M", "Talla 26 MX",
 * "Talla 8 años" o solo "Unitalla".
 */
export function textoTalla(nombre: string | null | undefined): string {
  if (!nombre) return "";
  return nombre === "Unitalla" ? "Unitalla" : `Talla ${nombre}`;
}