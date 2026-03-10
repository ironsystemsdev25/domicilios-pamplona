"use client";
import { useState, useEffect, useMemo } from "react";
import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { useParams } from "next/navigation";

export default function TicketDigital() {
  const { id } = useParams();
  const [pedido, setPedido] = useState(null);
  const [cargando, setCargando] = useState(true);

  const logoCorrecaminos =
    "https://i.postimg.cc/Fzv01WbG/logocorrecaminos.png";

  useEffect(() => {
    const obtenerPedido = async () => {
      try {
        const docRef = doc(db, "pedidos", id);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          setPedido({ id: docSnap.id, ...docSnap.data() });
        } else {
          setPedido(null);
        }
      } catch (error) {
        console.error("Error cargando el ticket:", error);
      } finally {
        setCargando(false);
      }
    };

    if (id) obtenerPedido();
  }, [id]);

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

  const obtenerNombreTiendaItem = (item) => {
    return (
      item?.tiendaNombre ||
      item?.tienda ||
      item?.tienda_name ||
      item?.storeName ||
      "General"
    );
  };

  const obtenerTelefonoRepartidor = (pedidoActual) => {
    return (
      pedidoActual?.telefonoMotorizado ||
      pedidoActual?.repartidorTelefono ||
      pedidoActual?.telefonoRepartidor ||
      ""
    );
  };

  const itemsAgrupados = useMemo(() => {
    if (!pedido?.items?.length) return {};

    const agrupado = {};

    pedido.items.forEach((item) => {
      const nombreTienda = obtenerNombreTiendaItem(item);
      const keyProducto = `${item.nombre || "Producto"}__${limpiarNumero(item.precio)}`;

      if (!agrupado[nombreTienda]) agrupado[nombreTienda] = {};

      if (!agrupado[nombreTienda][keyProducto]) {
        agrupado[nombreTienda][keyProducto] = {
          nombre: item.nombre || "Producto",
          precio: limpiarNumero(item.precio),
          cantidad: Number(item.cantidad || 1),
          tienda: nombreTienda,
        };
      } else {
        agrupado[nombreTienda][keyProducto].cantidad += Number(item.cantidad || 1);
      }
    });

    const salida = {};
    Object.keys(agrupado).forEach((tienda) => {
      salida[tienda] = Object.values(agrupado[tienda]);
    });

    return salida;
  }, [pedido]);

  const subtotal = useMemo(() => {
    if (!pedido) return 0;

    if (typeof pedido.subtotal === "number" && !Number.isNaN(pedido.subtotal)) {
      return pedido.subtotal;
    }

    return (pedido.items || []).reduce((acc, item) => {
      const precio = limpiarNumero(item.precio);
      const cantidad = Number(item.cantidad || 1);
      return acc + precio * cantidad;
    }, 0);
  }, [pedido]);

  const numeroTiendas = useMemo(() => {
    if (!pedido) return 0;

    if (typeof pedido.numeroTiendas === "number" && pedido.numeroTiendas > 0) {
      return pedido.numeroTiendas;
    }

    return Object.keys(itemsAgrupados).length;
  }, [pedido, itemsAgrupados]);

  const costoDomicilio = useMemo(() => {
    if (!pedido) return 0;

    if (typeof pedido.costoDomicilio === "number" && !Number.isNaN(pedido.costoDomicilio)) {
      return pedido.costoDomicilio;
    }

    if (typeof pedido.costoEnvio === "number" && !Number.isNaN(pedido.costoEnvio)) {
      return pedido.costoEnvio;
    }

    return numeroTiendas * 5000;
  }, [pedido, numeroTiendas]);

  const total = useMemo(() => {
    if (!pedido) return 0;

    if (typeof pedido.total === "number" && pedido.total > 0) {
      return pedido.total;
    }

    return subtotal + costoDomicilio;
  }, [pedido, subtotal, costoDomicilio]);

  const progreso = {
    "Por Confirmar": { p: 33, color: "bg-amber-500", label: "Recibido" },
    "En Camino": { p: 66, color: "bg-blue-500", label: "En Ruta" },
    Entregado: { p: 100, color: "bg-[#25D366]", label: "Entregado" },
    Cancelado: { p: 0, color: "bg-red-600", label: "Cancelado" },
  };

  const estadoActual = progreso[pedido?.estado] || progreso["Por Confirmar"];
  const telefonoRepartidor = obtenerTelefonoRepartidor(pedido);

  if (cargando) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 border-4 border-[#D71920] border-t-transparent rounded-full animate-spin"></div>
        <p className="font-black italic text-xl text-white uppercase tracking-tighter">
          Buscando Recibo...
        </p>
      </div>
    );
  }

  if (!pedido) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6 text-center">
        <span className="text-6xl mb-4">⚠️</span>
        <h1 className="font-black italic text-2xl text-white uppercase">
          Recibo no encontrado
        </h1>
        <p className="text-slate-400 text-sm mt-2">
          El código de orden es incorrecto o fue eliminado.
        </p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#0f172a] p-4 md:p-10 flex items-center justify-center font-sans">
      <div className="w-full max-w-md relative">
        <div className="absolute -top-20 -left-20 w-64 h-64 bg-[#D71920] opacity-10 blur-[100px] rounded-full"></div>

        <div className="bg-white rounded-[40px] shadow-[0_30px_60px_rgba(0,0,0,0.5)] overflow-hidden relative z-10 border-b-[15px] border-dashed border-slate-200">
          <div className="bg-gray-950 p-8 pt-10 text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#D71920] opacity-10 rotate-45 translate-x-16 -translate-y-16"></div>

            <img
              src={logoCorrecaminos}
              className="w-24 h-24 rounded-full mx-auto mb-4 border-4 border-[#FFD200] shadow-xl object-cover bg-white"
              alt="Correcaminos"
            />

            <h1 className="text-3xl font-black italic tracking-tighter text-white leading-none">
              CORRE<span className="text-[#D71920]">CAMINOS</span>
            </h1>

            <p className="text-[#FFD200] text-[10px] font-black uppercase tracking-[0.3em] mt-2">
              Logística On-Demand
            </p>

            <div className="mt-6 inline-block bg-white/10 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/20">
              <p className="text-[10px] font-bold text-white uppercase tracking-widest">
                Orden <span className="text-[#FFD200]">#{id.slice(-6).toUpperCase()}</span>
              </p>
            </div>
          </div>

          <div className="p-8 pb-4">
            <div className="flex justify-between items-end mb-2">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                Estatus de entrega
              </h3>
              <span
                className={`text-[10px] font-black px-3 py-1 rounded-full uppercase ${estadoActual.color} text-white`}
              >
                {pedido.estado || "Por Confirmar"}
              </span>
            </div>

            <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden shadow-inner">
              <div
                className={`h-full ${estadoActual.color} transition-all duration-1000 ease-out`}
                style={{ width: `${estadoActual.p}%` }}
              ></div>
            </div>
          </div>

          {pedido.motorizado && (
            <div className="mx-8 mb-6 p-4 bg-slate-900 rounded-3xl border border-slate-800">
              <div className="flex items-center gap-4">
                <div className="text-2xl">🛵</div>
                <div>
                  <p className="text-[8px] font-black text-[#FFD200] uppercase tracking-widest">
                    Tu Repartidor
                  </p>
                  <p className="font-black text-white italic uppercase text-sm">
                    {pedido.motorizado}
                  </p>
                  {telefonoRepartidor && (
                    <p className="text-[11px] text-slate-300 mt-1">{telefonoRepartidor}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="mx-8 p-6 bg-slate-50 rounded-[30px] space-y-3 border border-slate-100">
            <div className="flex justify-between gap-3">
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">
                Entregar a:
              </span>
              <span className="text-[11px] font-black text-slate-800 uppercase italic text-right">
                {pedido.cliente || "Sin nombre"}
              </span>
            </div>

            <div className="flex justify-between gap-3">
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">
                Destino:
              </span>
              <span className="text-[10px] font-bold text-slate-600 text-right max-w-[170px] leading-tight">
                {pedido.direccion || "Sin dirección"} <br />
                <span className="text-[9px] text-[#D71920]">
                  ({pedido.barrio || "Sin barrio"})
                </span>
              </span>
            </div>

            <div className="flex justify-between gap-3">
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">
                Pago vía:
              </span>
              <span className="text-[10px] font-black text-slate-900 uppercase underline decoration-[#D71920] decoration-2 text-right">
                {pedido.metodoPago || "No definido"}
              </span>
            </div>

            {pedido.telefono && (
              <div className="flex justify-between gap-3">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">
                  Contacto:
                </span>
                <span className="text-[10px] font-bold text-slate-700 text-right">
                  {pedido.telefono}
                </span>
              </div>
            )}
          </div>

          <div className="p-8">
            <div className="flex items-center gap-2 mb-4">
              <div className="h-[2px] flex-grow bg-slate-100"></div>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                Tu Carrito
              </span>
              <div className="h-[2px] flex-grow bg-slate-100"></div>
            </div>

            <div className="space-y-6">
              {Object.keys(itemsAgrupados).map((tienda) => (
                <div key={tienda} className="relative">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-1.5 h-1.5 bg-[#D71920] rounded-full"></span>
                    <h4 className="text-[10px] font-black uppercase text-slate-900 italic tracking-tighter">
                      {tienda}
                    </h4>
                  </div>

                  {itemsAgrupados[tienda].map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center py-1 gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="bg-slate-900 text-white text-[9px] font-black min-w-[22px] h-5 px-1 flex items-center justify-center rounded-lg">
                          {item.cantidad}
                        </span>
                        <span className="text-[11px] font-bold text-slate-700 uppercase truncate">
                          {item.nombre}
                        </span>
                      </div>

                      <span className="text-[11px] font-black text-slate-900 whitespace-nowrap">
                        {formatearPrecio(item.precio * item.cantidad)}
                      </span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div className="bg-gray-950 p-8 text-white relative">
            <div className="flex justify-between items-center mb-2 opacity-60">
              <span className="text-[10px] font-bold uppercase tracking-widest">
                Subtotal:
              </span>
              <span className="text-xs font-bold">{formatearPrecio(subtotal)}</span>
            </div>

            <div className="flex justify-between items-center mb-2 opacity-60">
              <span className="text-[10px] font-bold uppercase tracking-widest">
                Domicilio:
              </span>
              <span className="text-xs font-bold text-[#FFD200]">
                + {formatearPrecio(costoDomicilio)}
              </span>
            </div>

            <div className="flex justify-between items-center mb-6 opacity-60">
              <span className="text-[10px] font-bold uppercase tracking-widest">
                Recorridos:
              </span>
              <span className="text-xs font-bold">
                {numeroTiendas} tienda{numeroTiendas !== 1 ? "s" : ""}
              </span>
            </div>

            <div className="flex justify-between items-end border-t border-white/10 pt-6 gap-4">
              <div>
                <p className="text-[10px] font-black text-[#D71920] uppercase tracking-[0.3em]">
                  Total a Pagar
                </p>
                <p className="text-4xl font-black italic tracking-tighter leading-none mt-1 text-[#FFD200]">
                  {formatearPrecio(total)}
                </p>
              </div>

              <div className="text-right">
                <p className="text-[8px] font-bold text-white/40 uppercase">
                  Status Pago:
                </p>
                <p
                  className={`text-[10px] font-black uppercase italic ${
                    pedido.estado === "Entregado" ? "text-[#25D366]" : "text-[#FFD200]"
                  }`}
                >
                  {pedido.estado === "Entregado" ? "Liquidado ✓" : "Pendiente"}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 text-center">
          <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.4em]">
            ¡Corre por lo tuyo!
          </p>
          <div className="flex justify-center gap-4 mt-4">
            <div className="w-2 h-2 bg-slate-700 rounded-full"></div>
            <div className="w-2 h-2 bg-[#D71920] rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-slate-700 rounded-full"></div>
          </div>
        </div>
      </div>
    </main>
  );
}