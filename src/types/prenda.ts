import type { Publico, TipoTalla } from "@/types/talla";

export type ImagenPrenda = {
  id: number;
  imagen: string;
  descripcion: string | null;
};

export type Prenda = {
  id: number;
  nombre: string;
  descripcion: string | null;
  precio: string;
  talla: string;
  /** Cómo se muestra la talla: "M", "26 MX", "8 años", "Unitalla". */
  talla_nombre: string;
  publico: Publico;
  color: string;
  color_nombre: string;
  marca: string | null;
  stock: number;
  imagen: string | null;
  categoria: number;
  es_favorito: boolean;
  categoria_nombre: string;
  categoria_tipo_talla: TipoTalla;
  imagenes: ImagenPrenda[];
  creado: string;
};

export type Pagina<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};