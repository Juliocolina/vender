"use client";

import { useRef, useState } from "react";
import { useHistorias, Historia } from "@/contexts/HistoriasContext";
import { VisorHistorias } from "./VisorHistorias";

export function Historias() {
  const { historias, misHistorias, agregarHistoria, marcarVista, eliminarHistoria, loading, visorAbierto, setVisorAbierto } = useHistorias();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [indiceVisor, setIndiceVisor] = useState(0);
  const [esHistoriaMia, setEsHistoriaMia] = useState(false);
  const archivoRef = useRef<HTMLInputElement>(null);
  const [subiendo, setSubiendo] = useState(false);

  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const scrollAmount = 120;
      scrollRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  const handleSubirHistoria = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || subiendo) return;
    
    // Limpiar el input para evitar re-subir
    e.target.value = '';
    
    setSubiendo(true);
    try {
      await agregarHistoria(file);
    } finally {
      setSubiendo(false);
    }
  };

  // Encontrar el índice real en historiasOrdenadas basado en el ID
  const abrirHistoria = (historiaId: string, esMia: boolean = false) => {
    const indiceReal = historiasOrdenadas.findIndex(h => h.id === historiaId);
    if (indiceReal === -1) return;
    
    setIndiceVisor(indiceReal);
    setEsHistoriaMia(esMia);
    setVisorAbierto(true);
  };

  // Ordenar: Mis historias primero, luego publicidades, luego otras tiendas
  // Usar Set para evitar duplicados por ID
  const idsUnicos = new Set<string>();
  const historiasOrdenadas = [
    ...misHistorias,
    ...historias.filter(h => h.tipo === "publicidad"),
    ...historias.filter(h => h.tipo === "tienda"),
  ].filter(historia => {
    if (idsUnicos.has(historia.id)) return false;
    idsUnicos.add(historia.id);
    return true;
  });

  return (
    <>
      <div className="w-full max-w-full overflow-hidden">
        <div className="relative flex items-center group">
          {/* Botón izquierda */}
          <button
            onClick={() => scroll("left")}
            className="absolute -left-2 z-10 bg-white/90 hover:bg-white p-1 rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          {/* Scroll de historias */}
          <div
            ref={scrollRef}
            className="flex items-center gap-3 overflow-x-auto py-1 px-1 w-full"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {/* Botón subir mi historia */}
            <div className="flex flex-col items-center flex-shrink-0">
              <label className="relative w-10 h-10 md:w-12 md:h-12 rounded-full border-2 border-dashed border-vender-gold flex items-center justify-center cursor-pointer hover:bg-vender-gold/10 transition-colors overflow-hidden">
                {subiendo ? (
                  <div className="w-4 h-4 md:w-5 md:h-5 border-2 border-vender-gold border-t-transparent rounded-full animate-spin" />
                ) : (
                  <span className="text-lg md:text-xl text-vender-gold">+</span>
                )}
                <input
                  ref={archivoRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleSubirHistoria}
                  disabled={subiendo}
                />
              </label>
              <span className="text-[8px] md:text-[9px] text-gray-300 mt-1 max-w-[40px] md:max-w-[48px] truncate text-center">
                {subiendo ? "Subiendo..." : "Subir"}
              </span>
            </div>

            {/* Mis historias - Borde siempre dorado porque son mías */}
            {misHistorias.map((historia) => (
              <button
                key={historia.id}
                onClick={() => abrirHistoria(historia.id, true)}
                className="flex flex-col items-center flex-shrink-0"
              >
                <div className="w-10 h-10 md:w-12 md:h-12 rounded-full p-0.5 bg-gradient-to-tr from-vender-gold to-yellow-300">
                  <div className="w-full h-full rounded-full bg-gray-700 flex items-center justify-center overflow-hidden">
                    {historia.imagenUrl ? (
                      <img src={historia.imagenUrl} alt="Mi historia" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-[10px] md:text-xs font-bold text-white">Yo</span>
                    )}
                  </div>
                </div>
                <span className="text-[8px] md:text-[9px] mt-1 max-w-[40px] md:max-w-[48px] truncate text-center text-gray-300">
                  Mi historia
                </span>
              </button>
            ))}

            {/* Historias de otros y publicidades - NO incluir mis historias */}
            {/* Usar Set para evitar duplicados por ID */}
            {(() => {
              const idsUnicos = new Set<string>();
              return historias.filter(h => h.tipo !== "mia").filter(historia => {
                if (idsUnicos.has(historia.id)) return false;
                idsUnicos.add(historia.id);
                return true;
              }).map((historia) => (
                <button
                  key={historia.id}
                  onClick={() => abrirHistoria(historia.id, false)}
                  className="flex flex-col items-center flex-shrink-0 group"
                >
                  <div className={`w-10 h-10 md:w-12 md:h-12 rounded-full p-0.5 ${
                    historia.tipo === "publicidad"
                      ? "bg-vender-gold shadow-lg shadow-vender-gold/30"
                      : historia.vista
                      ? "bg-gray-600"
                      : "bg-gradient-to-tr from-vender-gold to-yellow-300"
                  }`}>
                    <div className="w-full h-full rounded-full bg-gray-700 flex items-center justify-center overflow-hidden">
                      {historia.imagenUrl ? (
                        <img src={historia.imagenUrl} alt={historia.nombre} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-[10px] md:text-xs font-bold text-white">
                          {historia.nombre.charAt(0)}
                        </span>
                      )}
                    </div>
                  </div>
                  <span className={`text-[8px] md:text-[9px] mt-1 max-w-[40px] md:max-w-[48px] truncate text-center ${
                    historia.tipo === "publicidad" ? "text-vender-gold font-bold" : "text-gray-300"
                  }`}>
                    {historia.nombre}
                  </span>
                </button>
              ));
            })()}
          </div>

          {/* Botón derecha */}
          <button
            onClick={() => scroll("right")}
            className="absolute -right-2 z-10 bg-white/90 hover:bg-white p-1 rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      {/* Visor de historias */}
      {visorAbierto && (
        <VisorHistorias
          historias={historiasOrdenadas}
          indiceInicial={indiceVisor}
          esMia={esHistoriaMia}
          onClose={() => setVisorAbierto(false)}
          onVista={marcarVista}
          onEliminar={eliminarHistoria}
        />
      )}
    </>
  );
}
