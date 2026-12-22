"use client";

import { createContext, useContext, useState, ReactNode, useEffect, useRef } from "react";
import { getUser } from "@/lib/supabase/auth";
import { obtenerTiendaUsuario } from "@/lib/supabase/productos";
import {
  crearHistoria,
  obtenerMisHistorias,
  obtenerHistoriasTiendas,
  eliminarHistoriaDB,
  subirImagenHistoria,
  HistoriaDB
} from "@/lib/supabase/historias";

export interface Historia {
  id: string;
  nombre: string;
  imagenUrl: string;
  tipo: "mia" | "tienda" | "publicidad";
  storeId?: string;
  vistas: number;
  timestamp: number;
  vista: boolean;
}

interface HistoriasContextType {
  historias: Historia[];
  misHistorias: Historia[];
  loading: boolean;
  visorAbierto: boolean;
  agregarHistoria: (file: File) => Promise<void>;
  marcarVista: (id: string) => void;
  eliminarHistoria: (id: string) => Promise<void>;
  recargarHistorias: () => Promise<void>;
  setVisorAbierto: (valor: boolean) => void;
}

const HistoriasContext = createContext<HistoriasContextType | undefined>(undefined);

export function HistoriasProvider({ children }: { children: ReactNode }) {
  const [storeId, setStoreId] = useState<string | null>(null);
  const [misHistorias, setMisHistorias] = useState<Historia[]>([]);
  const [historiasTiendas, setHistoriasTiendas] = useState<Historia[]>([]);
  const [historiasPublicitarias, setHistoriasPublicitarias] = useState<Historia[]>([]);
  // Estado de vistas persiste en localStorage para que al recargar no se pierda
  const [vistas, setVistas] = useState<Set<string>>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('historias_vistas');
        return saved ? new Set(JSON.parse(saved)) : new Set();
      } catch (error) {
        console.error('Error al cargar historias vistas de localStorage:', error);
        return new Set();
      }
    }
    return new Set();
  });
  const [loading, setLoading] = useState(true);
  const [visorAbierto, setVisorAbierto] = useState(false);
  const creandoHistoriaRef = useRef(false);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    setLoading(true);
    
    const user = await getUser();
    if (!user) {
      setLoading(false);
      return;
    }

    const tid = await obtenerTiendaUsuario(user.id);
    if (tid) {
      setStoreId(tid);
      await recargarHistorias(tid);
    }
    
    setLoading(false);
  };

  // Guardar vistas en localStorage cuando cambien
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('historias_vistas', JSON.stringify([...vistas]));
    }
  }, [vistas]);

  const recargarHistorias = async (sid?: string) => {
    const tiendaId = sid || storeId;
    if (!tiendaId) return;

    const misHistoriasDB = await obtenerMisHistorias(tiendaId);
    const misHistoriasConvertidas: Historia[] = misHistoriasDB.map(h => ({
      id: h.id,
      nombre: "Mi historia",
      imagenUrl: h.image_url || "",
      tipo: "mia" as const,
      storeId: h.store_id || undefined,
      vistas: h.views,
      timestamp: new Date(h.created_at).getTime(),
      vista: true // Mis historias siempre se ven como vistas
    }));
    setMisHistorias(misHistoriasConvertidas);

    const historiasTiendasDB = await obtenerHistoriasTiendas(tiendaId);
    const historiasTiendasConvertidas: Historia[] = historiasTiendasDB.map(h => ({
      id: h.id,
      nombre: (h as any).stores?.name || "Tienda",
      imagenUrl: h.image_url || "",
      tipo: "tienda" as const,
      storeId: h.store_id || undefined,
      vistas: h.views,
      timestamp: new Date(h.created_at).getTime(),
      // Usar el Set de vistas para determinar si ya fue vista
      vista: vistas.has(h.id)
    }));
    setHistoriasTiendas(historiasTiendasConvertidas);

    setHistoriasPublicitarias([]);
  };

  const historias = [...historiasTiendas, ...historiasPublicitarias];

  const agregarHistoria = async (file: File): Promise<void> => {
    if (!storeId) {
      alert("No tienes una tienda configurada");
      return;
    }

    // Guard con useRef para bloquear sincrónicamente
    if (creandoHistoriaRef.current) return;
    creandoHistoriaRef.current = true;

    // Validar máximo 5 historias
    if (misHistorias.length >= 5) {
      alert("⚠️ Máximo 5 historias permitidas en el plan gratis");
      creandoHistoriaRef.current = false;
      return;
    }

    try {
      const imageUrl = await subirImagenHistoria(file, storeId);
      if (!imageUrl) {
        alert("Error subiendo imagen");
        return;
      }

      const nueva = await crearHistoria(storeId, imageUrl, "product");
      if (nueva) {
        await recargarHistorias();
      }
    } catch (error) {
      console.error("Error creando historia:", error);
      alert("Error al crear la historia");
    } finally {
      // SIEMPRE liberar el guard, incluso si hay error
      creandoHistoriaRef.current = false;
    }
  };

  const marcarVista = (id: string) => {
    setVistas(prev => new Set([...prev, id]));
  };

  const eliminarHistoria = async (id: string): Promise<void> => {
    const exito = await eliminarHistoriaDB(id);
    if (exito) {
      setMisHistorias(prev => prev.filter(h => h.id !== id));
      // Re-sincronizar desde BD para asegurar consistencia
      await recargarHistorias();
    } else {
      throw new Error('No se pudo eliminar la historia en la base de datos');
    }
  };

  return (
    <HistoriasContext.Provider
      value={{
        historias,
        misHistorias,
        loading,
        visorAbierto,
        agregarHistoria,
        marcarVista,
        eliminarHistoria,
        recargarHistorias: () => recargarHistorias(),
        setVisorAbierto
      }}
    >
      {children}
    </HistoriasContext.Provider>
  );
}

export function useHistorias() {
  const context = useContext(HistoriasContext);
  if (!context) {
    throw new Error("useHistorias debe usarse dentro de HistoriasProvider");
  }
  return context;
}
