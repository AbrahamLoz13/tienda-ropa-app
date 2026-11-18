import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { getColores, getMarcas } from "@/services/prendas";
import { getTallas } from "@/services/tallas";
import type { ColorOpcion } from "@/types/color";
import type { GrupoTallas, Publico, TallaOpcion, TipoTalla } from "@/types/talla";

type CatalogoCtx = {
  marcas: string[];
  colores: ColorOpcion[];
  loading: boolean;
  colorPorValor: (valor: string) => ColorOpcion | undefined;
  /** Tallas por tipo de categoría y público (vienen del backend). */
  tallas: GrupoTallas[];
  tallasPara: (tipo: TipoTalla | undefined, publico: Publico) => TallaOpcion[];
  recargar: () => Promise<void>;
};

const Ctx = createContext<CatalogoCtx | null>(null);

export function CatalogoProvider({ children }: { children: ReactNode }) {
  const [marcas, setMarcas] = useState<string[]>([]);
  const [colores, setColores] = useState<ColorOpcion[]>([]);
  const [tallas, setTallas] = useState<GrupoTallas[]>([]);
  const [loading, setLoading] = useState(true);

  const recargar = useCallback(async () => {
    try {
      const [m, c, t] = await Promise.all([
        getMarcas(),
        getColores(),
        getTallas().catch(() => [] as GrupoTallas[]),
      ]);
      setMarcas(m);
      setColores(c);
      setTallas(t);
    } catch {
      // si falla, las listas quedan vacías y se puede reintentar con recargar()
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    recargar();
  }, [recargar]);

  const colorPorValor = useCallback(
    (valor: string) => colores.find((c) => c.valor === valor),
    [colores],
  );

  const tallasPara = useCallback(
    (tipo: TipoTalla | undefined, publico: Publico) =>
      tallas.find((g) => g.tipo === tipo)?.publicos[publico] ?? [],
    [tallas],
  );

  const value = useMemo(
    () => ({ marcas, colores, tallas, loading, colorPorValor, tallasPara, recargar }),
    [marcas, colores, tallas, loading, colorPorValor, tallasPara, recargar],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCatalogo() {
  const ctx = useContext(Ctx);
  if (!ctx)
    throw new Error("useCatalogo debe usarse dentro de CatalogoProvider");
  return ctx;
}