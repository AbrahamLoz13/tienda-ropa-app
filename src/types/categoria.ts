import type { TipoTalla } from "@/types/talla";

export type Categoria = {
  id: number;
  nombre: string;
  descripcion: string | null;
  imagen: string | null;
  tipo_talla: TipoTalla;
};