"use client";

import { useEffect, useState } from "react";
import { useCampanas, tiposDestinoConfig } from "@/contexts/CampanasContext";

// Iconos SVG puros
const EyeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
  </svg>
);

const XIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);

export function StickyBannerFooter() {
  const { campanasBannerRed, registrarClic } = useCampanas();
  const [indiceActual, setIndiceActual] = useState(0);
  const [modalImagen, setModalImagen] = useState(false);

  // Filtrar solo campañas banner activas de la red
  const campanasActivas = campanasBannerRed.filter(
    (c) => c.tipo === "banner" && c.estado === "activa"
  );

  // Rotación automática cada 5 segundos
  useEffect(() => {
    if (campanasActivas.length <= 1) return;

    const intervalo = setInterval(() => {
      setIndiceActual((prev) => (prev + 1) % campanasActivas.length);
    }, 5000);

    return () => clearInterval(intervalo);
  }, [campanasActivas.length]);

  // Barra de progreso
  const [progreso, setProgreso] = useState(0);

  useEffect(() => {
    if (campanasActivas.length <= 1) return;

    setProgreso(0);
    const duracion = 5000;
    const paso = 50;
    let elapsed = 0;

    const timer = setInterval(() => {
      elapsed += paso;
      setProgreso((elapsed / duracion) * 100);
      if (elapsed >= duracion) {
        elapsed = 0;
      }
    }, paso);

    return () => clearInterval(timer);
  }, [indiceActual, campanasActivas.length]);

  // Sin campañas activas - mostrar banner por defecto
  if (campanasActivas.length === 0) {
    return (
      <div className="fixed bottom-0 left-0 md:left-56 lg:left-64 right-0 bg-[#1e293b] p-3 shadow-[0_-4px_10px_rgba(0,0,0,0.2)] z-40 flex items-center justify-between border-t border-gray-600">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gray-600 rounded-full flex items-center justify-center font-bold text-white text-[10px]">
            V
          </div>
          <div>
            <h3 className="text-white font-black text-xs md:text-sm">
              STICKY BANNER FOOTER
            </h3>
            <p className="text-gray-400 text-[9px] md:text-[10px]">
              Crea tu campaña y aparece aquí
            </p>
          </div>
        </div>
        <button 
          onClick={() => window.location.href = '/dashboard'}
          className="bg-vender-gold text-vender-blue px-4 py-1.5 rounded-full text-[10px] font-bold"
        >
          Crear campaña
        </button>
      </div>
    );
  }

  // Índice seguro para evitar undefined si cambian las campañas activas
  const indiceSeguro = campanasActivas.length > 0 ? indiceActual % campanasActivas.length : 0;
  const campanaActual = campanasActivas[indiceSeguro];
  const destConfig = campanaActual ? tiposDestinoConfig[campanaActual.tipoDestino] : null;

  const handleClick = () => {
    if (!campanaActual || !campanaActual.destinoUrl) return;
    registrarClic(campanaActual.id);
    
    try {
      const url = new URL(campanaActual.destinoUrl);
      if (url.protocol === 'https:' || url.protocol === 'http:') {
        window.open(url.toString(), '_blank', 'noopener,noreferrer');
      }
    } catch {
      console.warn('URL de campaña inválida:', campanaActual.destinoUrl);
    }
  };

  if (!campanaActual || !destConfig) return null;

  return (
    <div className="fixed bottom-0 left-0 md:left-56 lg:left-64 right-0 bg-[#1e293b] shadow-[0_-4px_10px_rgba(0,0,0,0.2)] z-40 border-t border-gray-600">
      {/* Barra de progreso */}
      {campanasActivas.length > 1 && (
        <div className="h-0.5 bg-gray-700">
          <div
            className="h-full bg-vender-gold transition-all duration-100"
            style={{ width: `${progreso}%` }}
          />
        </div>
      )}

      <div className="p-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gray-600 rounded-full flex items-center justify-center overflow-hidden flex-shrink-0">
            {campanaActual.imagenUrl ? (
              <img
                src={campanaActual.imagenUrl}
                alt={campanaActual.titulo}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-white text-[10px] font-bold">
                {campanaActual.titulo.charAt(0).toUpperCase()}
              </span>
            )}
          </div>
          <div className="min-w-0">
            <h3 className="text-white font-black text-xs md:text-sm truncate">
              {campanaActual.titulo}
            </h3>
            <p className="text-gray-400 text-[9px] md:text-[10px] truncate">
              {campanaActual.descripcion}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setModalImagen(true)}
            className="p-2 rounded-full hover:bg-gray-700 transition-colors flex items-center gap-1.5"
            title="Ver publicidad"
          >
            <EyeIcon />
          </button>
          <button
            onClick={handleClick}
            className="px-3 py-1.5 rounded-full text-[10px] font-bold text-white transition-transform hover:scale-105"
            style={{ backgroundColor: destConfig.color }}
          >
            {destConfig.label}
          </button>

          {/* Indicadores fijos decorativos (3 puntitos) */}
          {campanasActivas.length > 1 && (
            <div className="flex gap-1 ml-2">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className={`w-1.5 h-1.5 rounded-full transition-all ${
                    i === indiceActual % 3 ? "bg-vender-gold" : "bg-gray-500"
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modal para ver imagen de la campaña */}
      {modalImagen && campanaActual.imagenUrl && (
        <div 
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
          onClick={() => setModalImagen(false)}
        >
          <button
            onClick={() => setModalImagen(false)}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
          >
            <XIcon />
          </button>
          <img
            src={campanaActual.imagenUrl}
            alt={campanaActual.titulo}
            className="max-w-full max-h-full object-contain rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
