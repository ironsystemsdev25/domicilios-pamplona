"use client";
import { useState, useEffect, useMemo } from "react";
import { db } from "@/lib/firebase";
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  doc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";

const COSTO_DOMICILIO_POR_TIENDA = 5000;
const URL_BASE_TICKET =
  typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";

export default function PanelPedidosMaster() {
  const [pedidos, setPedidos] = useState([]);
  const [motorizados, setMotorizados] = useState([]);
  const [filtro, setFiltro] = useState("Todos");
  const [pedidoActivo, setPedidoActivo] = useState(null);
  const [busqueda, setBusqueda] = useState("");
  const [motorizadoAsignado, setMotorizadoAsignado] = useState("");
  const [eliminandoId, setEliminandoId] = useState("");
  const [guardandoDespacho, setGuardandoDespacho] = useState(false);

  useEffect(() => {
    const qP = query(collection(db, "pedidos"), orderBy("fecha", "desc"));
    const unsubP = onSnapshot(qP, (snap) => {
      setPedidos(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    const unsubM = onSnapshot(collection(db, "motorizados"), (snap) => {
      setMotorizados(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    return () => {
      unsubP();
      unsubM();
    };
  }, []);

  const normalizarTelefono = (valor) => {
    let numero = String(valor || "").replace(/\D/g, "");

    if (numero.startsWith("57") && numero.length > 10) {
      numero = numero.slice(2);
    }

    return numero;
  };

  const obtenerTelefonoMotorizado = (moto) => {
    if (!moto) return "";
    return moto.telefono || moto.whatsapp || moto.celular || "";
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

  const obtenerTiendasUnicas = (pedido) => {
    const tiendas = (pedido.items || []).map((it) => obtenerNombreTiendaItem(it));
    return [...new Set(tiendas.filter(Boolean))];
  };

  const calcularSubtotal = (pedido) => {
    if (typeof pedido.subtotal === "number" && !Number.isNaN(pedido.subtotal)) {
      return pedido.subtotal;
    }

    return (
      (pedido.items || []).reduce((acc, item) => {
        const cantidad = Number(item.cantidad || 1);
        const precio = Number(item.precio || 0);
        return acc + cantidad * precio;
      }, 0) || 0
    );
  };

  const calcularCostoDomicilio = (pedido) => {
    const tiendasUnicas = obtenerTiendasUnicas(pedido);
    return tiendasUnicas.length * COSTO_DOMICILIO_POR_TIENDA;
  };

  const calcularTotal = (pedido) => {
    if (typeof pedido.total === "number" && pedido.total > 0) {
      return pedido.total;
    }

    return calcularSubtotal(pedido) + calcularCostoDomicilio(pedido);
  };

  const agruparItemsPorTienda = (pedido) => {
    const tiendasMap = {};

    (pedido.items || []).forEach((item) => {
      const nombreTienda = obtenerNombreTiendaItem(item);
      if (!tiendasMap[nombreTienda]) tiendasMap[nombreTienda] = [];
      tiendasMap[nombreTienda].push(item);
    });

    return tiendasMap;
  };

  const resumirItemsPorProducto = (items = []) => {
    const mapa = {};

    items.forEach((it) => {
      const key = `${it.nombre || "Producto"}__${Number(it.precio || 0)}`;
      if (!mapa[key]) {
        mapa[key] = {
          nombre: it.nombre || "Producto",
          precio: Number(it.precio || 0),
          cantidad: 0,
        };
      }

      mapa[key].cantidad += Number(it.cantidad || 1);
    });

    return Object.values(mapa);
  };

  const obtenerMotorizadoPorId = (id) => {
    return motorizados.find((m) => m.id === id);
  };

  const obtenerMotorizadoActualDelPedido = (pedido) => {
    if (!pedido) return null;

    if (pedido.motorizadoId) {
      return motorizados.find((m) => m.id === pedido.motorizadoId) || null;
    }

    if (pedido.motorizado) {
      return (
        motorizados.find(
          (m) =>
            String(m.nombre || "").trim().toLowerCase() ===
            String(pedido.motorizado || "").trim().toLowerCase()
        ) || null
      );
    }

    return null;
  };

  const obtenerEstadoClase = (estado) => {
    const valor = String(estado || "").toLowerCase();

    if (valor.includes("entregado")) return "bg-emerald-100 text-emerald-700";
    if (valor.includes("camino")) return "bg-blue-100 text-blue-700";
    if (valor.includes("confirm")) return "bg-amber-100 text-amber-700";
    if (valor.includes("cancel")) return "bg-rose-100 text-rose-700";

    return "bg-slate-100 text-slate-600";
  };

  const generarTicketTexto = (p, tipoDestinatario) => {
    const tiendasMap = agruparItemsPorTienda(p);
    const tiendasUnicas = Object.keys(tiendasMap);
    const subtotal = calcularSubtotal(p);
    const costoDomicilio = calcularCostoDomicilio(p);
    const total = calcularTotal(p);

    const repartidorNombre = p.motorizado || p.repartidorNombre || "POR ASIGNAR";
    const repartidorTelefono =
      p.telefonoMotorizado || p.repartidorTelefono || "POR ASIGNAR";

    let detalleCuerpo = "";

    tiendasUnicas.forEach((tienda) => {
      detalleCuerpo += `\n*[TIENDA: ${tienda.toUpperCase()}]*\n`;

      resumirItemsPorProducto(tiendasMap[tienda]).forEach((it) => {
        const totalLinea = it.cantidad * it.precio;
        detalleCuerpo += `• ${it.cantidad}x ${it.nombre} - $ ${totalLinea.toLocaleString("es-CO")}\n`;
      });
    });

    if (tipoDestinatario === "motorizado") {
      return `🚀 NUEVA HOJA DE RUTA
*DOMICILIOS AL INSTANTE*
-----------------------------------
*ORDEN:* #${p.id.slice(-5).toUpperCase()}
*CLIENTE:* ${p.cliente?.toUpperCase() || "SIN NOMBRE"}
*TEL CLIENTE:* ${p.telefono || "SIN TELÉFONO"}
*DIRECCIÓN:* ${p.direccion || "SIN DIRECCIÓN"}
*BARRIO:* ${p.barrio?.toUpperCase() || "SIN BARRIO"}
-----------------------------------
*TIENDAS A RECOGER:*
${tiendasUnicas.map((t, i) => `${i + 1}. ${t}`).join("\n")}
-----------------------------------
*DETALLE DEL PEDIDO:*
${detalleCuerpo}
-----------------------------------
*SUBTOTAL PRODUCTOS:* $ ${subtotal.toLocaleString("es-CO")}
*DOMICILIO (${tiendasUnicas.length} recorrido/s):* $ ${costoDomicilio.toLocaleString("es-CO")}
*TOTAL A COBRAR:* $ ${total.toLocaleString("es-CO")}
-----------------------------------
*MÉTODO DE PAGO:* ${(p.metodoPago || "No definido").toUpperCase()}
${
  String(p.metodoPago || "").toLowerCase() === "transferencia"
    ? `⚠️ VALIDAR PAGO / COMPROBANTE`
    : `💵 COBRAR EN EFECTIVO: $ ${total.toLocaleString("es-CO")}`
}
-----------------------------------
*LINK DEL TICKET:*
${URL_BASE_TICKET}/ticket/${p.id}`;
    }

    return `✅ PEDIDO CONFIRMADO
*DOMICILIOS AL INSTANTE*
-----------------------------------
*ORDEN:* #${p.id.slice(-5).toUpperCase()}
*CLIENTE:* ${p.cliente?.toUpperCase() || "SIN NOMBRE"}
*DIRECCIÓN:* ${p.direccion || "SIN DIRECCIÓN"}
*BARRIO:* ${p.barrio?.toUpperCase() || "SIN BARRIO"}
*TEL:* ${p.telefono || "SIN TELÉFONO"}
-----------------------------------
*TIENDAS DEL PEDIDO:*
${tiendasUnicas.map((t, i) => `${i + 1}. ${t}`).join("\n")}
-----------------------------------
*DETALLE DEL PEDIDO:*
${detalleCuerpo}
-----------------------------------
*SUBTOTAL PRODUCTOS:* $ ${subtotal.toLocaleString("es-CO")}
*DOMICILIO (${tiendasUnicas.length} recorrido/s):* $ ${costoDomicilio.toLocaleString("es-CO")}
*TOTAL A PAGAR:* $ ${total.toLocaleString("es-CO")}
-----------------------------------
*MÉTODO DE PAGO:* ${(p.metodoPago || "No definido").toUpperCase()}
-----------------------------------
*REPARTIDOR:* ${repartidorNombre}
*TEL REPARTIDOR:* ${repartidorTelefono}
-----------------------------------
Tu pedido va en camino. Gracias por preferirnos.
*LINK DEL TICKET:*
${URL_BASE_TICKET}/ticket/${p.id}`;
  };

  const abrirWhatsApp = (telefono, texto = "") => {
    const numero = normalizarTelefono(telefono);

    if (!numero || numero.length < 10) {
      alert("⚠️ No hay un número válido de WhatsApp.");
      return;
    }

    const url = texto
      ? `https://wa.me/57${numero}?text=${encodeURIComponent(texto)}`
      : `https://wa.me/57${numero}`;

    window.open(url, "_blank");
  };

  const enviarMensaje = (p, tipo, motorizadoId = "") => {
    if (tipo === "cliente") {
      const motoInfo = obtenerMotorizadoPorId(motorizadoId || p.motorizadoId);
      const pedidoConDatos = { ...p };

      if (motoInfo) {
        pedidoConDatos.motorizadoId = motoInfo.id;
        pedidoConDatos.motorizado = motoInfo.nombre || "";
        pedidoConDatos.telefonoMotorizado = obtenerTelefonoMotorizado(motoInfo);
      }

      abrirWhatsApp(p.telefono, generarTicketTexto(pedidoConDatos, "cliente"));
      return;
    }

    const motoInfo = obtenerMotorizadoPorId(motorizadoId || p.motorizadoId);
    const numeroDestino = obtenerTelefonoMotorizado(motoInfo) || p.telefonoMotorizado;

    if (!numeroDestino) {
      alert("⚠️ El repartidor no tiene un número válido registrado.");
      return;
    }

    abrirWhatsApp(numeroDestino, generarTicketTexto(p, "motorizado"));
  };

  const confirmarPedido = async (pedido) => {
    try {
      await updateDoc(doc(db, "pedidos", pedido.id), {
        estado: "Por Confirmar",
      });
      alert("Pedido confirmado para gestión.");
    } catch (error) {
      console.error(error);
      alert("Error al actualizar el pedido.");
    }
  };

  const marcarEntregado = async (pedido) => {
    try {
      await updateDoc(doc(db, "pedidos", pedido.id), {
        estado: "Entregado",
        fechaEntrega: new Date().toISOString(),
      });

      if (pedidoActivo?.id === pedido.id) {
        setPedidoActivo((prev) =>
          prev
            ? {
                ...prev,
                estado: "Entregado",
                fechaEntrega: new Date().toISOString(),
              }
            : prev
        );
      }

      alert("Pedido marcado como entregado.");
    } catch (error) {
      console.error(error);
      alert("No se pudo marcar como entregado.");
    }
  };

  const despacharPedido = async () => {
    if (!pedidoActivo) return;

    if (!motorizadoAsignado) {
      alert("Selecciona un motorizado.");
      return;
    }

    const motoInfo = obtenerMotorizadoPorId(motorizadoAsignado);

    if (!motoInfo) {
      alert("No se encontró el motorizado seleccionado.");
      return;
    }

    const telefonoMotorizado = obtenerTelefonoMotorizado(motoInfo);
    const telefonoLimpio = normalizarTelefono(telefonoMotorizado);

    if (!telefonoLimpio || telefonoLimpio.length < 10) {
      alert("El motorizado seleccionado no tiene un número válido.");
      return;
    }

    try {
      setGuardandoDespacho(true);

      const payload = {
        estado: "En Camino",
        motorizadoId: motoInfo.id,
        motorizado: motoInfo.nombre || "",
        telefonoMotorizado: telefonoMotorizado || "",
        fechaDespacho: new Date().toISOString(),
      };

      await updateDoc(doc(db, "pedidos", pedidoActivo.id), payload);

      setPedidoActivo((prev) => (prev ? { ...prev, ...payload } : prev));

      alert("Pedido despachado correctamente.");
    } catch (error) {
      console.error(error);
      alert("No se pudo despachar el pedido.");
    } finally {
      setGuardandoDespacho(false);
    }
  };

  const eliminarPedido = async (pedidoId) => {
    const ok = window.confirm(
      "¿Seguro que quieres eliminar este pedido? Esta acción no se puede deshacer."
    );

    if (!ok) return;

    try {
      setEliminandoId(pedidoId);
      await deleteDoc(doc(db, "pedidos", pedidoId));

      if (pedidoActivo?.id === pedidoId) {
        setPedidoActivo(null);
      }

      alert("Pedido eliminado correctamente.");
    } catch (error) {
      console.error(error);
      alert("No se pudo eliminar el pedido.");
    } finally {
      setEliminandoId("");
    }
  };

  const pedidosFiltrados = useMemo(() => {
    return pedidos.filter((p) => {
      const coincideFiltro = filtro === "Todos" || p.estado === filtro;
      const texto = busqueda.toLowerCase();

      const coincideBusqueda =
        (p.cliente || "").toLowerCase().includes(texto) ||
        (p.id || "").toLowerCase().includes(texto) ||
        String(p.telefono || "").toLowerCase().includes(texto) ||
        obtenerTiendasUnicas(p).join(" ").toLowerCase().includes(texto) ||
        String(p.direccion || "").toLowerCase().includes(texto);

      return coincideFiltro && coincideBusqueda;
    });
  }, [pedidos, filtro, busqueda]);

  const resumen = useMemo(() => {
    return {
      total: pedidos.length,
      porConfirmar: pedidos.filter((p) => p.estado === "Por Confirmar").length,
      enCamino: pedidos.filter((p) => p.estado === "En Camino").length,
      entregado: pedidos.filter((p) => p.estado === "Entregado").length,
    };
  }, [pedidos]);

  return (
    <div className="max-w-7xl mx-auto px-3 md:px-8 pt-6 md:pt-8 pb-24 bg-slate-50 min-h-screen">
      <div className="mb-6 md:mb-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[10px] md:text-[11px] font-black uppercase tracking-[0.25em] text-[#D71920]">
              Centro de operaciones
            </p>
            <h1 className="text-3xl md:text-5xl font-black text-slate-900 uppercase italic tracking-tight">
              Panel <span className="text-[#D71920]">Pedidos</span>
            </h1>
            <p className="text-xs md:text-sm text-slate-500 mt-2 max-w-2xl">
              Controla pedidos, confirma órdenes, asigna repartidores y envía tickets operativos.
            </p>
          </div>

          <input
            type="text"
            placeholder="Buscar cliente, orden, tienda..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-full lg:w-[380px] rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#D71920]"
          />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-5 md:mt-6">
          <div className="bg-white rounded-2xl md:rounded-3xl border border-slate-200 p-3 md:p-4 shadow-sm">
            <p className="text-[10px] md:text-[11px] uppercase font-black text-slate-400">Total</p>
            <p className="text-xl md:text-2xl font-black text-slate-900">{resumen.total}</p>
          </div>
          <div className="bg-white rounded-2xl md:rounded-3xl border border-slate-200 p-3 md:p-4 shadow-sm">
            <p className="text-[10px] md:text-[11px] uppercase font-black text-slate-400">Por confirmar</p>
            <p className="text-xl md:text-2xl font-black text-amber-600">{resumen.porConfirmar}</p>
          </div>
          <div className="bg-white rounded-2xl md:rounded-3xl border border-slate-200 p-3 md:p-4 shadow-sm">
            <p className="text-[10px] md:text-[11px] uppercase font-black text-slate-400">En camino</p>
            <p className="text-xl md:text-2xl font-black text-blue-600">{resumen.enCamino}</p>
          </div>
          <div className="bg-white rounded-2xl md:rounded-3xl border border-slate-200 p-3 md:p-4 shadow-sm">
            <p className="text-[10px] md:text-[11px] uppercase font-black text-slate-400">Entregados</p>
            <p className="text-xl md:text-2xl font-black text-emerald-600">{resumen.entregado}</p>
          </div>
        </div>

        <div className="flex gap-2 md:gap-3 mt-5 md:mt-6 overflow-x-auto pb-2">
          {["Todos", "Por Confirmar", "En Camino", "Entregado"].map((f) => (
            <button
              key={f}
              onClick={() => setFiltro(f)}
              className={`px-4 md:px-5 py-2.5 rounded-full text-[10px] md:text-[11px] font-black uppercase whitespace-nowrap transition-all ${
                filtro === f
                  ? "bg-[#D71920] text-white shadow-lg shadow-red-500/20"
                  : "bg-white text-slate-500 border border-slate-200"
              }`}
            >
              {f} (
              {f === "Todos"
                ? resumen.total
                : f === "Por Confirmar"
                ? resumen.porConfirmar
                : f === "En Camino"
                ? resumen.enCamino
                : resumen.entregado}
              )
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2.5 md:space-y-3">
        {pedidosFiltrados.length === 0 && (
          <div className="bg-white border border-slate-200 rounded-3xl p-8 md:p-10 text-center shadow-sm">
            <p className="text-slate-500 font-semibold">No hay pedidos para mostrar.</p>
          </div>
        )}

        {pedidosFiltrados.map((p) => {
          const tiendas = obtenerTiendasUnicas(p);
          const subtotal = calcularSubtotal(p);
          const costoDomicilio = calcularCostoDomicilio(p);
          const total = calcularTotal(p);
          const motoActual = obtenerMotorizadoActualDelPedido(p);
          const telefonoMotoActual =
            obtenerTelefonoMotorizado(motoActual) || p.telefonoMotorizado || "";

          return (
            <div
              key={p.id}
              className="bg-white border border-slate-200 rounded-[22px] md:rounded-[26px] p-3 md:p-4 shadow-sm hover:shadow-md transition-all"
            >
              {/* MÓVIL COMPACTO */}
              <div className="block xl:hidden">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-2">
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[9px] font-black text-slate-600">
                        #{p.id.slice(-5).toUpperCase()}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-1 text-[9px] font-black uppercase ${obtenerEstadoClase(
                          p.estado
                        )}`}
                      >
                        {p.estado || "Sin estado"}
                      </span>
                    </div>

                    <p className="text-sm font-black text-slate-900 leading-tight line-clamp-1">
                      {p.cliente || "Sin nombre"}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1 line-clamp-1">
                      {p.direccion || "Sin dirección"}
                      {p.barrio ? ` · ${p.barrio}` : ""}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-[10px] font-black uppercase text-slate-400">
                      Pago
                    </p>
                    <p className="text-[11px] font-black text-slate-700">
                      {p.metodoPago || "N/D"}
                    </p>
                    <p className="text-base font-black text-[#D71920] mt-1">
                      $ {total.toLocaleString("es-CO")}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {tiendas.slice(0, 3).map((tienda, idx) => (
                    <span
                      key={`${tienda}-${idx}`}
                      className="rounded-full bg-slate-100 px-2 py-1 text-[9px] font-bold text-slate-700"
                    >
                      {tienda}
                    </span>
                  ))}
                  {tiendas.length > 3 && (
                    <span className="rounded-full bg-slate-100 px-2 py-1 text-[9px] font-bold text-slate-700">
                      +{tiendas.length - 3}
                    </span>
                  )}
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 text-[10px] text-slate-500">
                  <div className="bg-slate-50 rounded-xl px-3 py-2 border border-slate-100">
                    <p className="font-black uppercase text-slate-400">Cliente</p>
                    <p className="font-bold text-slate-700 line-clamp-1">{p.telefono || "Sin teléfono"}</p>
                  </div>

                  <div className="bg-slate-50 rounded-xl px-3 py-2 border border-slate-100">
                    <p className="font-black uppercase text-slate-400">Domicilio</p>
                    <p className="font-bold text-slate-700">
                      $ {costoDomicilio.toLocaleString("es-CO")}
                    </p>
                  </div>
                </div>

                {(motoActual || p.motorizado) && (
                  <div className="mt-3 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                    <p className="text-[9px] uppercase font-black text-slate-400 mb-1">
                      Repartidor
                    </p>
                    <p className="text-[11px] font-black text-slate-800 line-clamp-1">
                      {motoActual?.nombre || p.motorizado || "Asignado"}
                    </p>
                  </div>
                )}

                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button
                    onClick={() => abrirWhatsApp(p.telefono)}
                    className="rounded-xl bg-[#25D366] px-3 py-2.5 text-white text-[10px] font-black uppercase"
                  >
                    WhatsApp
                  </button>

                  <button
                    onClick={() => {
                      const motoPedido = obtenerMotorizadoActualDelPedido(p);
                      setPedidoActivo(p);
                      setMotorizadoAsignado(motoPedido?.id || p.motorizadoId || "");
                    }}
                    className="rounded-xl bg-slate-900 px-3 py-2.5 text-[#FFD200] text-[10px] font-black uppercase"
                  >
                    Gestionar
                  </button>

                  <button
                    onClick={() =>
                      enviarMensaje(
                        {
                          ...p,
                          telefonoMotorizado: telefonoMotoActual,
                          motorizado: motoActual?.nombre || p.motorizado || "",
                          motorizadoId: motoActual?.id || p.motorizadoId || "",
                        },
                        "cliente",
                        motoActual?.id || p.motorizadoId || ""
                      )
                    }
                    className="rounded-xl bg-emerald-600 px-3 py-2.5 text-white text-[10px] font-black uppercase"
                  >
                    Ticket
                  </button>

                  <button
                    onClick={() => eliminarPedido(p.id)}
                    disabled={eliminandoId === p.id}
                    className={`rounded-xl px-3 py-2.5 text-[10px] font-black uppercase ${
                      eliminandoId === p.id
                        ? "bg-slate-200 text-slate-400"
                        : "bg-rose-600 text-white"
                    }`}
                  >
                    {eliminandoId === p.id ? "..." : "Eliminar"}
                  </button>
                </div>
              </div>

              {/* DESKTOP */}
              <div className="hidden xl:grid grid-cols-[1.1fr_1.25fr_1fr_1.25fr] gap-4 items-start">
                <div>
                  <div className="flex items-center gap-2 flex-wrap mb-2">
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-black text-slate-600">
                      #{p.id.slice(-5).toUpperCase()}
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 text-[10px] font-black uppercase ${obtenerEstadoClase(
                        p.estado
                      )}`}
                    >
                      {p.estado || "Sin estado"}
                    </span>
                  </div>

                  <p className="text-lg font-black text-slate-900 leading-tight">
                    {p.cliente || "Sin nombre"}
                  </p>
                  <p className="text-sm text-slate-500 mt-1">
                    {p.metodoPago || "Método de pago no definido"}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase mb-2">
                    Contacto y entrega
                  </p>
                  <p className="text-sm font-semibold text-slate-800">
                    {p.telefono || "Sin teléfono"}
                  </p>
                  <p className="text-[12px] text-slate-500 leading-relaxed mt-1">
                    {p.direccion || "Sin dirección"}
                    {p.barrio ? ` · ${p.barrio}` : ""}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      onClick={() => abrirWhatsApp(p.telefono)}
                      className="inline-flex items-center rounded-xl bg-[#25D366] px-3 py-2 text-white text-[11px] font-black"
                    >
                      WhatsApp cliente
                    </button>

                    <button
                      onClick={() => confirmarPedido(p)}
                      className="rounded-xl bg-amber-500 px-3 py-2 text-white text-[11px] font-black uppercase"
                    >
                      Confirmar
                    </button>

                    {p.estado !== "Entregado" && (
                      <button
                        onClick={() => marcarEntregado(p)}
                        className="rounded-xl bg-emerald-600 px-3 py-2 text-white text-[11px] font-black uppercase"
                      >
                        Entregado
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase mb-2">
                    Tiendas y cobro
                  </p>

                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {tiendas.map((tienda, idx) => (
                      <span
                        key={`${tienda}-${idx}`}
                        className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-700"
                      >
                        {tienda}
                      </span>
                    ))}
                  </div>

                  <div className="space-y-1">
                    <p className="text-[12px] text-slate-500">
                      Subtotal: <span className="font-bold">$ {subtotal.toLocaleString("es-CO")}</span>
                    </p>
                    <p className="text-[12px] text-slate-500">
                      Domicilio:{" "}
                      <span className="font-bold">
                        $ {costoDomicilio.toLocaleString("es-CO")}
                      </span>
                    </p>
                    <p className="text-lg font-black text-[#D71920]">
                      $ {total.toLocaleString("es-CO")}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-2 xl:items-end">
                  {motoActual || p.motorizado ? (
                    <div className="w-full xl:w-auto bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3">
                      <p className="text-[10px] uppercase font-black text-slate-400 mb-1">
                        Repartidor
                      </p>
                      <p className="text-sm font-black text-slate-800">
                        {motoActual?.nombre || p.motorizado || "Asignado"}
                      </p>
                      <p className="text-[12px] text-slate-500">
                        {telefonoMotoActual || "Sin número"}
                      </p>
                    </div>
                  ) : null}

                  <div className="flex flex-wrap gap-2 xl:justify-end">
                    <button
                      onClick={() =>
                        enviarMensaje(
                          {
                            ...p,
                            telefonoMotorizado: telefonoMotoActual,
                            motorizado: motoActual?.nombre || p.motorizado || "",
                            motorizadoId: motoActual?.id || p.motorizadoId || "",
                          },
                          "cliente",
                          motoActual?.id || p.motorizadoId || ""
                        )
                      }
                      className="rounded-xl bg-[#25D366] px-3 py-2 text-white text-[11px] font-black uppercase"
                    >
                      Ticket cliente
                    </button>

                    <button
                      onClick={() => {
                        const motoPedido = obtenerMotorizadoActualDelPedido(p);
                        setPedidoActivo(p);
                        setMotorizadoAsignado(motoPedido?.id || p.motorizadoId || "");
                      }}
                      className="rounded-xl bg-slate-900 px-3 py-2 text-[#FFD200] text-[11px] font-black uppercase"
                    >
                      Gestionar
                    </button>

                    <button
                      onClick={() => eliminarPedido(p.id)}
                      disabled={eliminandoId === p.id}
                      className={`rounded-xl px-3 py-2 text-[11px] font-black uppercase ${
                        eliminandoId === p.id
                          ? "bg-slate-200 text-slate-400"
                          : "bg-rose-600 text-white"
                      }`}
                    >
                      {eliminandoId === p.id ? "Eliminando..." : "Eliminar"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {pedidoActivo && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-3 md:p-4 bg-slate-900/80 backdrop-blur-sm">
          <div className="bg-white w-full max-w-6xl rounded-[24px] md:rounded-[32px] shadow-2xl overflow-hidden max-h-[92vh] overflow-y-auto">
            <div className="bg-slate-950 p-4 md:p-8 text-white flex items-center justify-between gap-4">
              <div>
                <p className="text-[#FFD200] text-[10px] md:text-[11px] font-black uppercase tracking-[0.25em]">
                  Centro de operaciones
                </p>
                <h2 className="text-xl md:text-3xl font-black italic uppercase mt-1 leading-tight">
                  {pedidoActivo.cliente || "Pedido"} · #
                  {pedidoActivo.id.slice(-5).toUpperCase()}
                </h2>
              </div>
              <button
                onClick={() => setPedidoActivo(null)}
                className="text-2xl font-black hover:scale-110 transition-transform"
              >
                ✕
              </button>
            </div>

            <div className="p-4 md:p-8 grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
              <div className="space-y-5">
                <div className="bg-slate-50 rounded-[20px] md:rounded-[24px] p-4 md:p-5 border border-slate-200">
                  <p className="text-[10px] md:text-[11px] font-black text-slate-400 uppercase mb-4">
                    Datos del servicio
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    <div className="bg-white rounded-2xl border border-slate-200 p-4">
                      <p className="text-[10px] uppercase font-black text-slate-400">Cliente</p>
                      <p className="font-black text-slate-900 mt-1">
                        {pedidoActivo.cliente || "Sin nombre"}
                      </p>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 p-4">
                      <p className="text-[10px] uppercase font-black text-slate-400">Teléfono</p>
                      <p className="font-black text-slate-900 mt-1">
                        {pedidoActivo.telefono || "Sin teléfono"}
                      </p>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:col-span-2">
                      <p className="text-[10px] uppercase font-black text-slate-400">Dirección</p>
                      <p className="font-black text-slate-900 mt-1">
                        {pedidoActivo.direccion || "Sin dirección"}
                      </p>
                      <p className="text-slate-500 mt-1">{pedidoActivo.barrio || "Sin barrio"}</p>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 p-4">
                      <p className="text-[10px] uppercase font-black text-slate-400">Pago</p>
                      <p className="font-black text-slate-900 mt-1">
                        {pedidoActivo.metodoPago || "No definido"}
                      </p>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 p-4">
                      <p className="text-[10px] uppercase font-black text-slate-400">Estado</p>
                      <p className="font-black text-slate-900 mt-1">
                        {pedidoActivo.estado || "Sin estado"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-50 rounded-[20px] md:rounded-[24px] p-4 md:p-5 border border-slate-200">
                  <p className="text-[10px] md:text-[11px] font-black text-slate-400 uppercase mb-4">
                    Tiendas involucradas
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {obtenerTiendasUnicas(pedidoActivo).map((tienda, idx) => (
                      <span
                        key={`${tienda}-${idx}`}
                        className="rounded-full bg-white border border-slate-200 px-3 py-1.5 text-[11px] font-black text-[#D71920]"
                      >
                        {tienda}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-50 rounded-[20px] md:rounded-[24px] p-4 md:p-5 border border-slate-200">
                  <p className="text-[10px] md:text-[11px] font-black text-slate-400 uppercase mb-4">
                    Detalle por tienda
                  </p>

                  <div className="space-y-4">
                    {Object.entries(agruparItemsPorTienda(pedidoActivo)).map(
                      ([tienda, items]) => (
                        <div
                          key={tienda}
                          className="border border-slate-200 rounded-2xl p-4 bg-white"
                        >
                          <p className="text-sm font-black uppercase text-[#D71920] mb-3">
                            {tienda}
                          </p>

                          <div className="space-y-2">
                            {resumirItemsPorProducto(items).map((it, i) => {
                              const totalLinea = it.cantidad * it.precio;

                              return (
                                <div
                                  key={i}
                                  className="flex items-center justify-between text-sm gap-4"
                                >
                                  <div>
                                    <span className="font-semibold text-slate-800">
                                      {it.nombre}
                                    </span>
                                    <span className="text-slate-500 ml-2">
                                      x{it.cantidad}
                                    </span>
                                  </div>
                                  <span className="font-black whitespace-nowrap text-slate-900">
                                    $ {totalLinea.toLocaleString("es-CO")}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-5">
                <div className="bg-slate-50 rounded-[20px] md:rounded-[24px] p-4 md:p-5 border border-slate-200">
                  <p className="text-[10px] md:text-[11px] font-black text-slate-400 uppercase mb-4">
                    Totales del pedido
                  </p>

                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between gap-4">
                      <span>Subtotal productos</span>
                      <span className="font-black whitespace-nowrap">
                        $ {calcularSubtotal(pedidoActivo).toLocaleString("es-CO")}
                      </span>
                    </div>

                    <div className="flex justify-between gap-4">
                      <span>
                        Domicilio ({obtenerTiendasUnicas(pedidoActivo).length} recorrido/s)
                      </span>
                      <span className="font-black whitespace-nowrap">
                        $ {calcularCostoDomicilio(pedidoActivo).toLocaleString("es-CO")}
                      </span>
                    </div>

                    <div className="pt-3 border-t border-dashed border-slate-300 flex justify-between gap-4 text-base">
                      <span className="font-black">Total a cobrar</span>
                      <span className="font-black text-[#D71920] whitespace-nowrap">
                        $ {calcularTotal(pedidoActivo).toLocaleString("es-CO")}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-50 rounded-[20px] md:rounded-[24px] p-4 md:p-5 border border-slate-200">
                  <p className="text-[10px] md:text-[11px] font-black text-slate-400 uppercase mb-4">
                    Asignación de repartidor
                  </p>

                  <select
                    value={motorizadoAsignado}
                    onChange={(e) => setMotorizadoAsignado(e.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-sm font-semibold outline-none focus:border-[#D71920]"
                  >
                    <option value="">Seleccionar motorizado</option>
                    {motorizados.map((m) => {
                      const numero = obtenerTelefonoMotorizado(m);
                      return (
                        <option key={m.id} value={m.id}>
                          {m.nombre} ({m.vehiculo || "Moto"}) - {numero || "Sin número"}
                        </option>
                      );
                    })}
                  </select>

                  {motorizadoAsignado && (
                    <div className="mt-4 rounded-2xl bg-white border border-slate-200 p-4 text-sm">
                      <p className="font-black text-slate-800">
                        {obtenerMotorizadoPorId(motorizadoAsignado)?.nombre || "Sin nombre"}
                      </p>
                      <p className="text-slate-500">
                        {obtenerTelefonoMotorizado(
                          obtenerMotorizadoPorId(motorizadoAsignado)
                        ) || "Sin número"}
                      </p>

                      <button
                        onClick={() =>
                          abrirWhatsApp(
                            obtenerTelefonoMotorizado(
                              obtenerMotorizadoPorId(motorizadoAsignado)
                            )
                          )
                        }
                        className="mt-3 rounded-xl bg-[#25D366] px-3 py-2 text-white text-[11px] font-black"
                      >
                        Abrir WhatsApp repartidor
                      </button>
                    </div>
                  )}
                </div>

                <div className="bg-slate-50 rounded-[20px] md:rounded-[24px] p-4 md:p-5 border border-slate-200">
                  <p className="text-[10px] md:text-[11px] font-black text-slate-400 uppercase mb-4">
                    Acciones operativas
                  </p>

                  <div className="space-y-3">
                    <button
                      onClick={despacharPedido}
                      disabled={guardandoDespacho}
                      className={`w-full rounded-2xl py-4 font-black text-sm ${
                        guardandoDespacho
                          ? "bg-slate-200 text-slate-400"
                          : "bg-[#D71920] text-white"
                      }`}
                    >
                      {guardandoDespacho ? "Guardando despacho..." : "Confirmar y marcar en camino"}
                    </button>

                    <button
                      onClick={() =>
                        enviarMensaje(
                          {
                            ...pedidoActivo,
                            motorizadoId:
                              motorizadoAsignado || pedidoActivo.motorizadoId || "",
                            motorizado:
                              obtenerMotorizadoPorId(motorizadoAsignado)?.nombre ||
                              pedidoActivo.motorizado ||
                              "",
                            telefonoMotorizado:
                              obtenerTelefonoMotorizado(
                                obtenerMotorizadoPorId(motorizadoAsignado)
                              ) ||
                              pedidoActivo.telefonoMotorizado ||
                              "",
                          },
                          "cliente",
                          motorizadoAsignado || pedidoActivo.motorizadoId || ""
                        )
                      }
                      className="w-full rounded-2xl bg-[#25D366] text-white py-4 font-black text-sm"
                    >
                      Enviar ticket al cliente
                    </button>

                    <button
                      onClick={() =>
                        enviarMensaje(
                          {
                            ...pedidoActivo,
                            motorizadoId:
                              motorizadoAsignado || pedidoActivo.motorizadoId || "",
                            motorizado:
                              obtenerMotorizadoPorId(motorizadoAsignado)?.nombre ||
                              pedidoActivo.motorizado ||
                              "",
                            telefonoMotorizado:
                              obtenerTelefonoMotorizado(
                                obtenerMotorizadoPorId(motorizadoAsignado)
                              ) ||
                              pedidoActivo.telefonoMotorizado ||
                              "",
                          },
                          "motorizado",
                          motorizadoAsignado || pedidoActivo.motorizadoId || ""
                        )
                      }
                      disabled={!(motorizadoAsignado || pedidoActivo.motorizadoId)}
                      className={`w-full rounded-2xl py-4 font-black text-sm ${
                        motorizadoAsignado || pedidoActivo.motorizadoId
                          ? "bg-slate-900 text-[#FFD200]"
                          : "bg-slate-200 text-slate-400"
                      }`}
                    >
                      Enviar ticket al repartidor
                    </button>

                    {pedidoActivo.estado !== "Entregado" && (
                      <button
                        onClick={() => marcarEntregado(pedidoActivo)}
                        className="w-full rounded-2xl bg-emerald-600 text-white py-4 font-black text-sm"
                      >
                        Marcar como entregado
                      </button>
                    )}

                    <button
                      onClick={() => eliminarPedido(pedidoActivo.id)}
                      className="w-full rounded-2xl bg-rose-600 text-white py-4 font-black text-sm"
                    >
                      Eliminar pedido
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}