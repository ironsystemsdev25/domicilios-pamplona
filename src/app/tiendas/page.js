"use client";
import { useState, useEffect, useMemo } from "react";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, doc, getDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";

export default function ListaTiendas() {
  const router = useRouter();

  const [tiendas, setTiendas] = useState([]);
  const [categoriaActiva, setCategoriaActiva] = useState("Todas");
  const [cargando, setCargando] = useState(true);
  const [flyerUrl, setFlyerUrl] = useState("");
  const [busqueda, setBusqueda] = useState("");

  const [modalMandado, setModalMandado] = useState(false);
  const [descripcionMandado, setDescripcionMandado] = useState("");
  const [nombreCliente, setNombreCliente] = useState("");
  const [direccionCliente, setDireccionCliente] = useState("");
  const [barrioCliente, setBarrioCliente] = useState("");
  const [telefonoCliente, setTelefonoCliente] = useState("");

  const categorias = [
    "Todas",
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
      setTiendas(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setCargando(false);
    });

    const obtenerFlyer = async () => {
      try {
        const configRef = doc(db, "config", "promocion");
        const configSnap = await getDoc(configRef);
        if (configSnap.exists()) {
          setFlyerUrl(configSnap.data().imagenUrl || "");
        }
      } catch (error) {
        console.error("Error cargando flyer:", error);
      }
    };

    obtenerFlyer();

    return () => unsub();
  }, []);

  const tiendasFiltradas = useMemo(() => {
    return tiendas.filter((t) => {
      const nombre = String(t.nombre || "").toLowerCase();
      const categoria = String(t.categoria || "");
      const coincideCategoria =
        categoriaActiva === "Todas" || categoria === categoriaActiva;
      const coincideBusqueda = nombre.includes(busqueda.toLowerCase());
      return coincideCategoria && coincideBusqueda;
    });
  }, [tiendas, categoriaActiva, busqueda]);

  const horaActual = new Date().getHours();
  const saludoHorario =
    horaActual < 12
      ? "Buenos días ☀️"
      : horaActual < 18
      ? "Buenas tardes 🌤️"
      : "Buenas noches 🌙";

  const limpiarFormularioMandado = () => {
    setDescripcionMandado("");
    setNombreCliente("");
    setDireccionCliente("");
    setBarrioCliente("");
    setTelefonoCliente("");
  };

  const pedirMandadoExterno = (e) => {
    e.preventDefault();

    if (
      !descripcionMandado ||
      !nombreCliente ||
      !direccionCliente ||
      !barrioCliente ||
      !telefonoCliente
    ) {
      alert("Por favor llena todos los datos para hacer tu mandado.");
      return;
    }

    let mensaje = `NUEVO MANDADO PERSONALIZADO\n`;
    mensaje += `CLIENTE: ${nombreCliente}\n`;
    mensaje += `CELULAR: ${telefonoCliente}\n`;
    mensaje += `-----------------------------------\n`;
    mensaje += `LO QUE NECESITA:\n`;
    mensaje += `${descripcionMandado}\n`;
    mensaje += `-----------------------------------\n`;
    mensaje += `DIRECCION: ${direccionCliente} (${barrioCliente})\n`;
    mensaje += `-----------------------------------\n`;
    mensaje += `Pendiente por confirmar valor del recorrido por la secretaria.`;

    const numeroWhatsApp = "573203628290";
    const url = `https://wa.me/${numeroWhatsApp}?text=${encodeURIComponent(
      mensaje
    )}`;

    window.open(url, "_blank");
    setModalMandado(false);
    limpiarFormularioMandado();
  };

  if (cargando) {
    return (
      <div className="min-h-screen flex items-center justify-center font-black text-[#D71920] italic text-2xl">
        Cargando aliados...
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-gray-950 text-white pt-12 pb-16 px-6 md:px-12 rounded-b-[40px] shadow-2xl relative overflow-hidden">
        <div className="absolute top-[-50%] left-[-10%] w-[50%] h-[200%] bg-[#D71920] blur-[120px] opacity-30"></div>

        <div className="max-w-7xl mx-auto relative z-10 grid grid-cols-1 md:grid-cols-[1.1fr_0.9fr] gap-10 items-center">
          <div className="w-full">
            <p className="text-[#FFD200] font-black uppercase tracking-widest text-xs md:text-sm mb-2">
              {saludoHorario}
            </p>

            <h1 className="text-4xl md:text-6xl font-black uppercase italic leading-none mb-4 tracking-tighter">
              ¿Qué te <span className="text-[#D71920]">provoca</span> hoy?
            </h1>

            <p className="text-gray-400 text-sm md:text-base mb-8 font-medium max-w-xl">
              Pide en tus restaurantes favoritos, encuentra aliados por categoría
              y arma una orden multi-tienda en minutos.
            </p>

            <div className="flex bg-white rounded-full p-2 shadow-lg max-w-xl border-2 border-transparent focus-within:border-[#FFD200] transition-colors">
              <input
                type="text"
                placeholder="Ej. Hamburguesas, Betos, Farmacia..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                className="flex-1 bg-transparent text-gray-900 px-4 font-bold outline-none placeholder-gray-400 text-sm"
              />
              <div className="bg-[#D71920] w-12 h-12 rounded-full flex items-center justify-center text-white font-bold shadow-md">
                🔍
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 mt-5">
              <span className="bg-white/10 border border-white/10 px-4 py-2 rounded-full text-[11px] font-black uppercase tracking-wide">
                {tiendas.length} aliados activos
              </span>
              <span className="bg-[#FFD200] text-black px-4 py-2 rounded-full text-[11px] font-black uppercase tracking-wide">
                {tiendasFiltradas.length} resultados
              </span>
            </div>
          </div>

          {flyerUrl ? (
            <div className="w-full flex justify-center md:justify-end">
              <div className="relative group w-full max-w-[300px] aspect-[4/5] rounded-[30px] overflow-hidden border-4 border-[#FFD200] shadow-[0_0_30px_rgba(255,210,0,0.4)] transform transition-transform hover:rotate-2 hover:scale-105">
                <img
                  src={flyerUrl}
                  alt="Promoción del Día"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent flex items-end p-5">
                  <div>
                    <span className="bg-[#D71920] text-white text-[10px] font-black uppercase px-3 py-1 rounded-full mb-2 inline-block shadow-lg animate-pulse">
                      Promoción del Día 🔥
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="hidden md:flex justify-end">
              <div className="w-full max-w-[300px] aspect-[4/5] rounded-[30px] border border-white/10 bg-white/5 backdrop-blur-md flex items-center justify-center p-8 text-center">
                <p className="text-sm font-bold text-gray-300">
                  Aquí aparecerán tus promociones del día.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4 md:p-6 mt-8">
        <div className="bg-[#FFD200] text-gray-950 p-5 rounded-[25px] mb-8 shadow-md border-l-8 border-[#D71920] flex items-center gap-4">
          <span className="text-3xl hidden sm:block">🛵</span>
          <div>
            <h3 className="font-black uppercase italic text-sm md:text-base leading-tight">
              ¡Pide de varios lugares al mismo tiempo!
            </h3>
            <p className="text-[11px] md:text-xs font-bold text-gray-800 mt-1 leading-tight">
              Puedes armar una sola orden con productos de diferentes tiendas.
              El sistema calculará el domicilio según los recorridos necesarios.
            </p>
          </div>
        </div>

        <div className="flex overflow-x-auto gap-3 pb-4 mb-6 scrollbar-hide">
          {categorias.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoriaActiva(cat)}
              className={`whitespace-nowrap px-6 py-3 rounded-full font-black text-xs uppercase italic transition-all ${
                categoriaActiva === cat
                  ? "bg-[#D71920] text-white shadow-lg"
                  : "bg-white text-gray-500 border border-gray-200 hover:bg-gray-100"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {(busqueda || categoriaActiva !== "Todas") && (
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <span className="text-[11px] font-black uppercase text-slate-400">
              Filtro activo:
            </span>

            {categoriaActiva !== "Todas" && (
              <span className="bg-white border border-slate-200 px-3 py-2 rounded-full text-[11px] font-black text-slate-700">
                {categoriaActiva}
              </span>
            )}

            {busqueda && (
              <span className="bg-white border border-slate-200 px-3 py-2 rounded-full text-[11px] font-black text-slate-700">
                “{busqueda}”
              </span>
            )}
          </div>
        )}

        {busqueda && tiendasFiltradas.length === 0 && (
          <div className="text-center py-20">
            <p className="text-6xl mb-4">🕵️‍♂️</p>
            <h3 className="text-xl font-black uppercase italic text-gray-800">
              Ups, no encontramos "{busqueda}"
            </h3>
            <p className="text-gray-500 font-bold mt-2 text-sm">
              Prueba buscar otra cosa o pídenos un mandado personalizado aquí abajo.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6 mb-12">
          {tiendasFiltradas.length > 0 &&
            tiendasFiltradas.map((t) => (
              <div
                key={t.id}
                onClick={() => router.push(`/tiendas/${t.id}`)}
                className="bg-white rounded-[30px] p-5 shadow-sm hover:shadow-xl cursor-pointer transition-all border border-gray-100 flex flex-col group hover:-translate-y-1"
              >
                <div className="flex items-center justify-between gap-3 mb-4">
                  <span className="bg-gray-100 text-gray-500 text-[9px] font-black uppercase px-3 py-1 rounded-full">
                    {t.categoria || "Aliado"}
                  </span>
                  <span className="text-[10px] font-black text-[#D71920] uppercase">
                    Ver menú
                  </span>
                </div>

                <div className="flex flex-col items-center text-center flex-1">
                  <img
                    src={t.logo}
                    alt={t.nombre || "Tienda"}
                    className="w-24 h-24 rounded-full object-cover border-4 border-[#FFD200] shadow-md group-hover:scale-105 transition-transform"
                  />
                  <h3 className="font-black uppercase italic text-gray-900 mt-4 text-lg leading-tight">
                    {t.nombre}
                  </h3>
                </div>

                <div className="mt-5 w-full bg-gray-950 text-[#FFD200] py-3 rounded-2xl text-xs font-black uppercase italic group-hover:bg-[#D71920] group-hover:text-white transition-colors text-center">
                  Seleccionar menú ➔
                </div>
              </div>
            ))}
        </div>

        <div className="bg-gradient-to-r from-gray-950 to-gray-800 rounded-[40px] p-8 md:p-12 text-white shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6 border-4 border-[#FFD200]">
          <div>
            <span className="bg-[#D71920] text-white text-[10px] font-black uppercase px-3 py-1 rounded-full mb-4 inline-block tracking-widest">
              Servicio Especial
            </span>
            <h2 className="text-3xl md:text-4xl font-black uppercase italic leading-tight">
              ¿No encuentras lo
              <br />
              que buscas?
            </h2>
            <p className="text-gray-300 mt-3 text-sm font-medium max-w-xl">
              Desde compras en el D1, reclamar unas llaves, hasta comprar una joya.
              Si no está en el catálogo, nosotros te hacemos el mandado.
            </p>
          </div>

          <button
            onClick={() => setModalMandado(true)}
            className="bg-[#FFD200] text-black px-8 py-5 rounded-[25px] font-black uppercase italic hover:scale-105 transition-transform shadow-[0_10px_30px_rgba(255,210,0,0.3)] w-full md:w-auto flex-shrink-0 text-lg"
          >
            PEDIR UN MANDADO 🛵
          </button>
        </div>
      </div>

      {modalMandado && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[999] flex justify-center items-center p-4">
          <div className="bg-white w-full max-w-lg rounded-[35px] p-6 sm:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setModalMandado(false)}
              className="absolute top-4 right-4 bg-gray-100 text-red-500 w-10 h-10 rounded-full font-black text-xl hover:bg-red-100 flex items-center justify-center"
            >
              ✕
            </button>

            <h2 className="text-2xl font-black uppercase italic mb-1 mt-2">
              Pide tu <span className="text-[#FFD200]">Mandado</span>
            </h2>
            <p className="text-[10px] font-black uppercase text-gray-400 mb-6">
              Cuéntanos qué necesitas y a dónde lo llevamos
            </p>

            <form onSubmit={pedirMandadoExterno} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-gray-500 ml-2">
                  ¿Qué necesitas que hagamos o compremos?
                </label>
                <textarea
                  placeholder="Ej: Necesito que vayan al D1..."
                  required
                  rows="3"
                  value={descripcionMandado}
                  onChange={(e) => setDescripcionMandado(e.target.value)}
                  className="w-full p-4 bg-gray-50 border-2 border-transparent focus:border-[#FFD200] outline-none rounded-2xl font-bold text-sm resize-none"
                />
              </div>

              <input
                type="text"
                placeholder="Tu Nombre Completo"
                required
                value={nombreCliente}
                onChange={(e) => setNombreCliente(e.target.value)}
                className="w-full p-4 bg-gray-50 border-2 border-transparent focus:border-[#FFD200] outline-none rounded-2xl font-bold text-sm"
              />

              <div className="grid grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Barrio"
                  required
                  value={barrioCliente}
                  onChange={(e) => setBarrioCliente(e.target.value)}
                  className="w-full p-4 bg-gray-50 border-2 border-transparent focus:border-[#FFD200] outline-none rounded-2xl font-bold text-sm"
                />
                <input
                  type="text"
                  placeholder="Dirección Exacta"
                  required
                  value={direccionCliente}
                  onChange={(e) => setDireccionCliente(e.target.value)}
                  className="w-full p-4 bg-gray-50 border-2 border-transparent focus:border-[#FFD200] outline-none rounded-2xl font-bold text-sm"
                />
              </div>

              <input
                type="tel"
                placeholder="Tu número de celular"
                required
                value={telefonoCliente}
                onChange={(e) => setTelefonoCliente(e.target.value)}
                className="w-full p-4 bg-gray-50 border-2 border-transparent focus:border-[#FFD200] outline-none rounded-2xl font-bold text-sm"
              />

              <button
                type="submit"
                className="w-full bg-[#25D366] text-white py-4 rounded-[20px] font-black uppercase italic text-sm hover:scale-105 transition-all mt-4 shadow-lg"
              >
                ENVIAR MANDADO POR WHATSAPP
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}