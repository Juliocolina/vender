"use client";

import { createContext, useContext, useState, useEffect, useRef, ReactNode } from "react";
import { getUser } from "@/lib/supabase/auth";
import { obtenerTiendaUsuario } from "@/lib/supabase/productos";
import {
  crearCampana,
  obtenerCampanas,
  actualizarEstadoCampana,
  eliminarCampanaDB,
  subirImagenCampana,
  incrementarClics,
  incrementarImpresiones,
  obtenerCampanasBannerActivas,
  CampanaDB
} from "@/lib/supabase/campanas";

type TipoCampana = "tarjeta" | "historia" | "banner";
type EstadoCampana = "borrador" | "activa" | "pausada" | "completada";

export interface Campana {
  id: string;
  tipo: TipoCampana;
  titulo: string;
  descripcion: string;
  imagenUrl: string;
  destinoUrl: string;
  tipoDestino: "whatsapp" | "web" | "instagram" | "facebook" | "tiktok";
  presupuesto: number;
  duracion: number;
  estado: EstadoCampana;
  impresiones: number;
  clics: number;
  fechaInicio: string;
}

interface CampanasContextType {
  campanas: Campana[]; // Campañas del dueño (para Mis Campañas)
  campanasBannerRed: Campana[]; // Banners activos de toda la red (para StickyBannerFooter)
  campanaActivaBanner: Campana | null;
  loading: boolean;
  agregarCampana: (campana: Omit<Campana, "id"> & { imagenFile?: File | null }) => Promise<void>;
  toggleEstado: (id: string) => Promise<void>;
  eliminarCampana: (id: string) => Promise<void>;
  registrarImpresion: (id: string) => Promise<void>;
  registrarClic: (id: string) => Promise<void>;
  recargarCampanas: () => Promise<void>;
}

const CampanasContext = createContext<CampanasContextType | undefined>(undefined);

export const tiposDestinoConfig = {
  whatsapp: { label: "WhatsApp", color: "#25D366" },
  web: { label: "Web", color: "#1877F2" },
  instagram: { label: "Instagram", color: "#E1306C" },
  facebook: { label: "Facebook", color: "#1877F2" },
  tiktok: { label: "TikTok", color: "#000000" },
};

export function CampanasProvider({ children }: { children: ReactNode }) {
  const [campanas, setCampanas] = useState<Campana[]>([]); // Campañas del dueño
  const [campanasBannerRed, setCampanasBannerRed] = useState<Campana[]>([]); // Banners de la red
  const [storeId, setStoreId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const creandoCampanaRef = useRef(false);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    setLoading(true);
    const user = await getUser();
    
    if (user) {
      const tid = await obtenerTiendaUsuario(user.id);
      if (tid) {
        setStoreId(tid);
        await recargarCampanas(tid);
      }
    }
    
    // Cargar banners de la red (siempre, haya o no usuario)
    await recargarBannersRed();
    
    setLoading(false);
  };

  const recargarCampanas = async (sid?: string) => {
    const tiendaId = sid || storeId;
    if (!tiendaId) return;

    const campanasDB = await obtenerCampanas(tiendaId);
    const campanasConvertidas: Campana[] = campanasDB.map(c => ({
      id: c.id,
      tipo: c.tipo,
      titulo: c.titulo,
      descripcion: c.descripcion || "",
      imagenUrl: c.image_url || "",
      destinoUrl: c.destino_url || "",
      tipoDestino: c.tipo_destino,
      presupuesto: c.presupuesto,
      duracion: c.duracion,
      estado: c.estado,
      impresiones: c.impresiones,
      clics: c.clics,
      fechaInicio: c.fecha_inicio
    }));
    
    setCampanas(campanasConvertidas);
  };

  const recargarBannersRed = async () => {
    const bannersDB = await obtenerCampanasBannerActivas();
    const bannersConvertidos: Campana[] = bannersDB.map(c => ({
      id: c.id,
      tipo: c.tipo,
      titulo: c.titulo,
      descripcion: c.descripcion || "",
      imagenUrl: c.image_url || "",
      destinoUrl: c.destino_url || "",
      tipoDestino: c.tipo_destino,
      presupuesto: c.presupuesto,
      duracion: c.duracion,
      estado: c.estado,
      impresiones: c.impresiones,
      clics: c.clics,
      fechaInicio: c.fecha_inicio
    }));
    
    setCampanasBannerRed(bannersConvertidos);
  };

  const campanaActivaBanner = campanas.find(
    (c) => c.tipo === "banner" && c.estado === "activa"
  ) || null;

  const agregarCampana = async (campana: Omit<Campana, "id"> & { imagenFile?: File | null }) => {
    if (!storeId) {
      throw new Error("No tienes una tienda configurada");
    }
    
    // Guard contra doble envío
    if (creandoCampanaRef.current) return;
    creandoCampanaRef.current = true;

    try {
      let imageUrl = campana.imagenUrl;

      // Subir imagen si hay archivo
      if (campana.imagenFile) {
        const uploadedUrl = await subirImagenCampana(campana.imagenFile, storeId);
        if (!uploadedUrl) {
          throw new Error("Error subiendo la imagen de la campaña");
        }
        imageUrl = uploadedUrl;
      }

      const nuevaCampana = await crearCampana(storeId, {
        tipo: campana.tipo,
        titulo: campana.titulo,
        descripcion: campana.descripcion,
        image_url: imageUrl,
        destino_url: campana.destinoUrl,
        tipo_destino: campana.tipoDestino,
        duracion: campana.duracion,
        presupuesto: campana.presupuesto
      });

      if (!nuevaCampana) {
        throw new Error("Error al crear la campaña");
      }

      await recargarCampanas();
      await recargarBannersRed(); // Actualizar banners de la red
    } finally {
      // SIEMPRE liberar el guard
      creandoCampanaRef.current = false;
    }
  };

  const toggleEstado = async (id: string) => {
    const campana = campanas.find(c => c.id === id);
    if (!campana) return;

    const nuevoEstado = campana.estado === "activa" ? "pausada" : "activa";
    const exito = await actualizarEstadoCampana(id, nuevoEstado);
    
    if (exito) {
      setCampanas(prev =>
        prev.map(c =>
          c.id === id ? { ...c, estado: nuevoEstado } : c
        )
      );
      await recargarBannersRed(); // Actualizar banners de la red
    } else {
      throw new Error("No se pudo actualizar el estado de la campaña");
    }
  };

  const eliminarCampana = async (id: string) => {
    const exito = await eliminarCampanaDB(id);
    if (exito) {
      setCampanas(prev => prev.filter(c => c.id !== id));
      await recargarBannersRed(); // Actualizar banners de la red
    } else {
      throw new Error("No se pudo eliminar la campaña");
    }
  };

  const registrarImpresion = async (id: string) => {
    await incrementarImpresiones(id);
    setCampanas(prev =>
      prev.map(c =>
        c.id === id ? { ...c, impresiones: c.impresiones + 1 } : c
      )
    );
  };

  const registrarClic = async (id: string) => {
    await incrementarClics(id);
    setCampanas(prev =>
      prev.map(c =>
        c.id === id ? { ...c, clics: c.clics + 1 } : c
      )
    );
  };

  return (
    <CampanasContext.Provider
      value={{
        campanas,
        campanasBannerRed,
        campanaActivaBanner,
        loading,
        agregarCampana,
        toggleEstado,
        eliminarCampana,
        registrarImpresion,
        registrarClic,
        recargarCampanas: () => recargarCampanas(),
      }}
    >
      {children}
    </CampanasContext.Provider>
  );
}

export function useCampanas() {
  const context = useContext(CampanasContext);
  if (!context) {
    throw new Error("useCampanas debe usarse dentro de CampanasProvider");
  }
  return context;
}
