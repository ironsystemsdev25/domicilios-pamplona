"use client";
import { useState, useEffect, useMemo } from "react";
import { db } from "@/lib/firebase";
import { doc, onSnapshot, collection, addDoc, serverTimestamp } from "firebase/firestore";
import { useParams, useRouter } from "next/navigation";

const COSTO_DOMICILIO_POR_TIENDA = 5000;

export default function DetalleTienda() {
  const { id } = useParams();
  const router = useRouter();

  const [tienda, setTienda] = useState(null);
  const [carrito, setCarrito] = useState([]);
  const [cargando, setCargando] = useState(true);

  const [modalAbierto, setModalAbierto] = useState(false);
  const [nombreCliente, setNombreCliente] = useState("");
  const [direccionCliente, setDireccionCliente] = useState("");
  const [barrioCliente, setBarrioCliente] = useState("");
  const [telefonoCliente, setTelefonoCliente] = useState("");
  const [metodoPago, setMetodoPago] = useState("");

  const [procesando, setProcesando] = useState(false);
  const [ordenExitosa, setOrdenExitosa] = useState(null);
  const [copiado, setCopiado] = useState("");

  useEffect(() => {
    const carritoGuardado = localStorage.getItem("carritoCorrecaminos");
    if (carritoGuardado) {
      try {
        setCarrito(JSON.parse(carritoGuardado));
      } catch {
        setCarrito([]);
      }
    }

    const unsub = onSnapshot(doc(db, "tiendas", id), (docSnap) => {
      if (docSnap.exists()) {
        setTienda({ id: docSnap.id, ...docSnap.data() });
      }
      setCargando(false);
    });

    return () => unsub();
  }, [id]);

  useEffect(() => {
    if (carrito.length === 0 && modalAbierto && !ordenExitosa) {
      setModalAbierto(false);
    }
  }, [carrito.length, modalAbierto, ordenExitosa]);

  const menuAgrupado = useMemo(() => {
    if (!tienda?.menu) return {};
    return tienda.menu.reduce((acc, item) => {
      const cat = item.categoria || "General";
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(item);
      return acc;
    }, {});
  }, [tienda]);

  const limpiarNumero = (valor) => {
    const numero = Number(String(valor || "").replace(/[^\d]/g, "").trim());
    return Number.isNaN(numero) ? 0 : numero;
  };

  const formatearPrecio = (valor) => {
    const numero = limpiarNumero(valor);
    return numero.toLocaleString("es-CO", {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0,
    });
  };

  const subtotalCarrito = useMemo(() => {
    return carrito.reduce((total, item) => total + limpiarNumero(item.precio), 0);
  }, [carrito]);

  const cantidadTiendasUnicas = useMemo(() => {
    return new Set(
      carrito.map((item) => item.tiendaNombre || item.tienda || "General")
    ).size;
  }, [carrito]);

  const costoDomicilio = cantidadTiendasUnicas * COSTO_DOMICILIO_POR_TIENDA;
  const totalAPagar = subtotalCarrito + costoDomicilio;

  const guardarCarrito = (nuevoCarrito) => {
    setCarrito(nuevoCarrito);
    localStorage.setItem("carritoCorrecaminos", JSON.stringify(nuevoCarrito));
  };

  const agregarAlCarrito = (prod) => {
    if (!tienda) return;

    const nuevoProducto = {
      ...prod,
      precio: limpiarNumero(prod.precio),
      tiendaId: id,
      tienda: tienda.nombre,
      tiendaNombre: tienda.nombre,
      tiendaLogo: tienda.logo || "",
    };

    guardarCarrito([...carrito, nuevoProducto]);
  };

  const deshacerUltimo = () => {
    const nuevoCarrito = carrito.slice(0, -1);
    guardarCarrito(nuevoCarrito);
  };

  const eliminarProducto = (indexAEliminar) => {
    const nuevoCarrito = carrito.filter((_, idx) => idx !== indexAEliminar);
    guardarCarrito(nuevoCarrito);
  };

  const obtenerCarritoAgrupadoPorTienda = () => {
    const agrupado = {};

    carrito.forEach((item) => {
      const nombreTienda = item.tiendaNombre || item.tienda || "General";
      const keyProducto = `${item.nombre}__${limpiarNumero(item.precio)}`;

      if (!agrupado[nombreTienda]) agrupado[nombreTienda] = {};

      if (agrupado[nombreTienda][keyProducto]) {
        agrupado[nombreTienda][keyProducto].cantidad += 1;
      } else {
        agrupado[nombreTienda][keyProducto] = {
          ...item,
          precio: limpiarNumero(item.precio),
          cantidad: 1,
        };
      }
    });

    return agrupado;
  };

  const construirItemsGuardar = () => {
    const agrupado = {};

    carrito.forEach((item) => {
      const tiendaNombre = item.tiendaNombre || item.tienda || "General";
      const tiendaId = item.tiendaId || "";
      const tiendaLogo = item.tiendaLogo || "";
      const precio = limpiarNumero(item.precio);
      const key = `${tiendaNombre}__${item.nombre}__${precio}`;

      if (!agrupado[key]) {
        agrupado[key] = {
          nombre: item.nombre || "Producto",
          precio,
          cantidad: 1,
          tienda: tiendaNombre,
          tiendaNombre,
          tiendaId,
          tiendaLogo,
          descripcion: item.descripcion || "",
          categoria: item.categoria || "General",
        };
      } else {
        agrupado[key].cantidad += 1;
      }
    });

    return Object.values(agrupado);
  };

  const copiarAlPortapapeles = async (texto, tipo) => {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(tipo);
      setTimeout(() => setCopiado(""), 2000);
    } catch {
      alert("No se pudo copiar. Intenta de nuevo.");
    }
  };

  const resetearFormulario = () => {
    setNombreCliente("");
    setDireccionCliente("");
    setBarrioCliente("");
    setTelefonoCliente("");
    setMetodoPago("");
  };

  const procesarPedidoSilencioso = async (e) => {
    e.preventDefault();

    if (!nombreCliente || !direccionCliente || !barrioCliente || !telefonoCliente || !metodoPago) {
      alert("Por favor llena todos tus datos y selecciona un método de pago.");
      return;
    }

    if (carrito.length === 0) {
      alert("Tu carrito está vacío.");
      return;
    }

    setProcesando(true);

    const itemsGuardar = construirItemsGuardar();

    try {
      const pedidoPayload = {
        cliente: nombreCliente.trim(),
        direccion: direccionCliente.trim(),
        barrio: barrioCliente.trim(),
        telefono: telefonoCliente.trim(),
        items: itemsGuardar,
        subtotal: subtotalCarrito,
        costoDomicilio,
        costoEnvio: costoDomicilio,
        numeroTiendas: cantidadTiendasUnicas,
        total: totalAPagar,
        metodoPago,
        estado: "Por Confirmar",
        fecha: serverTimestamp(),
      };

      const pedidoRef = await addDoc(collection(db, "pedidos"), pedidoPayload);
      const idCorto = pedidoRef.id.slice(-5).toUpperCase();

      setOrdenExitosa({
        id: pedidoRef.id,
        idCorto,
        metodoPago,
        cliente: nombreCliente.trim(),
        totalFormateado: formatearPrecio(totalAPagar),
      });

      setCarrito([]);
      localStorage.removeItem("carritoCorrecaminos");
      resetearFormulario();
    } catch (error) {
      console.error("Error al enviar la orden:", error);
      alert("Hubo un error al procesar tu pedido. Por favor intenta de nuevo.");
    } finally {
      setProcesando(false);
    }
  };

  const dataAgrupadaModal = obtenerCarritoAgrupadoPorTienda();

  if (cargando) {
    return (
      <div className="min-h-screen flex items-center justify-center font-black text-[#D71920] italic text-2xl">
        CARGANDO MENÚ...
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 pb-40 relative">
      <div className="absolute top-4 left-4 z-20">
        <button
          onClick={() => router.push("/tiendas")}
          className="bg-white text-gray-900 px-4 py-2 rounded-full font-black text-xs uppercase shadow-lg border border-gray-200"
        >
          ← Ver más tiendas
        </button>
      </div>

      <div className="bg-gray-950 text-white p-10 md:p-14 rounded-b-[50px] flex flex-col items-center justify-center text-center shadow-2xl relative overflow-hidden pt-16">
        <div className="absolute top-[-50%] left-[-10%] w-[40%] h-[200%] bg-[#D71920] blur-[120px] opacity-20"></div>
        <img
          src={tienda?.logo}
          className="w-24 h-24 rounded-full object-cover border-4 border-[#FFD200] shadow-lg mb-4 relative z-10"
          alt={tienda?.nombre || "Tienda"}
        />
        <h1 className="text-4xl md:text-5xl font-black uppercase italic tracking-tighter relative z-10">
          {tienda?.nombre}
        </h1>
      </div>

      <div className="max-w-5xl mx-auto p-4 md:p-6 space-y-12 mt-8">
        {Object.keys(menuAgrupado).length > 0 ? (
          Object.keys(menuAgrupado).map((categoria) => (
            <div key={categoria}>
              <div className="bg-[#D71920] rounded-2xl p-4 mb-6 flex items-center justify-between shadow-lg shadow-red-600/20">
                <h2 className="text-xl md:text-2xl font-black uppercase italic text-white tracking-widest ml-2">
                  {categoria}
                </h2>
                <div className="h-2 w-12 bg-[#FFD200] rounded-full"></div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                {menuAgrupado[categoria].map((prod, idx) => (
                  <div
                    key={idx}
                    className="bg-white p-5 rounded-[30px] shadow-sm hover:shadow-xl flex justify-between items-center border border-gray-100 transition-all group"
                  >
                    <div className="pr-4 flex-1">
                      <h3 className="font-black uppercase italic text-sm text-gray-800">
                        {prod.nombre}
                      </h3>
                      <p className="text-[11px] text-gray-500 font-medium italic line-clamp-2 mt-1 leading-tight">
                        {prod.descripcion}
                      </p>
                      <p className="text-2xl font-black mt-3 text-gray-950 italic">
                        {formatearPrecio(prod.precio)}
                      </p>
                    </div>
                    <button
                      onClick={() => agregarAlCarrito(prod)}
                      className="bg-gray-100 text-gray-900 w-12 h-12 flex-shrink-0 rounded-2xl font-black text-2xl group-hover:bg-black group-hover:text-[#FFD200] group-active:scale-90 transition-all shadow-sm"
                    >
                      +
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))
        ) : (
          <p className="text-center text-gray-400 font-bold italic py-20">
            Esta tienda aún no tiene productos registrados.
          </p>
        )}

        {Object.keys(menuAgrupado).length > 0 && (
          <div className="mt-12 text-center pb-12 border-t border-gray-200 pt-10">
            <h3 className="text-lg font-black italic text-gray-500 uppercase mb-4">
              ¿Te antojaste de algo más?
            </h3>
            <button
              onClick={() => router.push("/tiendas")}
              className="bg-gray-950 text-white px-8 py-5 rounded-[30px] font-black uppercase italic hover:scale-105 transition-all shadow-xl flex items-center justify-center mx-auto gap-3 text-sm border-2 border-[#FFD200]"
            >
              <span className="text-[#FFD200] text-xl">➕</span> PEDIR EN OTRA TIENDA
            </button>
          </div>
        )}
      </div>

      {!modalAbierto && carrito.length > 0 && (
        <div className="fixed bottom-28 md:bottom-8 left-1/2 transform -translate-x-1/2 w-[95%] sm:w-[90%] max-w-md z-[90] animate-bounce-short">
          <div className="bg-gray-950 text-white rounded-[40px] p-2 pr-3 pl-6 flex justify-between items-center shadow-[0_25px_50px_-12px_rgba(0,0,0,0.8)] border-2 border-gray-800 backdrop-blur-md bg-opacity-95">
            <div className="flex items-center gap-3">
              <div className="bg-[#D71920] w-10 h-10 rounded-full flex items-center justify-center font-black shadow-inner">
                {carrito.length}
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] uppercase font-bold text-gray-400">
                  Total Orden
                </span>
                <span className="text-xl font-black italic">
                  {formatearPrecio(totalAPagar)}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={deshacerUltimo}
                className="bg-gray-800 text-gray-300 w-10 h-10 rounded-full font-black hover:bg-red-600 hover:text-white transition-all flex items-center justify-center text-xl"
              >
                -
              </button>
              <button
                onClick={() => {
                  setModalAbierto(true);
                  setOrdenExitosa(null);
                }}
                className="bg-[#25D366] px-5 py-3 rounded-[30px] font-black uppercase italic text-sm hover:scale-105 transition-all text-gray-950 shadow-[0_0_15px_rgba(37,211,102,0.4)]"
              >
                PAGAR ➔
              </button>
            </div>
          </div>
        </div>
      )}

      {modalAbierto && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[999] flex justify-center items-center p-4 sm:p-6">
          <div className="bg-white w-full max-w-lg rounded-[35px] p-6 sm:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto scrollbar-hide">
            <button
              onClick={() => {
                setModalAbierto(false);
                setOrdenExitosa(null);
              }}
              className="absolute top-4 right-4 bg-gray-100 text-red-500 w-10 h-10 rounded-full font-black text-xl hover:bg-red-100 transition-all flex items-center justify-center"
            >
              ✕
            </button>

            {ordenExitosa ? (
              <div className="text-center py-4">
                <span className="text-6xl mb-4 block">✅</span>
                <h2 className="text-2xl font-black uppercase italic text-slate-900 leading-tight">
                  ¡Orden <span className="text-[#D71920]">Recibida!</span>
                </h2>

                {ordenExitosa.metodoPago === "Efectivo" && (
                  <div className="mt-6 bg-slate-50 p-6 rounded-2xl border border-slate-100">
                    <p className="text-sm font-bold text-slate-600">
                      Nuestra secretaria está confirmando tu pedido en este instante.
                    </p>
                    <p className="text-sm font-bold text-slate-600 mt-2">
                      Pronto recibirás un WhatsApp de confirmación.
                    </p>
                  </div>
                )}

                {ordenExitosa.metodoPago === "Transferencia" && (
                  <div className="mt-4 bg-blue-50 p-4 sm:p-6 rounded-3xl border border-blue-100">
                    <p className="text-xs font-black text-blue-900 uppercase mb-4 tracking-widest">
                      Para confirmar tu pedido envíanos tu comprobante
                    </p>

                    <div className="space-y-3 text-left mb-6">
                      <div className="flex justify-between items-center bg-white p-3 rounded-xl border border-blue-100 shadow-sm">
                        <div className="flex flex-col">
                          <span className="text-[9px] font-black text-gray-400 uppercase">
                            Bancolombia
                          </span>
                          <span className="text-sm font-black text-gray-900">
                            123-456789-00
                          </span>
                        </div>
                        <button
                          onClick={() => copiarAlPortapapeles("12345678900", "bancolombia")}
                          className={`px-3 py-2 rounded-lg font-black text-[10px] transition-colors ${
                            copiado === "bancolombia"
                              ? "bg-green-500 text-white"
                              : "bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white"
                          }`}
                        >
                          {copiado === "bancolombia" ? "✓ COPIADO" : "COPIAR"}
                        </button>
                      </div>

                      <div className="flex justify-between items-center bg-white p-3 rounded-xl border border-blue-100 shadow-sm">
                        <div className="flex flex-col">
                          <span className="text-[9px] font-black text-gray-400 uppercase">
                            Nequi
                          </span>
                          <span className="text-sm font-black text-gray-900">
                            3144172061
                          </span>
                        </div>
                        <button
                          onClick={() => copiarAlPortapapeles("3144172061", "nequi")}
                          className={`px-3 py-2 rounded-lg font-black text-[10px] transition-colors ${
                            copiado === "nequi"
                              ? "bg-green-500 text-white"
                              : "bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white"
                          }`}
                        >
                          {copiado === "nequi" ? "✓ COPIADO" : "COPIAR"}
                        </button>
                      </div>

                      <div className="flex justify-between items-center bg-white p-3 rounded-xl border border-blue-100 shadow-sm">
                        <div className="flex flex-col">
                          <span className="text-[9px] font-black text-gray-400 uppercase">
                            Daviplata
                          </span>
                          <span className="text-sm font-black text-gray-900">
                            3144172061
                          </span>
                        </div>
                        <button
                          onClick={() => copiarAlPortapapeles("3144172061", "daviplata")}
                          className={`px-3 py-2 rounded-lg font-black text-[10px] transition-colors ${
                            copiado === "daviplata"
                              ? "bg-green-500 text-white"
                              : "bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white"
                          }`}
                        >
                          {copiado === "daviplata" ? "✓ COPIADO" : "COPIAR"}
                        </button>
                      </div>

                      <div className="flex justify-between items-center bg-white p-3 rounded-xl border border-blue-100 shadow-sm">
                        <div className="flex flex-col">
                          <span className="text-[9px] font-black text-gray-400 uppercase">
                            Llave Breq
                          </span>
                          <span className="text-sm font-black text-gray-900">
                            @cuadrado322
                          </span>
                        </div>
                        <button
                          onClick={() => copiarAlPortapapeles("@cuadrado322", "breq")}
                          className={`px-3 py-2 rounded-lg font-black text-[10px] transition-colors ${
                            copiado === "breq"
                              ? "bg-green-500 text-white"
                              : "bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white"
                          }`}
                        >
                          {copiado === "breq" ? "✓ COPIADO" : "COPIAR"}
                        </button>
                      </div>
                    </div>

                    <a
                      href={`https://wa.me/573144172061?text=${encodeURIComponent(
                        `Hola, soy ${ordenExitosa.cliente} con la orden #${ordenExitosa.idCorto} por el valor de ${ordenExitosa.totalFormateado}, envío el comprobante:`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block w-full bg-[#25D366] text-white font-black py-4 rounded-xl shadow-lg hover:scale-105 transition-transform uppercase italic text-[11px] tracking-widest"
                    >
                      📲 ENVIAR COMPROBANTE AL WA
                    </a>
                  </div>
                )}

                <button
                  onClick={() => {
                    setModalAbierto(false);
                    setOrdenExitosa(null);
                  }}
                  className="mt-4 text-[10px] font-black uppercase text-gray-400 underline hover:text-[#D71920]"
                >
                  Cerrar esta ventana
                </button>
              </div>
            ) : (
              <>
                <h2 className="text-2xl sm:text-3xl font-black uppercase italic tracking-tighter mb-1 mt-2">
                  Resumen <span className="text-[#D71920]">Orden</span>
                </h2>
                <p className="text-[10px] font-black uppercase text-gray-400 mb-5">
                  Revisa tus productos (Multi-Tienda permitida)
                </p>

                <div className="space-y-4 mb-4 bg-gray-50 p-4 rounded-3xl border border-gray-100 max-h-40 overflow-y-auto">
                  {Object.keys(dataAgrupadaModal).map((nombreTiendaList) => (
                    <div key={nombreTiendaList}>
                      <p className="text-[10px] font-black uppercase text-[#D71920] border-b border-gray-200 pb-1 mb-2">
                        {nombreTiendaList}
                      </p>

                      {Object.values(dataAgrupadaModal[nombreTiendaList]).map((prod, idx) => (
                        <div key={idx} className="flex justify-between items-center mb-2 last:mb-0">
                          <div className="flex items-center gap-2 sm:gap-3 flex-1">
                            <span className="bg-[#FFD200] text-black font-black text-xs px-2 py-1 rounded-lg min-w-[30px] text-center">
                              {prod.cantidad}x
                            </span>
                            <span className="font-bold text-xs sm:text-sm uppercase italic line-clamp-1">
                              {prod.nombre}
                            </span>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className="font-black text-sm whitespace-nowrap">
                              {formatearPrecio(prod.precio * prod.cantidad)}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                const index = carrito.findIndex(
                                  (c) =>
                                    c.nombre === prod.nombre &&
                                    (c.tiendaNombre || c.tienda) === nombreTiendaList
                                );
                                if (index !== -1) eliminarProducto(index);
                              }}
                              className="text-red-500 bg-red-50 hover:bg-red-500 hover:text-white w-7 h-7 rounded-full flex items-center justify-center transition-all flex-shrink-0 text-xs"
                            >
                              ✕
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>

                <div className="mb-5 bg-gray-950 text-white p-4 rounded-2xl shadow-inner space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-bold uppercase text-xs text-gray-400">
                      Subtotal Productos:
                    </span>
                    <span className="font-bold text-sm">
                      {formatearPrecio(subtotalCarrito)}
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="flex flex-col">
                      <span className="font-bold uppercase text-xs text-gray-400">
                        Domicilio:
                      </span>
                      <span className="text-[9px] text-[#FFD200] italic">
                        ({cantidadTiendasUnicas} tienda{cantidadTiendasUnicas > 1 ? "s" : ""} a
                        $5.000)
                      </span>
                    </div>
                    <span className="font-bold text-sm">
                      {formatearPrecio(costoDomicilio)}
                    </span>
                  </div>

                  <div className="border-t border-gray-700 my-2"></div>

                  <div className="flex justify-between items-center">
                    <span className="font-black uppercase text-sm text-[#FFD200]">
                      Total a Pagar:
                    </span>
                    <span className="text-xl sm:text-2xl font-black italic">
                      {formatearPrecio(totalAPagar)}
                    </span>
                  </div>
                </div>

                <form onSubmit={procesarPedidoSilencioso} className="space-y-3 sm:space-y-4">
                  <input
                    type="text"
                    placeholder="Tu Nombre Completo"
                    required
                    value={nombreCliente}
                    onChange={(e) => setNombreCliente(e.target.value)}
                    className="w-full p-3 sm:p-4 bg-gray-50 border-2 border-transparent focus:border-[#D71920] outline-none rounded-xl sm:rounded-2xl font-bold text-sm"
                  />

                  <div className="grid grid-cols-2 gap-3 sm:gap-4">
                    <input
                      type="text"
                      placeholder="Barrio (Ej: Centro)"
                      required
                      value={barrioCliente}
                      onChange={(e) => setBarrioCliente(e.target.value)}
                      className="w-full p-3 sm:p-4 bg-gray-50 border-2 border-transparent focus:border-[#D71920] outline-none rounded-xl sm:rounded-2xl font-bold text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Dirección Exacta"
                      required
                      value={direccionCliente}
                      onChange={(e) => setDireccionCliente(e.target.value)}
                      className="w-full p-3 sm:p-4 bg-gray-50 border-2 border-transparent focus:border-[#D71920] outline-none rounded-xl sm:rounded-2xl font-bold text-sm"
                    />
                  </div>

                  <input
                    type="tel"
                    placeholder="Tu número de celular"
                    required
                    value={telefonoCliente}
                    onChange={(e) => setTelefonoCliente(e.target.value)}
                    className="w-full p-3 sm:p-4 bg-gray-50 border-2 border-transparent focus:border-[#D71920] outline-none rounded-xl sm:rounded-2xl font-bold text-sm"
                  />

                  <div className="bg-gray-100 p-3 sm:p-4 rounded-xl sm:rounded-2xl space-y-3">
                    <p className="text-[10px] font-black uppercase text-gray-500">
                      ¿Cómo deseas pagar?
                    </p>
                    <select
                      required
                      value={metodoPago}
                      onChange={(e) => setMetodoPago(e.target.value)}
                      className="w-full p-3 bg-white rounded-lg sm:rounded-xl font-bold text-sm outline-none border border-gray-200 focus:border-[#D71920]"
                    >
                      <option value="">Selecciona una opción...</option>
                      <option value="Transferencia">
                        Transferencia / Nequi / Daviplata / Breq
                      </option>
                      <option value="Efectivo">Efectivo (Pago al repartidor)</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    disabled={procesando}
                    className={`w-full text-[#FFD200] py-4 sm:py-5 rounded-[20px] sm:rounded-[25px] font-black uppercase italic text-sm transition-all mt-2 shadow-lg ${
                      procesando ? "bg-gray-500 cursor-not-allowed" : "bg-gray-950 hover:scale-105"
                    }`}
                  >
                    {procesando ? "PROCESANDO ORDEN..." : "ENVIAR PEDIDO ➔"}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </main>
  );
}