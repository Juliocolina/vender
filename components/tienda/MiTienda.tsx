"use client";

import { toast } from "sonner";
import { useState, useEffect } from "react";
import { confirmAlert } from 'react-confirm-alert';
import 'react-confirm-alert/src/react-confirm-alert.css';
import { getUser } from "@/lib/supabase/auth";
import { obtenerMiTienda, actualizarTienda, subirLogoTienda, Store } from "@/lib/supabase/tienda";
import { obtenerCategorias, crearCategoria, actualizarCategoria, eliminarCategoria, subirImagenCategoria, Categoria as CategoriaDB } from "@/lib/supabase/productos";
import { obtenerBanners, crearBanner, subirImagenBanner, eliminarBanner, Banner as BannerDB } from "@/lib/supabase/banners";

type Tab = "general" | "banners" | "redes" | "categorias";

// Usar tipos de la base de datos
type Categoria = CategoriaDB;
type Banner = BannerDB;

export function MiTienda({ onBack, onStoreUpdate }: { onBack: () => void; onStoreUpdate?: (store: Partial<Store>) => void }) {
  const [activeTab, setActiveTab] = useState<Tab>("general");
  const [loading, setLoading] = useState(true);
  const [storeId, setStoreId] = useState<string | null>(null);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [store, setStore] = useState<Partial<Store>>({
    name: "",
    description: "",
    logo_url: "",
    whatsapp: "",
    tiktok: "",
    instagram: "",
    facebook: "",
    website: "",
  });

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    setLoading(true);
    const user = await getUser();
    
    if (user) {
      const tienda = await obtenerMiTienda(user.id);
      if (tienda) {
        setStoreId(tienda.id);
        setStore(tienda);
        
        const cats = await obtenerCategorias(tienda.id);
        setCategorias(cats);
      }
    }
    setLoading(false);
  };

  const tabs = [
    { id: "general" as Tab, label: "Información", icon: "📋" },
    { id: "banners" as Tab, label: "Banners", icon: "🖼️" },
    { id: "redes" as Tab, label: "Redes", icon: "🔗" },
    { id: "categorias" as Tab, label: "Categorías", icon: "🏷️" },
  ];

  return (
    <div className="flex-1 overflow-y-auto flex flex-col pb-24">
      <div className="max-w-4xl mx-auto w-full px-4 sm:px-6 py-6 space-y-6">
        {/* Header con botón volver */}
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="p-2 hover:bg-gray-100 rounded-xl transition-colors text-gray-600"
            aria-label="Volver"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-2xl font-black text-vender-blue">Mi Tienda</h1>
        </div>

        {/* Tabs - Segmented Control */}
        <div className="bg-gray-100 p-1 rounded-xl flex gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                activeTab === tab.id
                  ? "bg-white text-vender-blue border border-slate-200"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              <span>{tab.icon}</span>
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Contenido */}
        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-gray-300 border-t-vender-blue rounded-full animate-spin" />
          </div>
        ) : (
          <>
            {activeTab === "general" && (
              <GeneralTab
                store={store}
                setStore={setStore}
                storeId={storeId}
                onSave={cargarDatos}
                onStoreUpdate={onStoreUpdate}
              />
            )}
            {activeTab === "banners" && <BannersTab storeId={storeId} categorias={categorias} />}
            {activeTab === "redes" && <RedesTab store={store} setStore={setStore} storeId={storeId} onStoreUpdate={onStoreUpdate} />}
            {activeTab === "categorias" && <CategoriasTab categorias={categorias} setCategorias={setCategorias} storeId={storeId} />}
          </>
        )}
      </div>
    </div>
  );
}

function GeneralTab({ store, setStore, storeId, onSave, onStoreUpdate }: { 
  store: Partial<Store>; 
  setStore: (s: Partial<Store>) => void;
  storeId: string | null;
  onSave: () => void;
  onStoreUpdate?: (store: Partial<Store>) => void;
}) {
  const [saving, setSaving] = useState(false);
  const [subiendoLogo, setSubiendoLogo] = useState(false);

  const handleSubirLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !storeId) return;

    setSubiendoLogo(true);
    
    try {
      const logoUrl = await subirLogoTienda(file, storeId);
      
      if (logoUrl) {
        const exito = await actualizarTienda(storeId, { logo_url: logoUrl });
        if (exito) {
          setStore({ ...store, logo_url: logoUrl });
          toast.success('Logo actualizado exitosamente');
        }
      } else {
        toast.error('Error al subir el logo');
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error al subir el logo');
    } finally {
      setSubiendoLogo(false);
    }
  };

  const handleSave = async () => {
    if (!storeId) return;
    setSaving(true);
    const exito = await actualizarTienda(storeId, {
      name: store.name,
      description: store.description,
      website: store.website,
    });
    setSaving(false);
    
    if (exito) {
      toast.success('Cambios guardados exitosamente');
      onStoreUpdate?.(store);
      onSave();
    } else {
      toast.error('Error al guardar');
    }
  };

  return (
    <div className="space-y-6">
      {/* Card: Información General */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
        <h2 className="text-lg font-bold text-vender-blue">Información General</h2>
        
        {/* Sección de enlace público compacto */}
        {store.slug && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={`${process.env.NEXT_PUBLIC_SITE_URL || 'https://vender-nine.vercel.app'}/${store.slug}`}
                className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs text-gray-700 truncate"
              />
              <button
                onClick={() => {
                  navigator.clipboard.writeText(`${process.env.NEXT_PUBLIC_SITE_URL || 'https://vender-nine.vercel.app'}/${store.slug}`);
                  toast.success('Enlace copiado');
                }}
                className="p-2 bg-slate-100 hover:bg-slate-200 text-gray-600 rounded-lg transition-colors shrink-0"
                title="Copiar enlace"
                aria-label="Copiar enlace"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </button>
              {store.whatsapp && (
                <button
                  onClick={() => {
                    const mensaje = encodeURIComponent(`¡Hola! Mira mi catálogo aquí: ${process.env.NEXT_PUBLIC_SITE_URL || 'https://vender-nine.vercel.app'}/${store.slug}`);
                    window.open(`${store.whatsapp}?text=${mensaje}`, '_blank');
                  }}
                  className="p-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors shrink-0"
                  title="Compartir por WhatsApp"
                  aria-label="Compartir por WhatsApp"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                </button>
              )}
              <a
                href={`/${store.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 border-2 border-vender-gold text-vender-blue rounded-lg hover:bg-vender-gold/10 transition-colors shrink-0"
                title="Ver tienda"
                aria-label="Ver tienda"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </a>
            </div>
          </div>
        )}
        
        {/* Formulario de identidad en 2 columnas */}
        <div className="md:grid md:grid-cols-12 gap-6">
          {/* Columna izquierda: Logo */}
          <div className="md:col-span-4 flex flex-col items-center gap-3">
            <div className="w-24 h-24 rounded-full bg-gray-100 ring-4 ring-vender-gold/25 flex items-center justify-center overflow-hidden">
              {store.logo_url ? (
                <img src={store.logo_url} alt="Logo" className="w-full h-full object-cover" />
              ) : (
                <span className="text-4xl text-gray-400">🏪</span>
              )}
            </div>
            <label className="cursor-pointer bg-slate-100 hover:bg-slate-200 px-4 py-2 rounded-lg text-sm font-medium text-gray-700 transition-colors">
              {subiendoLogo ? 'Subiendo...' : 'Cambiar logo'}
              <input 
                type="file" 
                accept="image/*" 
                className="hidden" 
                onChange={handleSubirLogo}
                disabled={subiendoLogo}
              />
            </label>
          </div>

          {/* Columna derecha: Formulario */}
          <div className="md:col-span-8 space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Nombre de la tienda *</label>
              <input
                type="text"
                value={store.name || ""}
                onChange={(e) => setStore({ ...store, name: e.target.value })}
                placeholder="Mi Tienda Increíble"
                className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:border-vender-gold focus:outline-none transition-colors text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Sitio Web</label>
              <input
                type="url"
                value={store.website || ""}
                onChange={(e) => setStore({ ...store, website: e.target.value })}
                placeholder="https://mitienda.com"
                className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:border-vender-gold focus:outline-none transition-colors text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Descripción</label>
              <textarea
                value={store.description || ""}
                onChange={(e) => setStore({ ...store, description: e.target.value })}
                placeholder="Describe tu tienda..."
                rows={3}
                className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:border-vender-gold focus:outline-none transition-colors resize-none text-sm"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Footer de guardado */}
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full sm:w-auto bg-vender-gold text-vender-blue font-semibold rounded-xl px-6 py-2.5 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {saving ? (
            <>
              <div className="w-4 h-4 border-2 border-vender-blue border-t-transparent rounded-full animate-spin" />
              Guardando...
            </>
          ) : 'Guardar Cambios'}
        </button>
      </div>
    </div>
  );
}

function BannersTab({ storeId, categorias }: { storeId: string | null; categorias: Categoria[] }) {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [mostrarPreview, setMostrarPreview] = useState(false);
  const [imagenFile, setImagenFile] = useState<File | null>(null);
  const [imagenPreview, setImagenPreview] = useState('');
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('');
  const [subiendo, setSubiendo] = useState(false);
  const [creando, setCreando] = useState(false);

  useEffect(() => {
    if (storeId) {
      cargarBanners();
    }
  }, [storeId]);

  const cargarBanners = async () => {
    if (!storeId) return;
    const bannersData = await obtenerBanners(storeId);
    setBanners(bannersData);
  };

  const handleImagenChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImagenFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => {
      setImagenPreview(ev.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const abrirPreview = () => {
    if (!imagenPreview) {
      toast.warning('Selecciona una imagen primero');
      return;
    }
    setMostrarPreview(true);
  };

  const confirmarBanner = async () => {
    if (!storeId || !imagenFile) return;

    setCreando(true);
    setSubiendo(true);

    const imagenUrl = await subirImagenBanner(imagenFile, storeId);
    setSubiendo(false);

    if (!imagenUrl) {
      toast.error('Error al subir la imagen');
      setCreando(false);
      return;
    }

    const nuevoBanner = await crearBanner(storeId, {
      image_url: imagenUrl,
      category_id: categoriaSeleccionada || undefined,
    });

    if (nuevoBanner) {
      setBanners([nuevoBanner, ...banners]);
      setMostrarFormulario(false);
      setMostrarPreview(false);
      setImagenFile(null);
      setImagenPreview('');
      setCategoriaSeleccionada('');
    } else {
      toast.error('Error al crear el banner');
    }
    setCreando(false);
  };

  const handleEliminarBanner = async (bannerId: string) => {
    confirmAlert({
      title: 'Eliminar banner',
      message: '¿Estás seguro de que quieres eliminar este banner?',
      buttons: [
        {
          label: 'Sí, eliminar',
          onClick: async () => {
            const exito = await eliminarBanner(bannerId);
            if (exito) {
              setBanners(banners.filter(b => b.id !== bannerId));
            } else {
              toast.error('Error al eliminar el banner');
            }
          }
        },
        {
          label: 'Cancelar',
          onClick: () => {}
        }
      ]
    });
  };

  const categoriaNombre = (id: string) => {
    const cat = categorias.find(c => c.id === id);
    return cat?.name || '';
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-vender-blue">Banners Promocionales</h2>
        <button
          onClick={() => setMostrarFormulario(true)}
          className="w-10 h-10 bg-vender-gold hover:bg-[#b8962e] text-vender-blue rounded-xl flex items-center justify-center transition-colors"
          title="Nuevo banner"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        </button>
      </div>

      {/* Formulario de creación */}
      {mostrarFormulario && (
        <div className="bg-gray-50 rounded-xl p-6 space-y-4">
          <h3 className="font-bold text-gray-800">Nuevo Banner</h3>

          {/* Subir imagen */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Imagen del Banner</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImagenChange}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white"
            />
            {imagenPreview ? (
              <div className="mt-3 rounded-xl overflow-hidden border-2 border-vender-gold/30 h-48 relative">
                <img src={imagenPreview} alt="Preview" className="w-full h-full object-cover" />
                <div className="absolute bottom-2 right-2 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded">
                  ✓ Lista para guardar
                </div>
              </div>
            ) : (
              <div className="mt-3 rounded-xl border-2 border-dashed border-gray-300 h-48 flex items-center justify-center bg-gray-50">
                <div className="text-center">
                  <span className="text-4xl opacity-30 block mb-2">🖼️</span>
                  <p className="text-sm text-gray-400">Selecciona una imagen para ver la preview</p>
                </div>
              </div>
            )}          </div>

          {/* Selector de categoría */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Categoría (opcional)</label>
            <select
              value={categoriaSeleccionada}
              onChange={(e) => setCategoriaSeleccionada(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-vender-gold focus:outline-none"
            >
              <option value="">Sin categoría (solo imagen)</option>
              {categorias.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
            {categoriaSeleccionada && (
              <p className="text-xs text-gray-500 mt-1">
                Al hacer click, el cliente irá a: {categoriaNombre(categoriaSeleccionada)}
              </p>
            )}
          </div>

          {/* Botones */}
          <div className="flex gap-2">
            <button
              onClick={abrirPreview}
              disabled={!imagenPreview}
              className="flex-1 bg-white border-2 border-vender-gold text-vender-blue font-bold py-3 rounded-xl hover:bg-vender-gold/10 transition-colors disabled:opacity-50"
            >
              👁️ Vista Previa
            </button>
            <button
              onClick={() => {
                setMostrarFormulario(false);
                setImagenFile(null);
                setImagenPreview('');
                setCategoriaSeleccionada('');
              }}
              className="px-4 py-3 border-2 border-gray-200 rounded-xl text-gray-600 font-bold hover:bg-gray-100"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Modal de preview */}
      {mostrarPreview && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden">
            <div className="p-4 border-b border-gray-200">
              <h3 className="font-bold text-vender-blue">Vista Previa del Banner</h3>
            </div>

            {/* Banner preview */}
            <div className="aspect-video bg-gray-100 relative">
              <img src={imagenPreview} alt="Preview" className="w-full h-full object-cover" />
              {categoriaSeleccionada && (
                <div className="absolute bottom-3 left-3 bg-white/90 px-3 py-1.5 rounded-lg text-sm font-bold">
                  🏷️ {categoriaNombre(categoriaSeleccionada)}
                </div>
              )}
            </div>

            <div className="p-4 space-y-3">
              <p className="text-sm text-gray-600">
                {categoriaSeleccionada
                  ? 'Este banner redirigirá a la categoría seleccionada.'
                  : 'Este banner mostrará solo la imagen.'}
              </p>

              <div className="flex gap-2">
                <button
                  onClick={confirmarBanner}
                  disabled={subiendo || creando}
                  className="flex-1 bg-vender-gold text-vender-blue font-bold py-3 rounded-xl hover:bg-[#b8962e] transition-colors disabled:opacity-50"
                >
                  {subiendo ? 'Subiendo...' : creando ? 'Creando...' : '✓ Publicar Banner'}
                </button>
                <button
                  onClick={() => setMostrarPreview(false)}
                  className="px-4 py-3 border-2 border-gray-200 rounded-xl text-gray-600 font-bold hover:bg-gray-100"
                  disabled={subiendo || creando}
                >
                  Editar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Lista de banners existentes */}
      {banners.length === 0 && !mostrarFormulario && (
        <div className="text-center py-12 bg-gray-50 rounded-xl">
          <span className="text-4xl mb-2 block">🖼️</span>
          <p className="text-gray-500 font-medium">No tienes banners creados</p>
          <p className="text-sm text-gray-400 mt-1">Crea banners para promocionar tus ofertas</p>
        </div>
      )}

      {banners.length > 0 && (
        <div className="grid gap-4">
          {banners.map((banner) => (
            <div key={banner.id} className="relative rounded-xl overflow-hidden bg-gray-100 aspect-video group">
              <img src={banner.image_url} alt="Banner" className="w-full h-full object-cover" />
              {banner.category_id && (
                <div className="absolute bottom-3 left-3 bg-white/90 px-3 py-1.5 rounded-lg text-sm font-bold">
                  🏷️ {categoriaNombre(banner.category_id)}
                </div>
              )}
              <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => handleEliminarBanner(banner.id)}
                  className="bg-red-500 text-white p-2 rounded-lg hover:bg-red-600 transition-colors"
                >
                  🗑️
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function RedesTab({ store, setStore, storeId, onStoreUpdate }: { store: Partial<Store>; setStore: (s: Partial<Store>) => void; storeId: string | null; onStoreUpdate?: (store: Partial<Store>) => void }) {
  const [saving, setSaving] = useState(false);
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [instagramUser, setInstagramUser] = useState('');
  const [tiktokUser, setTiktokUser] = useState('');

  // Extraer números y usuarios al cargar
  useEffect(() => {
    // WhatsApp
    if (store.whatsapp) {
      const match = store.whatsapp.match(/wa\.me\/(\d+)/);
      if (match) {
        setWhatsappNumber(match[1]);
      } else {
        setWhatsappNumber(store.whatsapp);
      }
    }
    
    // Instagram - extraer usuario de la URL
    if (store.instagram) {
      const match = store.instagram.match(/instagram\.com\/([^\/\?]+)/);
      if (match) {
        setInstagramUser(match[1].replace('@', ''));
      } else {
        setInstagramUser(store.instagram.replace('@', ''));
      }
    }
    
    // TikTok - extraer usuario de la URL
    if (store.tiktok) {
      const match = store.tiktok.match(/tiktok\.com\/@?([^\/\?]+)/);
      if (match) {
        setTiktokUser(match[1].replace('@', ''));
      } else {
        setTiktokUser(store.tiktok.replace('@', ''));
      }
    }
  }, [store.whatsapp, store.instagram, store.tiktok]);

  const handleSave = async () => {
    if (!storeId) return;
    setSaving(true);
    
    // Construir URLs
    const whatsappUrl = whatsappNumber.trim() 
      ? `https://wa.me/${whatsappNumber.replace(/\D/g, '')}` 
      : '';
    
    const instagramUrl = instagramUser.trim()
      ? `https://instagram.com/${instagramUser.replace('@', '')}`
      : '';
    
    const tiktokUrl = tiktokUser.trim()
      ? `https://tiktok.com/@${tiktokUser.replace('@', '')}`
      : '';
    
    const exito = await actualizarTienda(storeId, {
      whatsapp: whatsappUrl,
      tiktok: tiktokUrl,
      instagram: instagramUrl,
      facebook: store.facebook,
    });
    
    if (exito) {
      onStoreUpdate?.({ ...store, whatsapp: whatsappUrl, instagram: instagramUrl, tiktok: tiktokUrl });
    } else {
      toast.error('Error al guardar');
    }
    
    setSaving(false);
  };

  return (
    <div className="space-y-6">
      {/* Card: Redes Sociales */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
        <h2 className="text-lg font-bold text-vender-blue">Redes Sociales</h2>

        <div className="grid gap-4">
        {/* WhatsApp */}
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-lg flex-shrink-0 flex items-center justify-center text-white"
            style={{ backgroundColor: "#25D366" }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
            </svg>
          </div>
          <input
            type="tel"
            value={whatsappNumber}
            onChange={(e) => setWhatsappNumber(e.target.value.replace(/\D/g, ''))}
            placeholder="584121234567"
            maxLength={15}
            className="flex-1 min-w-0 px-3 py-2.5 rounded-lg border border-slate-200 focus:border-vender-gold focus:outline-none transition-colors text-sm"
          />
        </div>

        {/* Instagram */}
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-lg flex-shrink-0 flex items-center justify-center text-white"
            style={{ backgroundColor: "#E1306C" }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
            </svg>
          </div>
          <div className="flex-1 min-w-0 flex items-center gap-2">
            <span className="text-gray-400 font-medium">@</span>
            <input
              type="text"
              value={instagramUser}
              onChange={(e) => setInstagramUser(e.target.value.replace('@', ''))}
              placeholder="usuario"
              className="flex-1 min-w-0 px-3 py-2.5 rounded-lg border border-slate-200 focus:border-vender-gold focus:outline-none transition-colors text-sm"
            />
          </div>
        </div>

        {/* TikTok */}
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-lg flex-shrink-0 flex items-center justify-center text-white"
            style={{ backgroundColor: "#000000" }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-5.2 1.74 2.89 2.89 0 012.31-4.64 2.93 2.93 0 01.88.13V9.4a6.84 6.84 0 00-1-.05A6.33 6.33 0 005 20.1a6.34 6.34 0 0010.86-4.43v-7a8.16 8.16 0 004.77 1.52v-3.4a4.85 4.85 0 01-1-.1z"/>
            </svg>
          </div>
          <div className="flex-1 min-w-0 flex items-center gap-2">
            <span className="text-gray-400 font-medium">@</span>
            <input
              type="text"
              value={tiktokUser}
              onChange={(e) => setTiktokUser(e.target.value.replace('@', ''))}
              placeholder="usuario"
              className="flex-1 min-w-0 px-3 py-2.5 rounded-lg border border-slate-200 focus:border-vender-gold focus:outline-none transition-colors text-sm"
            />
          </div>
        </div>

        {/* Facebook */}
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-lg flex-shrink-0 flex items-center justify-center text-white"
            style={{ backgroundColor: "#1877F2" }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
            </svg>
          </div>
          <input
            type="url"
            value={store.facebook || ""}
            onChange={(e) => setStore({ ...store, facebook: e.target.value })}
            placeholder="facebook.com/mi-pagina"
            className="flex-1 min-w-0 px-3 py-2.5 rounded-lg border border-slate-200 focus:border-vender-gold focus:outline-none transition-colors text-sm"
          />
        </div>
        </div>
      </div>

      {/* Footer de guardado */}
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full sm:w-auto bg-vender-gold text-vender-blue font-semibold rounded-xl px-6 py-2.5 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {saving ? (
            <>
              <div className="w-4 h-4 border-2 border-vender-blue border-t-transparent rounded-full animate-spin" />
              Guardando...
            </>
          ) : 'Guardar Cambios'}
        </button>
      </div>
    </div>
  );
}

function CategoriasTab({ categorias, setCategorias, storeId }: { 
  categorias: Categoria[]; 
  setCategorias: (c: Categoria[]) => void;
  storeId: string | null;
}) {
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [nombreCategoria, setNombreCategoria] = useState('');
  const [imagenCategoria, setImagenCategoria] = useState<File | null>(null);
  const [previewImagen, setPreviewImagen] = useState('');
  const [creando, setCreando] = useState(false);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [nombreEditado, setNombreEditado] = useState('');
  const [imagenEditada, setImagenEditada] = useState<File | null>(null);
  const [previewEditado, setPreviewEditado] = useState('');
  const [actualizando, setActualizando] = useState(false);
  
  const handleImagenChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImagenCategoria(file);
    const reader = new FileReader();
    reader.onload = (ev) => setPreviewImagen(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleImagenEditChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImagenEditada(file);
    const reader = new FileReader();
    reader.onload = (ev) => setPreviewEditado(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const crearNuevaCategoria = async () => {
    if (!storeId || !nombreCategoria.trim()) return;
    
    setCreando(true);
    let imageUrl: string | undefined;
    
    if (imagenCategoria) {
      imageUrl = await subirImagenCategoria(imagenCategoria, storeId) || undefined;
    }
    
    const nuevaCategoria = await crearCategoria(storeId, nombreCategoria, imageUrl);
    
    if (nuevaCategoria) {
      setCategorias([...categorias, { ...nuevaCategoria, productos_count: 0 }]);
      setNombreCategoria('');
      setImagenCategoria(null);
      setPreviewImagen('');
      setMostrarFormulario(false);
    } else {
      toast.error('Error al crear la categoría');
    }
    setCreando(false);
  };

  const iniciarEdicion = (cat: Categoria) => {
    setEditandoId(cat.id);
    setNombreEditado(cat.name);
    setPreviewEditado(cat.image_url || '');
  };

  const cancelarEdicion = () => {
    setEditandoId(null);
    setNombreEditado('');
    setImagenEditada(null);
    setPreviewEditado('');
  };

  const guardarEdicion = async (categoriaId: string) => {
    if (!nombreEditado.trim()) return;
    setActualizando(true);
    
    let imageUrl: string | null | undefined = undefined;
    
    if (imagenEditada) {
      imageUrl = await subirImagenCategoria(imagenEditada, storeId!) || null;
    }
    
    const exito = await actualizarCategoria(categoriaId, { 
      nombre: nombreEditado,
      image_url: imageUrl
    });
    setActualizando(false);
    
    if (exito) {
      setCategorias(categorias.map(c => {
        if (c.id === categoriaId) {
          return { 
            ...c, 
            name: nombreEditado.trim().toLowerCase().replace(/\b\w/g, x => x.toUpperCase()),
            image_url: imagenEditada ? (imageUrl ?? null) : c.image_url
          };
        }
        return c;
      }));
      setEditandoId(null);
      setNombreEditado('');
      setImagenEditada(null);
      setPreviewEditado('');
    } else {
      toast.error('Error al actualizar la categoría');
    }
  };

  const handleEliminar = async (categoriaId: string) => {
    confirmAlert({
      title: 'Eliminar categoría',
      message: '¿Estás seguro de que quieres eliminar esta categoría? Los productos asociados quedarán sin categoría.',
      buttons: [
        {
          label: 'Sí, eliminar',
          onClick: async () => {
            const exito = await eliminarCategoria(categoriaId);
            if (exito) {
              setCategorias(categorias.filter(c => c.id !== categoriaId));
            } else {
              toast.error('Error al eliminar la categoría');
            }
          }
        },
        {
          label: 'Cancelar',
          onClick: () => {}
        }
      ]
    });
  };
  
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-vender-blue">Categorías</h2>
        <button 
          onClick={() => setMostrarFormulario(true)}
          className="w-10 h-10 bg-vender-gold hover:bg-[#b8962e] text-vender-blue rounded-xl flex items-center justify-center transition-colors"
          title="Nueva categoría"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        </button>
      </div>

      {mostrarFormulario && (
        <div className="bg-gray-50 rounded-xl p-4 space-y-3">
          <input
            type="text"
            value={nombreCategoria}
            onChange={(e) => setNombreCategoria(e.target.value)}
            placeholder="Nombre de la categoría (ej: Juguetes)"
            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-vender-gold focus:outline-none"
            maxLength={50}
            autoFocus
          />
          
          <div className="flex items-center gap-3">
            <label className="cursor-pointer flex items-center gap-2 text-sm text-gray-600 hover:text-vender-blue">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span>{previewImagen ? 'Cambiar' : 'Imagen (opcional)'}</span>
              <input type="file" accept="image/*" className="hidden" onChange={handleImagenChange} />
            </label>
            {previewImagen && (
              <img src={previewImagen} alt="Preview" className="w-10 h-10 rounded-lg object-cover" />
            )}
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={crearNuevaCategoria}
              disabled={creando || !nombreCategoria.trim()}
              className="flex-1 bg-vender-gold text-vender-blue font-bold py-2 rounded-xl disabled:opacity-50 text-sm"
            >
              {creando ? 'Creando...' : 'Crear'}
            </button>
            <button
              onClick={() => { setMostrarFormulario(false); setNombreCategoria(''); setImagenCategoria(null); setPreviewImagen(''); }}
              className="px-4 py-2 border-2 border-gray-200 rounded-xl text-gray-600 font-bold hover:bg-gray-100 text-sm"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {categorias.length === 0 && !mostrarFormulario && (
        <div className="text-center py-12 bg-gray-50 rounded-xl">
          <span className="text-4xl mb-2 block">🏷️</span>
          <p className="text-gray-500 font-medium">No tienes categorías creadas</p>
          <p className="text-sm text-gray-400 mt-1">Crea categorías para organizar tus productos</p>
        </div>
      )}

      {categorias.length > 0 && (
        <div className="space-y-2">
          {categorias.map((cat) => (
            <div key={cat.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              {cat.image_url ? (
                <img src={cat.image_url} alt={cat.name} className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
              ) : (
                <span className="text-xl flex-shrink-0">🏷️</span>
              )}
              
              {editandoId === cat.id ? (
                <div className="flex-1 space-y-2">
                  <input
                    type="text"
                    value={nombreEditado}
                    onChange={(e) => setNombreEditado(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-vender-gold focus:outline-none text-sm"
                    autoFocus
                  />
                  <div className="flex items-center gap-2">
                    <label className="p-2 text-gray-500 hover:text-vender-blue hover:bg-gray-100 rounded-lg cursor-pointer" title="Cambiar imagen">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <input type="file" accept="image/*" className="hidden" onChange={handleImagenEditChange} />
                    </label>
                    <button
                      onClick={() => guardarEdicion(cat.id)}
                      disabled={actualizando}
                      className="p-2 text-green-600 hover:bg-green-50 rounded-lg disabled:opacity-50"
                      title="Guardar"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </button>
                    <button onClick={cancelarEdicion} className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg" title="Cancelar">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex-1">
                    <p className="font-bold text-gray-800 text-sm">{cat.name}</p>
                    <p className="text-xs text-gray-500">{cat.productos_count || 0} productos</p>
                  </div>
                  <button onClick={() => iniciarEdicion(cat)} className="p-1.5 text-gray-500 hover:text-vender-blue hover:bg-gray-100 rounded-lg" title="Editar">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>
                  <button onClick={() => handleEliminar(cat.id)} className="p-1.5 text-gray-500 hover:text-red-500 hover:bg-gray-100 rounded-lg" title="Eliminar">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
