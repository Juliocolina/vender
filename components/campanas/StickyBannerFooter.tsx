"use client";

import { useEffect, useState } from "react";
import { useCampanas, tiposDestinoConfig } from "@/contexts/CampanasContext";

// Icons as SVG components
const EyeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 text-gray-300">
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
  </svg>
);

const XMarkIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-white">
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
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

  // Indicadores de progreso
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
            className="p-2 rounded-full hover:bg-gray-700 transition-colors"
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

          {/* Indicadores de carrusel */}
          {campanasActivas.length > 1 && (
            <div className="flex gap-1 ml-2">
              {campanasActivas.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setIndiceActual(i)}
                  className={`w-1.5 h-1.5 rounded-full transition-all ${
                    i === indiceActual ? "bg-vender-gold w-3" : "bg-gray-500"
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
            <XMarkIcon />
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
