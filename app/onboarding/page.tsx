"use client";

import { useState, useEffect } from "react";

// Force dynamic rendering to avoid prerender errors
export const dynamic = 'force-dynamic';
import { useRouter } from "next/navigation";
import { createBrowserClient } from "@/lib/supabase/client";
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';

const countries = [
  { code: 'VE', name: 'Venezuela', flag: '🇻🇪' },
  { code: 'CO', name: 'Colombia', flag: '🇨🇴' },
  { code: 'MX', name: 'México', flag: '🇲🇽' },
  { code: 'AR', name: 'Argentina', flag: '🇦🇷' },
  { code: 'PE', name: 'Perú', flag: '🇵🇪' },
  { code: 'EC', name: 'Ecuador', flag: '🇪🇨' },
  { code: 'CL', name: 'Chile', flag: '🇨🇱' },
  { code: 'ES', name: 'España', flag: '🇪🇸' },
  { code: 'US', name: 'Estados Unidos', flag: '🇺🇸' },
];

export default function OnboardingPage() {
  const [storeName, setStoreName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugAvailable, setSlugAvailable] = useState<boolean | null>(null);
  const [checkingSlug, setCheckingSlug] = useState(false);
  const [whatsapp, setWhatsapp] = useState("");
  const [country, setCountry] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState(1);
  const [checkingExistingStore, setCheckingExistingStore] = useState(true);
  
  const router = useRouter();
  const supabase = createBrowserClient();

  // Verificar si ya tiene tienda al cargar la página
  useEffect(() => {
    const checkExistingStore = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data: store } = await supabase
            .from('stores')
            .select('id')
            .eq('user_id', user.id)
            .single();
          
          if (store) {
            router.replace("/dashboard");
            return;
          }
        }
      } catch (error) {
        // No hay tienda, continuar
      } finally {
        setCheckingExistingStore(false);
      }
    };
    
    checkExistingStore();
  }, [router, supabase]);

  // Generar slug a partir del nombre
  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Quitar acentos
      .replace(/[^a-z0-9\s-]/g, '') // Solo alfanuméricos
      .replace(/\s+/g, '-') // Espacios a guiones
      .replace(/-+/g, '-') // Múltiples guiones a uno
      .replace(/^-|-$/g, '') // Quitar guiones al inicio/final
      .substring(0, 60);
  };

  // Verificar disponibilidad del slug
  const checkSlugAvailability = async (slugToCheck: string) => {
    if (!slugToCheck || slugToCheck.length < 3) {
      setSlugAvailable(null);
      return;
    }

    // Rutas reservadas
    const reservedSlugs = ['dashboard', 'onboarding', 'login', 'api', 'auth', 'admin', 'settings', 'productos', 'tienda', 'store'];
    if (reservedSlugs.includes(slugToCheck)) {
      setSlugAvailable(false);
      return;
    }

    setCheckingSlug(true);
    try {
      const { data, error } = await supabase
        .from('stores')
        .select('slug')
        .eq('slug', slugToCheck)
        .single();
      
      setSlugAvailable(!data);
    } catch {
      setSlugAvailable(true);
    } finally {
      setCheckingSlug(false);
    }
  };

  // Actualizar slug cuando cambia el nombre
  const handleStoreNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    setStoreName(name);
    const newSlug = generateSlug(name);
    setSlug(newSlug);
    
    // Debounce para verificar disponibilidad
    clearTimeout((window as any).slugCheckTimeout);
    (window as any).slugCheckTimeout = setTimeout(() => {
      checkSlugAvailability(newSlug);
    }, 500);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    try {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) throw new Error("Inicia sesión nuevamente.");
      
      const formattedWhatsapp = `https://wa.me/${whatsapp.replace(/\+/g, '')}`;

      // Verificar si existe perfil, si no, crearlo
      const { data: perfilExistente } = await supabase
        .from('perfiles')
        .select('id')
        .eq('id', user.id)
        .single();

      if (!perfilExistente) {
        // Crear perfil si no existe
        await supabase
          .from('perfiles')
          .insert([{
            id: user.id,
            email: user.email,
            nombre: user.user_metadata?.full_name || null
          }]);
      }

      const { data: store, error: saveError } = await supabase
        .from('stores')
        .insert([{
          user_id: user.id,
          name: storeName,
          slug: slug,
          whatsapp: formattedWhatsapp,
          country: country,
        }])
        .select()
        .single();
        
      if (saveError) {
        // Si el error es de slug duplicado, generar uno nuevo
        if (saveError.code === '23505') {
          const newSlug = `${slug}-${Date.now().toString(36)}`;
          const { data: retryStore, error: retryError } = await supabase
            .from('stores')
            .insert([{
              user_id: user.id,
              name: storeName,
              slug: newSlug,
              whatsapp: formattedWhatsapp,
              country: country,
            }])
            .select()
            .single();
          
          if (retryError) throw retryError;
          if (retryStore) {
            await supabase
              .from('perfiles')
              .update({ tienda_id: retryStore.id })
              .eq('id', user.id);
          }
        } else {
          throw saveError;
        }
      } else if (store) {
        const { error: updateError } = await supabase
          .from('perfiles')
          .update({ tienda_id: store.id })
          .eq('id', user.id);
        
        if (updateError) {
          console.error('Error actualizando perfil:', updateError);
          throw new Error('Tienda creada pero hubo un error al vincularla a tu cuenta. Contacta a soporte.');
        }
      }
      
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const canContinue = step === 1 
    ? storeName.length >= 3 && slug.length >= 3 && slugAvailable === true
    : step === 2 
    ? whatsapp.length >= 10 
    : true;

  return checkingExistingStore ? (
    <div className="min-h-screen bg-gradient-to-br from-[#0a1a2f] via-[#0f2847] to-[#0a1a2f] flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-vender-gold border-t-transparent rounded-full animate-spin" />
    </div>
  ) : (
    <div className="min-h-screen bg-gradient-to-br from-[#0a1a2f] via-[#0f2847] to-[#0a1a2f] flex flex-col items-center justify-center p-4 sm:p-6">
      {/* Logo */}
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-black text-white tracking-wider">VENDER</h1>
        <p className="text-vender-gold text-sm mt-1">Tu tienda en minutos</p>
      </div>

      {/* Progress bar */}
      <div className="w-full max-w-md mb-6">
        <div className="flex justify-between mb-2">
          {[1, 2, 3].map((s) => (
            <div key={s} className={`flex-1 h-1 mx-0.5 rounded-full transition-all ${s <= step ? 'bg-vender-gold' : 'bg-white/20'}`} />
          ))}
        </div>
        <p className="text-white/60 text-xs text-center">Paso {step} de 3</p>
      </div>

      {/* Card principal */}
      <div className="w-full max-w-md">
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
          {/* Header dinámico */}
          <div className="bg-gradient-to-r from-vender-blue to-[#0f2847] p-6 text-center">
            {step === 1 && (
              <>
                <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-3xl">🏪</span>
                </div>
                <h2 className="text-xl font-bold text-white">¿Cómo se llama tu tienda?</h2>
                <p className="text-white/70 text-sm mt-1">El nombre que tus clientes verán</p>
              </>
            )}
            {step === 2 && (
              <>
                <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-3xl">📱</span>
                </div>
                <h2 className="text-xl font-bold text-white">WhatsApp de contacto</h2>
                <p className="text-white/70 text-sm mt-1">Tus clientes te escribirán aquí</p>
              </>
            )}
            {step === 3 && (
              <>
                <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-3xl">🌎</span>
                </div>
                <h2 className="text-xl font-bold text-white">¿Desde dónde vendes?</h2>
                <p className="text-white/70 text-sm mt-1">Para mostrarte precios locales</p>
              </>
            )}
          </div>

          {/* Contenido */}
          <div className="p-6">
            {error && (
              <div className="bg-red-50 text-red-600 text-sm p-3 rounded-xl mb-4">
                {error}
              </div>
            )}

            {step === 1 && (
              <div className="space-y-4">
                <input
                  autoFocus
                  type="text"
                  placeholder="Ej: TechStore, ModaStyle..."
                  value={storeName}
                  onChange={handleStoreNameChange}
                  className="w-full p-4 text-lg border-2 border-gray-200 rounded-xl focus:border-vender-gold focus:outline-none transition-colors"
                  maxLength={50}
                />
                <p className="text-gray-400 text-xs text-center">{storeName.length}/50 caracteres</p>
                
                {/* Preview del enlace */}
                {slug && (
                  <div className="bg-gray-50 rounded-xl p-4 border-2 border-gray-200">
                    <p className="text-xs text-gray-500 mb-2 font-medium">Tu enlace público será:</p>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-700 font-medium break-all">
                        {process.env.NEXT_PUBLIC_SITE_URL || 'https://vender-nine.vercel.app'}/{slug}
                      </span>
                      {checkingSlug ? (
                        <div className="w-4 h-4 border-2 border-gray-300 border-t-vender-gold rounded-full animate-spin" />
                      ) : slugAvailable === true ? (
                        <span className="text-green-500 text-lg">✓</span>
                      ) : slugAvailable === false ? (
                        <span className="text-red-500 text-lg">✗</span>
                      ) : null}
                    </div>
                    {slugAvailable === false && (
                      <p className="text-red-500 text-xs mt-2">Este nombre no está disponible</p>
                    )}
                    {slugAvailable === true && (
                      <p className="text-green-600 text-xs mt-2">¡Enlace disponible!</p>
                    )}
                  </div>
                )}
              </div>
            )}

            {step === 2 && (
              <div className="space-y-2">
                <PhoneInput
                  country={'ve'}
                  value={whatsapp}
                  onChange={(phone) => setWhatsapp(phone)}
                  enableSearch={true}
                  placeholder="Número de WhatsApp"
                  inputClass="!w-full !p-4 !pl-16 !text-lg !border-2 !border-gray-200 !rounded-xl focus:!border-vender-gold"
                  containerClass="!w-full"
                  buttonClass="!border-2 !border-gray-200 !rounded-l-xl"
                />
                <p className="text-gray-400 text-xs text-center">Incluye el código de país</p>
              </div>
            )}

            {step === 3 && (
              <div className="grid grid-cols-2 gap-3 max-h-64 overflow-y-auto">
                {countries.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => setCountry(c.code)}
                    className={`p-3 rounded-xl border-2 transition-all flex items-center gap-2 ${
                      country === c.code
                        ? 'border-vender-gold bg-vender-gold/10'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <span className="text-2xl">{c.flag}</span>
                    <span className="text-sm font-medium text-gray-700">{c.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Footer con botones */}
          <div className="p-6 pt-0 flex gap-3">
            {step > 1 && (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                className="flex-1 py-3 px-4 border-2 border-gray-200 text-gray-600 font-bold rounded-xl hover:bg-gray-50 transition-colors"
              >
                Atrás
              </button>
            )}
            
            {step < 3 ? (
              <button
                type="button"
                onClick={() => setStep(step + 1)}
                disabled={!canContinue}
                className="flex-1 bg-vender-gold text-vender-blue font-black py-3 px-4 rounded-xl uppercase tracking-wide hover:bg-[#b8962e] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Continuar
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={loading || !country}
                className="flex-1 bg-vender-gold text-vender-blue font-black py-3 px-4 rounded-xl uppercase tracking-wide hover:bg-[#b8962e] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-vender-blue border-t-transparent rounded-full animate-spin" />
                    <span>Creando...</span>
                  </>
                ) : (
                  <>
                    <span>🚀</span>
                    <span>Crear mi tienda</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <p className="text-white/40 text-xs mt-8 text-center">
        Al continuar, aceptas nuestros términos de servicio
      </p>
    </div>
  );
}
