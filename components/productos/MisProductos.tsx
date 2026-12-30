"use client";

import { useState, useRef, useEffect } from "react";
import * as XLSX from "xlsx";
import { toast } from "sonner";
import { confirmAlert } from 'react-confirm-alert';
import 'react-confirm-alert/src/react-confirm-alert.css';
import { getUser } from "@/lib/supabase/auth";
import {
  obtenerTiendaUsuario,
  obtenerCategorias,
  obtenerProductos,
  crearProducto,
  crearProductosBulk,
  actualizarProducto,
  eliminarProducto,
  subirImagenProducto,
  crearCategoria,
} from "@/lib/supabase/productos";

interface Categoria {
  id: string;
  name: string;
  slug: string;
  image_url: string | null;
  productos_count?: number;
}

interface Producto {
  id: string;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  image_url: string | null;
  category_id: string | null;
}

export function MisProductos({ onBack }: { onBack: () => void }) {
  const [storeId, setStoreId] = useState<string | null>(null);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState<string | null>(null);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [loading, setLoading] = useState(true);
  const [subiendo, setSubiendo] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Modal de producto
  const [modalAbierto, setModalAbierto] = useState(false);
  const [productoEditando, setProductoEditando] = useState<Producto | null>(null);
  const [nombreProducto, setNombreProducto] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [precio, setPrecio] = useState('');
  const [stock, setStock] = useState('1');
  const [imagenPreview, setImagenPreview] = useState('');
  const [imagenFile, setImagenFile] = useState<File | null>(null);
  const [guardando, setGuardando] = useState(false);

  // Modal de categoría
  const [modalCategoriaAbierto, setModalCategoriaAbierto] = useState(false);
  const [nombreNuevaCategoria, setNombreNuevaCategoria] = useState('');
  const [creandoCategoria, setCreandoCategoria] = useState(false);

  // Cargar datos iniciales
  useEffect(() => {
    cargarDatos();
  }, []);

  // Cargar productos cuando cambia la categoría
  useEffect(() => {
    if (storeId) {
      cargarProductos();
    }
  }, [categoriaSeleccionada, storeId]);

  // Cerrar menú al hacer click fuera
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuAbierto(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const cargarDatos = async () => {
    setLoading(true);
    const user = await getUser();
    
    if (!user) {
      setLoading(false);
      return;
    }

    const tiendaId = await obtenerTiendaUsuario(user.id);
    if (!tiendaId) {
      toast.error("No tienes una tienda configurada");
      setLoading(false);
      return;
    }

    setStoreId(tiendaId);
    const cats = await obtenerCategorias(tiendaId);
    setCategorias(cats);
    setLoading(false);
  };

  const cargarProductos = async () => {
    if (!storeId) return;
    
    const prods = await obtenerProductos(storeId, categoriaSeleccionada || undefined);
    setProductos(prods);
  };

  // Abrir modal para nuevo producto
  const abrirModalNuevo = () => {
    if (!categoriaSeleccionada) {
      toast.warning('Selecciona una categoría primero');
      return;
    }
    setProductoEditando(null);
    setNombreProducto('');
    setDescripcion('');
    setPrecio('');
    setStock('1');
    setImagenPreview('');
    setImagenFile(null);
    setModalAbierto(true);
  };

  // Abrir modal para editar producto existente
  const abrirModalEditar = (producto: Producto) => {
    setProductoEditando(producto);
    setNombreProducto(producto.name);
    setDescripcion(producto.description || '');
    setPrecio(producto.price.toString());
    setStock(producto.stock.toString());
    setImagenPreview(producto.image_url || '');
    setImagenFile(null);
    setModalAbierto(true);
  };

  // Handle subir imagen en modal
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

  // Guardar producto (crear o actualizar)
  const handleGuardarProducto = async () => {
    if (!storeId || !nombreProducto.trim() || !precio || !categoriaSeleccionada) {
      toast.warning('Completa todos los campos obligatorios');
      return;
    }

    setGuardando(true);
    let imageUrl = imagenPreview;

    // Subir nueva imagen si se seleccionó
    if (imagenFile) {
      const uploadedUrl = await subirImagenProducto(imagenFile, storeId);
      if (uploadedUrl) {
        imageUrl = uploadedUrl;
      }
    }

    try {
      if (productoEditando) {
        // Actualizar producto existente
        const exito = await actualizarProducto(productoEditando.id, {
          name: nombreProducto,
          description: descripcion || null,
          price: parseFloat(precio),
          stock: parseInt(stock),
          image_url: imageUrl || null,
          category_id: categoriaSeleccionada,
        });
        
        if (exito) {
          await cargarProductos();
          setModalAbierto(false);
          toast.success('Producto actualizado');
        } else {
          toast.error('Error al actualizar el producto');
        }
      } else {
        // Crear nuevo producto
        const nuevo = await crearProducto(storeId, {
          name: nombreProducto,
          description: descripcion || undefined,
          price: parseFloat(precio),
          stock: parseInt(stock),
          image_url: imageUrl || undefined,
          category_id: categoriaSeleccionada,
        });

        if (nuevo) {
          await cargarProductos();
          setModalAbierto(false);
          toast.success('Producto creado');
        } else {
          toast.error('Error al crear el producto');
        }
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error al guardar el producto');
    } finally {
      setGuardando(false);
    }
  };

  // Subir desde galería (múltiples imágenes y crear productos)
  const handleSubirDesdeGaleria = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0 || !storeId) return;

    if (!categoriaSeleccionada) {
      toast.warning('Selecciona una categoría primero');
      return;
    }

    setSubiendo(true);
    let creados = 0;

    // Subir todas las imágenes y crear productos
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const imageUrl = await subirImagenProducto(file, storeId);
      
      if (imageUrl) {
        // Crear producto con datos básicos
        const nuevoProducto = await crearProducto(storeId, {
          name: file.name.replace(/\.[^/.]+$/, ""),
          price: 0,
          stock: 1,
          image_url: imageUrl,
          category_id: categoriaSeleccionada,
        });

        if (nuevoProducto) {
          creados++;
        }
      }
    }

    setSubiendo(false);
    await cargarProductos();
    
    if (creados > 0) {
      toast.success(`${creados} producto${creados > 1 ? 's' : ''} creado${creados > 1 ? 's' : ''} exitosamente`);
    } else {
      toast.error('No se pudieron crear los productos');
    }
  };

  const descargarPlantilla = () => {
    const wb = XLSX.utils.book_new();
    const data = [
      ['nombre', 'descripcion', 'precio', 'stock', 'imagen_url'],
      ['Gorra Urbana Negra', 'Gorra ajustable de algodón', '15.99', '50', 'https://ejemplo.com/gorra1.jpg'],
      ['Gorra Vintage', 'Estilo retro, varios colores', '19.99', '30', 'https://ejemplo.com/gorra2.jpg'],
      ['Camiseta Básica', '100% algodón, todas las tallas', '12.50', '100', 'https://ejemplo.com/camiseta1.jpg'],
    ];
    const ws = XLSX.utils.aoa_to_sheet(data);
    XLSX.utils.book_append_sheet(wb, ws, 'Productos');
    XLSX.writeFile(wb, 'plantilla_productos.xlsx');
  };

  const handleImportarExcel = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !storeId) return;

    if (!categoriaSeleccionada) {
      toast.warning('Selecciona una categoría primero');
      return;
    }

    setSubiendo(true);
    
    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(firstSheet) as Array<Record<string, unknown>>;
      
      const productosImportar = jsonData.map(row => ({
        name: String(row['nombre'] || 'Sin nombre'),
        description: String(row['descripcion'] || ''),
        price: parseFloat(String(row['precio'] || '0')),
        stock: parseInt(String(row['stock'] || '0')),
        image_url: String(row['imagen_url'] || ''),
        category_id: categoriaSeleccionada || undefined
      }));
      
      const cantidad = await crearProductosBulk(storeId, productosImportar);
      await cargarProductos();
      toast.success(`${cantidad} productos importados exitosamente`);
    } catch (error) {
      console.error('Error al importar Excel:', error);
      toast.error('Error al importar el archivo. Asegúrate de usar el formato correcto.');
    } finally {
      setSubiendo(false);
    }
  };

  const handleEliminarProducto = async (productoId: string) => {
    confirmAlert({
      title: 'Eliminar producto',
      message: '¿Estás seguro de que quieres eliminar este producto?',
      buttons: [
        {
          label: 'Sí, eliminar',
          onClick: async () => {
            const exito = await eliminarProducto(productoId);
            if (exito) {
              await cargarProductos();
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

  const handleCrearCategoria = () => {
    setNombreNuevaCategoria('');
    setModalCategoriaAbierto(true);
  };

  const confirmarCrearCategoria = async () => {
    if (!nombreNuevaCategoria.trim() || !storeId) return;
    
    setCreandoCategoria(true);
    const nueva = await crearCategoria(storeId, nombreNuevaCategoria);
    setCreandoCategoria(false);
    
    if (nueva) {
      setCategorias([...categorias, nueva]);
      setModalCategoriaAbierto(false);
      setNombreNuevaCategoria('');
    }
  };

  const categoriaActiva = categorias.find(c => c.id === categoriaSeleccionada);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-gray-300 border-t-vender-blue rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto pb-24">
      <div className="px-4 sm:px-6 lg:px-8 py-6">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={onBack}
            className="p-2 hover:bg-gray-100 rounded-xl transition-colors text-gray-600"
            aria-label="Volver"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div className="flex-1">
            <h1 className="text-2xl font-black text-vender-blue">Productos</h1>
            <p className="text-gray-500 text-sm">Gestiona el catálogo de tu tienda</p>
          </div>
        </div>

        {/* Filtros de categoría */}
        <div className="flex gap-2 overflow-x-auto pb-4 mb-6" style={{ scrollbarWidth: "none" }}>
          <button
            onClick={() => setCategoriaSeleccionada(null)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${
              categoriaSeleccionada === null
                ? "bg-vender-blue text-white shadow-md"
                : "bg-gray-100 text-gray-500 hover:bg-gray-200"
            }`}
          >
            <span>📋</span>
            <span>Todas</span>
          </button>
          {categorias.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategoriaSeleccionada(cat.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${
                categoriaSeleccionada === cat.id
                  ? "bg-vender-blue text-white shadow-md"
                  : "bg-gray-100 text-gray-500 hover:bg-gray-200"
              }`}
            >
              {cat.image_url ? (
                <img src={cat.image_url} alt={cat.name} className="w-5 h-5 rounded object-cover" />
              ) : (
                <span>🏷️</span>
              )}
              <span>{cat.name}</span>
              <span className="bg-white/20 px-2 py-0.5 rounded-full text-xs">
                {cat.productos_count || 0}
              </span>
            </button>
          ))}
          <button
            onClick={handleCrearCategoria}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap bg-gray-100 text-gray-500 hover:bg-gray-200"
          >
            <span>+</span>
            <span>Nueva</span>
          </button>
        </div>

        {/* Vista de categorías */}
        {categoriaSeleccionada === null ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {categorias.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setCategoriaSeleccionada(cat.id)}
                className="bg-white rounded-2xl border border-gray-200 p-6 hover:shadow-lg hover:border-vender-gold transition-all group"
              >
                <div className="aspect-square rounded-xl bg-gray-100 mb-4 flex items-center justify-center group-hover:bg-vender-gold/10 transition-colors overflow-hidden">
                  {cat.image_url ? (
                    <img src={cat.image_url} alt={cat.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-5xl opacity-40">🏷️</span>
                  )}
                </div>
                <h3 className="font-bold text-vender-blue text-left">{cat.name}</h3>
                <p className="text-sm text-gray-500 text-left">{cat.productos_count || 0} productos</p>
              </button>
            ))}
          </div>
        ) : (
          // Vista de productos de una categoría
          <div>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setCategoriaSeleccionada(null)}
                  className="p-2 hover:bg-gray-100 rounded-xl transition-colors text-gray-600"
                  aria-label="Volver"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <div>
                  <h2 className="text-xl font-bold text-vender-blue">{categoriaActiva?.name}</h2>
                  <p className="text-sm text-gray-500">{productos.length} productos</p>
                </div>
              </div>

              {/* Botón crear producto */}
              <div className="flex items-center gap-2">
                <button
                  onClick={abrirModalNuevo}
                  className="w-10 h-10 bg-vender-gold hover:bg-[#b8962e] text-vender-blue rounded-xl flex items-center justify-center transition-colors flex-shrink-0"
                  title="Crear producto"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </button>

                {/* Menú Dropdown */}
                <div className="relative" ref={menuRef}>
                  <button
                    onClick={() => setMenuAbierto(!menuAbierto)}
                    disabled={subiendo}
                    className="w-10 h-10 text-vender-blue hover:bg-gray-100 rounded-xl flex items-center justify-center transition-colors flex-shrink-0 disabled:opacity-50"
                    title="Más acciones"
                  >
                    {subiendo ? (
                      <div className="w-5 h-5 border-2 border-vender-blue border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                      </svg>
                    )}
                  </button>

                  {menuAbierto && !subiendo && (
                    <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-lg border border-gray-200 py-2 z-50">
                      <label className="block px-4 py-2.5 hover:bg-gray-50 cursor-pointer transition-colors">
                        <div className="flex items-center gap-2">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          <div>
                            <span className="font-medium text-gray-700 block">Desde galería</span>
                            <span className="text-xs text-gray-400">Múltiples fotos</span>
                          </div>
                        </div>
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          className="hidden"
                          onChange={(e) => { handleSubirDesdeGaleria(e); setMenuAbierto(false); }}
                        />
                      </label>
                      <label className="block px-4 py-2.5 hover:bg-gray-50 cursor-pointer transition-colors">
                        <div className="flex items-center gap-2">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                          <div>
                            <span className="font-medium text-gray-700 block">Importar de Excel</span>
                            <span className="text-xs text-gray-400">Carga masiva</span>
                          </div>
                        </div>
                        <input
                          type="file"
                          accept=".xlsx,.xls,.csv"
                          className="hidden"
                          onChange={(e) => { handleImportarExcel(e); setMenuAbierto(false); }}
                        />
                      </label>
                      <button
                        onClick={() => { descargarPlantilla(); setMenuAbierto(false); }}
                        className="w-full text-left px-4 py-2.5 hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex items-center gap-2">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                          </svg>
                          <div>
                            <span className="font-medium text-gray-700 block">Descargar plantilla</span>
                            <span className="text-xs text-gray-400">Formato Excel</span>
                          </div>
                        </div>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Grid de productos o estado vacío */}
            {productos.length === 0 ? (
              <div className="text-center py-16 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-300">
                <span className="text-6xl mb-4 block opacity-50">📦</span>
                <p className="text-gray-500 font-medium mb-2">No tienes productos en esta categoría</p>
                <p className="text-sm text-gray-400 mb-6">Crea tu primer producto</p>
                
                <button
                  onClick={abrirModalNuevo}
                  className="w-10 h-10 bg-vender-gold hover:bg-[#b8962e] text-vender-blue rounded-xl flex items-center justify-center transition-colors"
                  title="Crear producto"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {productos.map((producto) => (
                  <ProductoCard
                    key={producto.id}
                    producto={producto}
                    onEditar={abrirModalEditar}
                    onEliminar={handleEliminarProducto}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal de Producto */}
      {modalAbierto && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="font-bold text-vender-blue">
                {productoEditando ? 'Editar Producto' : 'Nuevo Producto'}
              </h3>
              <button
                onClick={() => setModalAbierto(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Imagen */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Imagen</label>
                <div className="flex gap-3">
                  <div className="w-20 h-20 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                    {imagenPreview ? (
                      <img src={imagenPreview} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400 text-2xl">📦</div>
                    )}
                  </div>
                  <label className="flex-1 cursor-pointer">
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-vender-gold transition-colors">
                      <span className="text-sm text-gray-500">Cambiar imagen</span>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleImagenChange}
                    />
                  </label>
                </div>
              </div>

              {/* Nombre */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Nombre *</label>
                <input
                  type="text"
                  value={nombreProducto}
                  onChange={(e) => setNombreProducto(e.target.value)}
                  placeholder="Nombre del producto"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-vender-gold focus:outline-none"
                />
              </div>

              {/* Descripción */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Descripción</label>
                <textarea
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                  placeholder="Descripción del producto"
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-vender-gold focus:outline-none resize-none"
                />
              </div>

              {/* Precio y Stock */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Precio *</label>
                  <input
                    type="number"
                    value={precio}
                    onChange={(e) => setPrecio(e.target.value)}
                    placeholder="0.00"
                    step="0.01"
                    min="0"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-vender-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Stock</label>
                  <input
                    type="number"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    min="0"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-vender-gold focus:outline-none"
                  />
                </div>
              </div>

              {/* Categoría seleccionada */}
              <div className="bg-gray-50 p-3 rounded-xl">
                <p className="text-xs text-gray-500">Categoría</p>
                <p className="font-bold text-gray-800">{categoriaActiva?.name}</p>
              </div>

              {/* Botones */}
              <div className="flex gap-2 pt-2">
                <button
                  onClick={handleGuardarProducto}
                  disabled={guardando || !nombreProducto.trim() || !precio}
                  className="flex-1 bg-vender-gold text-vender-blue font-bold py-3 rounded-xl hover:bg-[#b8962e] transition-colors disabled:opacity-50"
                >
                  {guardando ? 'Guardando...' : productoEditando ? 'Guardar Cambios' : 'Crear Producto'}
                </button>
                <button
                  onClick={() => setModalAbierto(false)}
                  className="px-4 py-3 border-2 border-gray-200 rounded-xl text-gray-600 font-bold hover:bg-gray-100"
                  disabled={guardando}
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Nueva Categoría */}
      {modalCategoriaAbierto && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm">
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="font-bold text-vender-blue">Nueva Categoría</h3>
              <button
                onClick={() => setModalCategoriaAbierto(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <div className="p-6">
              <input
                type="text"
                value={nombreNuevaCategoria}
                onChange={(e) => setNombreNuevaCategoria(e.target.value)}
                placeholder="Nombre de la categoría"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-vender-gold focus:outline-none"
                autoFocus
              />

              <div className="flex gap-2 mt-4">
                <button
                  onClick={confirmarCrearCategoria}
                  disabled={creandoCategoria || !nombreNuevaCategoria.trim()}
                  className="flex-1 bg-vender-gold text-vender-blue font-bold py-3 rounded-xl hover:bg-[#b8962e] transition-colors disabled:opacity-50"
                >
                  {creandoCategoria ? 'Creando...' : 'Crear'}
                </button>
                <button
                  onClick={() => setModalCategoriaAbierto(false)}
                  className="px-4 py-3 border-2 border-gray-200 rounded-xl text-gray-600 font-bold hover:bg-gray-100"
                  disabled={creandoCategoria}
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Componente de tarjeta de producto con menú para móvil
function ProductoCard({ 
  producto, 
  onEditar, 
  onEliminar 
}: { 
  producto: Producto;
  onEditar: (producto: Producto) => void;
  onEliminar: (id: string) => void;
}) {
  const [menuAbierto, setMenuAbierto] = useState(false);

  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow">
      <div className="aspect-square bg-gray-100 relative overflow-hidden">
        {producto.image_url ? (
          <img src={producto.image_url} alt={producto.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-4xl opacity-40">📦</div>
        )}
        
        {/* Botón de 3 puntitos - Siempre visible */}
        <div className="absolute top-2 right-2">
          <button
            onClick={() => setMenuAbierto(!menuAbierto)}
            className="bg-white/90 backdrop-blur-sm text-gray-700 p-1.5 rounded-lg shadow-md hover:bg-white transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
            </svg>
          </button>

          {/* Menú desplegable */}
          {menuAbierto && (
            <>
              {/* Overlay para cerrar */}
              <div 
                className="fixed inset-0 z-40" 
                onClick={() => setMenuAbierto(false)}
              />
              
              {/* Menú */}
              <div className="absolute right-0 mt-1 w-32 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
                <button
                  onClick={() => {
                    setMenuAbierto(false);
                    onEditar(producto);
                  }}
                  className="w-full text-left px-3 py-2 hover:bg-gray-50 transition-colors flex items-center gap-2"
                >
                  <span>✏️</span>
                  <span className="text-sm font-medium text-gray-700">Editar</span>
                </button>
                <button
                  onClick={() => {
                    setMenuAbierto(false);
                    onEliminar(producto.id);
                  }}
                  className="w-full text-left px-3 py-2 hover:bg-red-50 transition-colors flex items-center gap-2"
                >
                  <span>🗑️</span>
                  <span className="text-sm font-medium text-red-600">Eliminar</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
      
      <div className="p-3">
        <p className="font-bold text-gray-800 truncate">{producto.name}</p>
        <div className="flex items-center justify-between mt-1">
          <p className="text-vender-blue font-bold">${producto.price.toFixed(2)}</p>
          <span className="text-xs text-gray-500">{producto.stock} uds</span>
        </div>
      </div>
    </div>
  );
}
