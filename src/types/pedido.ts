export type PedidoItem = {
  id: number;
  /** null si la prenda ya se eliminó de la tienda. */
  prenda: number | null;
  /** Datos guardados al momento de comprar (no cambian aunque se edite la prenda). */
  nombre: string;
  talla: string;
  color: string;
  precio_unitario: string;
  cantidad: number;
  subtotal: string;
  imagen: string | null;
};

export type Pedido = {
  id: number;
  total: string;
  estado: string;
  /** Fecha ISO, por ejemplo "2026-11-18T17:23:05.123456Z". */
  creado: string;
  piezas: number;
  items: PedidoItem[];
};