"use client";
import { useEffect, useMemo, useState } from "react";
import { db } from "@/lib/firebase";
import {
  collection,
  addDoc,
  onSnapshot,
  deleteDoc,
  doc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";

export default function GestionMotorizados() {
  const [motorizados, setMotorizados] = useState([]);
  const [nombre, setNombre] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [vehiculo, setVehiculo] = useState("Moto");
  const [editando, setEditando] = useState(null);
  const [busqueda, setBusqueda] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [eliminandoId, setEliminandoId] = useState("");
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "motorizados"), (snap) => {
      setMotorizados(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setCargando(false);
    });

    return () => unsub();
  }, []);

  const normalizarTelefono = (valor) => {
    let numero = String(valor || "").replace(/\D/g, "");

    if (numero.startsWith("57") && numero.length > 10) {
      numero = numero.slice(2);
    }

    return numero;
  };

  const formatearTelefonoVisible = (valor) => {
    const numero = normalizarTelefono(valor);
    if (!numero) return "Sin número";

    if (numero.length === 10) {
      return `${numero.slice(0, 3)} ${numero.slice(3, 6)} ${numero.slice(6)}`;
    }

    return numero;
  };

  const limpiarFormulario = () => {
    setNombre("");
    setWhatsapp("");
    setVehiculo("Moto");
    setEditando(null);
  };

  const cargarParaEditar = (m) => {
    setNombre(m.nombre || "");
    setWhatsapp(m.whatsapp || m.telefono || "");
    setVehiculo(m.vehiculo || "Moto");
    setEditando(m.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const abrirWhatsApp = (numero) => {
    const limpio = normalizarTelefono(numero);

    if (!limpio || limpio.length < 10) {
      alert("Este motorizado no tiene un número válido.");
      return;
    }

    window.open(`https://wa.me/57${limpio}`, "_blank");
  };

  const manejarGuardado = async (e) => {
    e.preventDefault();

    const nombreLimpio = nombre.trim();
    const numeroLimpio = normalizarTelefono(whatsapp);
    const vehiculoLimpio = vehiculo.trim() || "Moto";

    if (!nombreLimpio) {
      alert("Escribe el nombre del motorizado.");
      return;
    }

    if (!numeroLimpio || numeroLimpio.length < 10) {
      alert("Escribe un número de WhatsApp válido.");
      return;
    }

    try {
      setGuardando(true);

      const payload = {
        nombre: nombreLimpio,
        whatsapp: numeroLimpio,
        telefono: numeroLimpio,
        vehiculo: vehiculoLimpio,
        activo: true,
        actualizadoEn: serverTimestamp(),
      };

      if (editando) {
        await updateDoc(doc(db, "motorizados", editando), payload);
      } else {
        await addDoc(collection(db, "motorizados"), {
          ...payload,
          creadoEn: serverTimestamp(),
        });
      }

      limpiarFormulario();
    } catch (error) {
      console.error(error);
      alert("No se pudo guardar el motorizado.");
    } finally {
      setGuardando(false);
    }
  };

  const eliminarMotorizado = async (id) => {
    const ok = window.confirm(
      "¿Seguro que quieres eliminar este motorizado? Esta acción no se puede deshacer."
    );

    if (!ok) return;

    try {
      setEliminandoId(id);
      await deleteDoc(doc(db, "motorizados", id));

      if (editando === id) {
        limpiarFormulario();
      }
    } catch (error) {
      console.error(error);
      alert("No se pudo eliminar el motorizado.");
    } finally {
      setEliminandoId("");
    }
  };

  const cambiarEstadoActivo = async (m) => {
    try {
      await updateDoc(doc(db, "motorizados", m.id), {
        activo: !m.activo,
        actualizadoEn: serverTimestamp(),
      });
    } catch (error) {
      console.error(error);
      alert("No se pudo actualizar el estado.");
    }
  };

  const motorizadosFiltrados = useMemo(() => {
    const texto = busqueda.toLowerCase();

    return motorizados.filter((m) => {
      return (
        String(m.nombre || "").toLowerCase().includes(texto) ||
        String(m.whatsapp || m.telefono || "").toLowerCase().includes(texto) ||
        String(m.vehiculo || "").toLowerCase().includes(texto)
      );
    });
  }, [motorizados, busqueda]);

  const resumen = useMemo(() => {
    const total = motorizados.length;
    const activos = motorizados.filter((m) => m.activo !== false).length;
    const inactivos = total - activos;
    const motos = motorizados.filter((m) =>
      String(m.vehiculo || "").toLowerCase().includes("moto")
    ).length;

    return { total, activos, inactivos, motos };
  }, [motorizados]);

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
      <header className="mb-8">
        <p className="text-[11px] font-black uppercase tracking-[0.25em] text-[#D71920]">
          Centro logístico
        </p>
        <h1 className="text-4xl md:text-5xl font-black text-slate-900 uppercase italic tracking-tight mt-1">
          Nuestros <span className="text-[#D71920]">Correcaminos</span>
        </h1>
        <p className="text-slate-500 font-bold text-sm mt-2 max-w-2xl">
          Gestiona el equipo de reparto, sus números de contacto y su disponibilidad
          operativa.
        </p>
      </header>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
        <div className="bg-white rounded-3xl border border-slate-200 p-4 shadow-sm">
          <p className="text-[11px] uppercase font-black text-slate-400">Total</p>
          <p className="text-2xl font-black text-slate-900">{resumen.total}</p>
        </div>
        <div className="bg-white rounded-3xl border border-slate-200 p-4 shadow-sm">
          <p className="text-[11px] uppercase font-black text-slate-400">Activos</p>
          <p className="text-2xl font-black text-emerald-600">{resumen.activos}</p>
        </div>
        <div className="bg-white rounded-3xl border border-slate-200 p-4 shadow-sm">
          <p className="text-[11px] uppercase font-black text-slate-400">Inactivos</p>
          <p className="text-2xl font-black text-amber-600">{resumen.inactivos}</p>
        </div>
        <div className="bg-white rounded-3xl border border-slate-200 p-4 shadow-sm">
          <p className="text-[11px] uppercase font-black text-slate-400">Motos</p>
          <p className="text-2xl font-black text-blue-600">{resumen.motos}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-8">
        <div className="bg-white p-6 md:p-8 rounded-[32px] shadow-[0_20px_50px_rgba(0,0,0,0.05)] border border-slate-100 h-fit sticky top-6">
          <div className="flex items-center justify-between gap-3 mb-6">
            <div>
              <h2 className="font-black uppercase italic text-slate-800 text-sm">
                {editando ? "Modificar datos" : "Registrar nuevo"}
              </h2>
              <p className="text-[11px] text-slate-400 font-bold mt-1">
                Guarda el número para WhatsApp y operación interna.
              </p>
            </div>

            {editando && (
              <span className="bg-amber-100 text-amber-700 text-[10px] font-black uppercase px-3 py-1 rounded-full">
                Editando
              </span>
            )}
          </div>

          <form onSubmit={manejarGuardado} className="space-y-4">
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-400 mb-2">
                Nombre completo
              </label>
              <input
                className="w-full bg-slate-50 p-4 rounded-2xl outline-none border border-transparent focus:border-[#FFD200] font-bold text-sm transition-all"
                placeholder="Ej: Juan David Torres"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-[10px] font-black uppercase text-slate-400 mb-2">
                WhatsApp / teléfono
              </label>
              <input
                className="w-full bg-slate-50 p-4 rounded-2xl outline-none border border-transparent focus:border-[#FFD200] font-bold text-sm transition-all"
                placeholder="Ej: 3201234567"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                required
              />
              <p className="text-[11px] text-slate-400 font-bold mt-2">
                Se guardará también como campo <span className="text-slate-700">telefono</span>.
              </p>
            </div>

            <div>
              <label className="block text-[10px] font-black uppercase text-slate-400 mb-2">
                Vehículo
              </label>
              <select
                value={vehiculo}
                onChange={(e) => setVehiculo(e.target.value)}
                className="w-full bg-slate-50 p-4 rounded-2xl outline-none border border-transparent focus:border-[#FFD200] font-bold text-sm transition-all"
              >
                <option value="Moto">Moto</option>
                <option value="Bicicleta">Bicicleta</option>
                <option value="Carro">Carro</option>
                <option value="Otro">Otro</option>
              </select>
            </div>

            {whatsapp && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-[10px] uppercase font-black text-slate-400 mb-1">
                  Vista previa
                </p>
                <p className="text-sm font-black text-slate-900">{nombre || "Sin nombre"}</p>
                <p className="text-[12px] text-slate-500">
                  {formatearTelefonoVisible(whatsapp)}
                </p>
                <p className="text-[12px] text-slate-500 mt-1">{vehiculo || "Moto"}</p>
              </div>
            )}

            <button
              disabled={guardando}
              className={`w-full font-black p-4 rounded-2xl shadow-xl transition-all uppercase italic text-xs tracking-widest ${
                guardando
                  ? "bg-slate-300 text-slate-500 cursor-not-allowed"
                  : "bg-gray-950 text-white hover:bg-[#D71920]"
              }`}
            >
              {guardando
                ? "Guardando..."
                : editando
                ? "Actualizar correcaminos"
                : "Guardar en base de datos ➔"}
            </button>

            {editando && (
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
              placeholder="Buscar por nombre, número o vehículo..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-2xl px-4 py-3 text-sm font-semibold outline-none focus:border-[#D71920]"
            />
          </div>

          {cargando ? (
            <div className="bg-white rounded-[32px] border border-slate-200 p-10 text-center shadow-sm">
              <p className="font-black text-slate-500 uppercase text-sm">
                Cargando correcaminos...
              </p>
            </div>
          ) : motorizadosFiltrados.length === 0 ? (
            <div className="bg-white rounded-[32px] border border-slate-200 p-10 text-center shadow-sm">
              <p className="font-black text-slate-500 uppercase text-sm">
                No hay motorizados para mostrar.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
              {motorizadosFiltrados.map((m) => {
                const numero = m.whatsapp || m.telefono || "";
                const activo = m.activo !== false;

                return (
                  <div
                    key={m.id}
                    className="bg-white p-6 rounded-[30px] shadow-[0_15px_30px_rgba(0,0,0,0.03)] border border-slate-100 hover:shadow-xl transition-all"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-4 min-w-0">
                        <div
                          className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl shadow-inner ${
                            activo ? "bg-orange-100" : "bg-slate-200"
                          }`}
                        >
                          🛵
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-black text-slate-900 uppercase italic text-sm tracking-tight">
                              {m.nombre}
                            </h3>
                            <span
                              className={`text-[10px] font-black px-2.5 py-1 rounded-full uppercase ${
                                activo
                                  ? "bg-emerald-100 text-emerald-700"
                                  : "bg-slate-100 text-slate-500"
                              }`}
                            >
                              {activo ? "Activo" : "Inactivo"}
                            </span>
                          </div>

                          <p className="text-[12px] text-slate-500 font-bold mt-1">
                            {formatearTelefonoVisible(numero)}
                          </p>

                          <p className="text-[11px] text-slate-400 font-black uppercase tracking-widest mt-1">
                            {m.vehiculo || "Moto"}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => cambiarEstadoActivo(m)}
                        className={`px-3 py-2 rounded-xl text-[10px] font-black uppercase ${
                          activo
                            ? "bg-slate-100 text-slate-600"
                            : "bg-emerald-100 text-emerald-700"
                        }`}
                      >
                        {activo ? "Desactivar" : "Activar"}
                      </button>
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-2">
                      <button
                        onClick={() => abrirWhatsApp(numero)}
                        className="rounded-2xl bg-[#25D366] text-white py-3 font-black text-[11px] uppercase"
                      >
                        WhatsApp
                      </button>

                      <button
                        onClick={() => cargarParaEditar(m)}
                        className="rounded-2xl bg-slate-900 text-[#FFD200] py-3 font-black text-[11px] uppercase"
                      >
                        Editar
                      </button>

                      <button
                        onClick={() => navigator.clipboard.writeText(normalizarTelefono(numero))}
                        className="rounded-2xl bg-slate-100 text-slate-700 py-3 font-black text-[11px] uppercase"
                      >
                        Copiar número
                      </button>

                      <button
                        onClick={() => eliminarMotorizado(m.id)}
                        disabled={eliminandoId === m.id}
                        className={`rounded-2xl py-3 font-black text-[11px] uppercase ${
                          eliminandoId === m.id
                            ? "bg-slate-200 text-slate-400"
                            : "bg-rose-600 text-white"
                        }`}
                      >
                        {eliminandoId === m.id ? "Eliminando..." : "Eliminar"}
                      </button>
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