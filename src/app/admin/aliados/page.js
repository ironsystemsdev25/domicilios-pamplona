"use client";
import { useEffect, useMemo, useState } from "react";
import { db } from "@/lib/firebase";
import {
  collection,
  onSnapshot,
  addDoc,
  deleteDoc,
  doc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";
import Papa from "papaparse";

export default function GestionAliados() {
  const [tiendas, setTiendas] = useState([]);
  const [nombre, setNombre] = useState("");
  const [categoria, setCategoria] = useState("Comidas Rápidas");
  const [logo, setLogo] = useState("");
  const [editandoId, setEditandoId] = useState(null);
  const [cargandoCSV, setCargandoCSV] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [eliminandoId, setEliminandoId] = useState("");
  const [busqueda, setBusqueda] = useState("");

  const categoriasOriginales = [
    "Comidas Rápidas",
    "Pollo y Asaderos",
    "Pizzerías",
    "Comida Oriental",
    "Almuerzos y Ejecutivos",
    "Asados de Fin de Semana",
    "Desayunos y Postres",
    "Ensaladas de Frutas",
    "Heladerías",
    "Farmacias y Salud",
    "Moda y Calzado",
  ];

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "tiendas"), (snap) => {
      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      data.sort((a, b) => String(a.nombre || "").localeCompare(String(b.nombre || "")));
      setTiendas(data);
    });

    return () => unsub();
  }, []);

  const limpiarFormulario = () => {
    setNombre("");
    setCategoria("Comidas Rápidas");
    setLogo("");
    setEditandoId(null);
  };

  const cargarParaEditar = (tienda) => {
    setNombre(tienda.nombre || "");
    setCategoria(tienda.categoria || "Comidas Rápidas");
    setLogo(tienda.logo || "");
    setEditandoId(tienda.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const agregarOActualizarTienda = async (e) => {
    e.preventDefault();

    const nombreLimpio = nombre.trim();
    const logoLimpio = logo.trim();

    if (!nombreLimpio) {
      alert("Escribe el nombre de la tienda.");
      return;
    }

    if (!logoLimpio) {
      alert("Agrega el enlace del logo.");
      return;
    }

    try {
      setGuardando(true);

      const payload = {
        nombre: nombreLimpio,
        categoria,
        logo: logoLimpio,
        actualizadoEn: serverTimestamp(),
      };

      if (editandoId) {
        await updateDoc(doc(db, "tiendas", editandoId), payload);
      } else {
        await addDoc(collection(db, "tiendas"), {
          ...payload,
          menu: [],
          fechaCreacion: serverTimestamp(),
        });
      }

      limpiarFormulario();
    } catch (error) {
      console.error(error);
      alert("No se pudo guardar el aliado.");
    } finally {
      setGuardando(false);
    }
  };

  const eliminarTienda = async (id) => {
    const ok = window.confirm(
      "¿Seguro que quieres eliminar este aliado? También dejará de aparecer en la página pública."
    );

    if (!ok) return;

    try {
      setEliminandoId(id);
      await deleteDoc(doc(db, "tiendas", id));

      if (editandoId === id) {
        limpiarFormulario();
      }
    } catch (error) {
      console.error(error);
      alert("No se pudo eliminar el aliado.");
    } finally {
      setEliminandoId("");
    }
  };

  const manejarCSVLocal = (e, tiendaId) => {
    const archivo = e.target.files?.[0];
    if (!archivo) return;

    setCargandoCSV(tiendaId);

    Papa.parse(archivo, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        const nuevoMenu = results.data
          .map((item) => ({
            nombre: String(item.nombre || "").trim() || "Producto sin nombre",
            descripcion: String(item.descripcion || "").trim(),
            precio: String(item.precio || "0").trim(),
            categoria: String(item.categoria || "General").trim() || "General",
          }))
          .filter((item) => item.nombre);

        try {
          await updateDoc(doc(db, "tiendas", tiendaId), {
            menu: nuevoMenu,
            actualizadoEn: serverTimestamp(),
          });
          alert("Menú cargado correctamente.");
        } catch (error) {
          console.error(error);
          alert("Error al actualizar la base de datos.");
        } finally {
          setCargandoCSV(null);
          e.target.value = "";
        }
      },
      error: (error) => {
        console.error(error);
        alert("No se pudo leer el archivo CSV.");
        setCargandoCSV(null);
        e.target.value = "";
      },
    });
  };

  const tiendasFiltradas = useMemo(() => {
    const texto = busqueda.toLowerCase();

    return tiendas.filter((t) => {
      return (
        String(t.nombre || "").toLowerCase().includes(texto) ||
        String(t.categoria || "").toLowerCase().includes(texto)
      );
    });
  }, [tiendas, busqueda]);

  const resumen = useMemo(() => {
    const total = tiendas.length;
    const conMenu = tiendas.filter((t) => Array.isArray(t.menu) && t.menu.length > 0).length;
    const sinMenu = total - conMenu;
    const categorias = new Set(tiendas.map((t) => t.categoria).filter(Boolean)).size;

    return { total, conMenu, sinMenu, categorias };
  }, [tiendas]);

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
      <header className="mb-8">
        <p className="text-[11px] font-black uppercase tracking-[0.25em] text-[#D71920]">
          Gestión comercial
        </p>
        <h1 className="text-4xl md:text-5xl font-black text-slate-900 uppercase italic tracking-tight mt-1">
          Gestión de <span className="text-[#D71920]">Aliados</span>
        </h1>
        <p className="text-slate-500 font-bold text-sm mt-2 max-w-2xl">
          Administra los negocios aliados, sus categorías, logos y menús para la
          vitrina pública de tu plataforma.
        </p>
      </header>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
        <div className="bg-white rounded-3xl border border-slate-200 p-4 shadow-sm">
          <p className="text-[11px] uppercase font-black text-slate-400">Total</p>
          <p className="text-2xl font-black text-slate-900">{resumen.total}</p>
        </div>
        <div className="bg-white rounded-3xl border border-slate-200 p-4 shadow-sm">
          <p className="text-[11px] uppercase font-black text-slate-400">Con menú</p>
          <p className="text-2xl font-black text-emerald-600">{resumen.conMenu}</p>
        </div>
        <div className="bg-white rounded-3xl border border-slate-200 p-4 shadow-sm">
          <p className="text-[11px] uppercase font-black text-slate-400">Sin menú</p>
          <p className="text-2xl font-black text-amber-600">{resumen.sinMenu}</p>
        </div>
        <div className="bg-white rounded-3xl border border-slate-200 p-4 shadow-sm">
          <p className="text-[11px] uppercase font-black text-slate-400">Categorías</p>
          <p className="text-2xl font-black text-blue-600">{resumen.categorias}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-8">
        <div className="bg-white p-6 md:p-8 rounded-[32px] shadow-[0_20px_50px_rgba(0,0,0,0.05)] border border-slate-100 h-fit sticky top-6">
          <div className="flex items-center justify-between gap-3 mb-6">
            <div>
              <h2 className="font-black uppercase italic text-slate-800 text-sm">
                {editandoId ? "Editar aliado" : "Registrar aliado"}
              </h2>
              <p className="text-[11px] text-slate-400 font-bold mt-1">
                Crea o actualiza aliados que se mostrarán en la app pública.
              </p>
            </div>

            {editandoId && (
              <span className="bg-amber-100 text-amber-700 text-[10px] font-black uppercase px-3 py-1 rounded-full">
                Editando
              </span>
            )}
          </div>

          <form onSubmit={agregarOActualizarTienda} className="space-y-4">
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-400 mb-2">
                Nombre del aliado
              </label>
              <input
                className="w-full bg-slate-50 p-4 rounded-2xl outline-none font-bold text-sm border-2 border-transparent focus:border-[#FFD200]"
                placeholder="Ej: Betos Burger"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-[10px] font-black uppercase text-slate-400 mb-2">
                Categoría
              </label>
              <select
                className="w-full bg-slate-50 p-4 rounded-2xl outline-none font-bold text-sm border-2 border-transparent focus:border-[#FFD200]"
                value={categoria}
                onChange={(e) => setCategoria(e.target.value)}
              >
                {categoriasOriginales.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-black uppercase text-slate-400 mb-2">
                Enlace del logo
              </label>
              <input
                className="w-full bg-slate-50 p-4 rounded-2xl outline-none font-bold text-sm border-2 border-transparent focus:border-[#FFD200]"
                placeholder="https://..."
                value={logo}
                onChange={(e) => setLogo(e.target.value)}
                required
              />
            </div>

            {logo && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-[10px] uppercase font-black text-slate-400 mb-3">
                  Vista previa
                </p>
                <div className="flex items-center gap-4">
                  <img
                    src={logo}
                    alt={nombre || "Logo"}
                    className="w-16 h-16 rounded-full object-cover border-4 border-orange-50 bg-white"
                  />
                  <div>
                    <p className="font-black text-slate-900 uppercase italic text-sm">
                      {nombre || "Nombre del aliado"}
                    </p>
                    <p className="text-[11px] font-black text-[#D71920] uppercase mt-1">
                      {categoria}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <button
              disabled={guardando}
              className={`w-full font-black p-4 rounded-2xl shadow-xl transition-all uppercase italic text-xs tracking-widest ${
                guardando
                  ? "bg-slate-300 text-slate-500 cursor-not-allowed"
                  : "bg-gray-950 text-[#FFD200] hover:bg-[#D71920] hover:text-white"
              }`}
            >
              {guardando
                ? "Guardando..."
                : editandoId
                ? "Actualizar aliado ➔"
                : "Registrar aliado ➔"}
            </button>

            {editandoId && (
              <button
                type="button"
                onClick={limpiarFormulario}
                className="w-full text-[10px] font-black text-slate-400 uppercase"
              >
                Cancelar edición
              </button>
            )}
          </form>
        </div>

        <div>
          <div className="mb-5">
            <input
              type="text"
              placeholder="Buscar por nombre o categoría..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-2xl px-4 py-3 text-sm font-semibold outline-none focus:border-[#D71920]"
            />
          </div>

          {tiendasFiltradas.length === 0 ? (
            <div className="bg-white p-10 rounded-[32px] shadow-sm border border-slate-100 text-center">
              <p className="font-black text-slate-500 uppercase text-sm">
                No hay aliados para mostrar.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {tiendasFiltradas.map((t) => {
                const cantidadProductos = Array.isArray(t.menu) ? t.menu.length : 0;

                return (
                  <div
                    key={t.id}
                    className="bg-white p-6 md:p-7 rounded-[32px] shadow-[0_15px_30px_rgba(0,0,0,0.03)] border border-slate-100"
                  >
                    <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-5">
                      <div className="flex items-center gap-5 min-w-0">
                        <img
                          src={t.logo}
                          alt={t.nombre || "Tienda"}
                          className="w-16 h-16 md:w-20 md:h-20 rounded-full object-cover border-4 border-orange-50 bg-white"
                        />

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-2">
                            <h3 className="font-black text-slate-900 uppercase italic text-lg leading-tight">
                              {t.nombre}
                            </h3>
                            <span className="text-[10px] text-[#D71920] font-black uppercase bg-red-50 px-3 py-1 rounded-full">
                              {t.categoria}
                            </span>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            <span className="text-[10px] font-black uppercase bg-slate-100 text-slate-600 px-3 py-1 rounded-full">
                              {cantidadProductos} producto{cantidadProductos !== 1 ? "s" : ""}
                            </span>
                            <span className="text-[10px] font-black uppercase bg-amber-50 text-amber-700 px-3 py-1 rounded-full">
                              {cantidadProductos > 0 ? "Con menú" : "Sin menú"}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full xl:w-auto">
                        <label className="text-center cursor-pointer bg-green-50 text-green-600 font-black px-5 py-4 rounded-2xl text-[10px] uppercase italic border border-green-100 hover:bg-green-600 hover:text-white transition-all">
                          {cargandoCSV === t.id ? "Cargando..." : "📥 Subir CSV"}
                          <input
                            type="file"
                            accept=".csv"
                            className="hidden"
                            onChange={(e) => manejarCSVLocal(e, t.id)}
                          />
                        </label>

                        <button
                          onClick={() => cargarParaEditar(t)}
                          className="bg-slate-900 text-[#FFD200] font-black px-5 py-4 rounded-2xl text-[10px] uppercase italic hover:bg-[#D71920] hover:text-white transition-all"
                        >
                          ✏️ Editar
                        </button>

                        <button
                          onClick={() => eliminarTienda(t.id)}
                          disabled={eliminandoId === t.id}
                          className={`font-black px-5 py-4 rounded-2xl text-[10px] uppercase italic transition-all ${
                            eliminandoId === t.id
                              ? "bg-slate-200 text-slate-400"
                              : "bg-red-50 text-red-500 hover:bg-red-500 hover:text-white"
                          }`}
                        >
                          {eliminandoId === t.id ? "Eliminando..." : "🗑️ Eliminar"}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}