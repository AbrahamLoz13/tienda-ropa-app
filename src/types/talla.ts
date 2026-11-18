/** Tipo de talla de una categoría. */
export type TipoTalla = "ropa" | "calzado" | "unitalla";

/** Para quién es la prenda. */
export type Publico = "adulto" | "infantil";

/** Una talla: lo que se guarda ("26") y cómo se muestra ("26 MX"). */
export type TallaOpcion = { valor: string; nombre: string };

/** Tallas de un tipo de categoría, separadas por público (respuesta de /api/tallas/). */
export type GrupoTallas = {
  tipo: TipoTalla;
  nombre: string;
  publicos: Record<Publico, TallaOpcion[]>;
};