"use client";
import { useEffect, useMemo, useState } from "react";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, query, where } from "firebase/firestore";

export default function ModuloBalancePro() {
  const [pedidosEntregados, setPedidosEntregados] = useState([]);
  const [motorizados, setMotorizados] = useState([]);
  const [cargando, setCargando] = useState(true);

  const [filtroTiempo, setFiltroTiempo] = useState("Hoy");
  const [filtroMoto, setFiltroMoto] = useState("Todos");
  const [busqueda, setBusqueda] = useState("");

  useEffect(() => {
    const qPedidos = query(
      collection(db, "pedidos"),
      where("estado", "==", "Entregado")
    );

    const unsubPedidos = onSnapshot(qPedidos, (snap) => {
      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));

      data.sort((a, b) => {
        const fa = a.fechaEntrega?.toMillis?.() || a.fecha?.toMillis?.() || 0;
        const fb = b.fechaEntrega?.toMillis?.() || b.fecha?.toMillis?.() || 0;
        return fb - fa;
      });

      setPedidosEntregados(data);
      setCargando(false);
    });

    const unsubMotos = onSnapshot(collection(db, "motorizados"), (snap) => {
      setMotorizados(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    return () => {
      unsubPedidos();
      unsubMotos();
    };
  }, []);

  const obtenerFechaPedido = (p) => {
    return p.fechaEntrega || p.fechaDespacho || p.fecha || null;
  };

  const obtenerNombreMotoPedido = (p) => {
    return p.motorizado || p.motorizadoNombre || p.repartidorNombre || "N/A";
  };

  const obtenerCostoDomicilioPedido = (p) => {
    return (
      Number(p.costoDomicilioAplicado || 0) ||
      Number(p.costoDomicilio || 0) ||
      Number(p.costoEnvio || 0) ||
      0
    );
  };

  const obtenerValorProductosPedido = (p) => {
    if (typeof p.subtotal === "number" && !Number.isNaN(p.subtotal)) {
      return p.subtotal;
    }

    if (typeof p.total === "number" && !Number.isNaN(p.total)) {
      return p.total;
    }

    return 0;
  };

  const obtenerTotalCobradoPedido = (p) => {
    if (typeof p.total === "number" && typeof p.subtotal === "number") {
      if (p.total >= p.subtotal) return p.total;
    }

    const subtotal = obtenerValorProductosPedido(p);
    const domicilio = obtenerCostoDomicilioPedido(p);

    if (typeof p.total === "number" && p.total > 0) {
      return p.total;
    }

    return subtotal + domicilio;
  };

  const formatearDinero = (valor) => {
    return Number(valor || 0).toLocaleString("es-CO", {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0,
    });
  };

  const formatearFecha = (timestamp) => {
    if (!timestamp?.toDate) return "Sin fecha";
    return timestamp.toDate().toLocaleString("es-CO", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const pedidosMostrados = useMemo(() => {
    const ahora = new Date();
    const texto = busqueda.toLowerCase();

    return pedidosEntregados.filter((p) => {
      const fechaRef = obtenerFechaPedido(p);
      let pasaTiempo = true;

      if (fechaRef?.toDate) {
        const fechaPedido = fechaRef.toDate();

        if (filtroTiempo === "Hoy") {
          pasaTiempo = fechaPedido.toDateString() === ahora.toDateString();
        } else if (filtroTiempo === "Semana") {
          const haceUnaSemana = new Date(
            ahora.getTime() - 7 * 24 * 60 * 60 * 1000
          );
          pasaTiempo = fechaPedido >= haceUnaSemana;
        } else if (filtroTiempo === "Mes") {
          pasaTiempo =
            fechaPedido.getMonth() === ahora.getMonth() &&
            fechaPedido.getFullYear() === ahora.getFullYear();
        }
      }

      let pasaMoto = true;
      if (filtroMoto !== "Todos") {
        pasaMoto =
          p.motorizadoId === filtroMoto ||
          obtenerNombreMotoPedido(p) === filtroMoto;
      }

      let pasaBusqueda = true;
      if (texto) {
        pasaBusqueda =
          String(p.cliente || "").toLowerCase().includes(texto) ||
          String(p.telefono || "").toLowerCase().includes(texto) ||
          String(p.direccion || "").toLowerCase().includes(texto) ||
          String(p.barrio || "").toLowerCase().includes(texto) ||
          String(obtenerNombreMotoPedido(p)).toLowerCase().includes(texto) ||
          String(p.id || "").toLowerCase().includes(texto);
      }

      return pasaTiempo && pasaMoto && pasaBusqueda;
    });
  }, [pedidosEntregados, filtroTiempo, filtroMoto, busqueda]);

  const totalRecaudadoBruto = useMemo(() => {
    return pedidosMostrados.reduce(
      (sum, p) => sum + obtenerTotalCobradoPedido(p),
      0
    );
  }, [pedidosMostrados]);

  const totalProductos = useMemo(() => {
    return pedidosMostrados.reduce(
      (sum, p) => sum + obtenerValorProductosPedido(p),
      0
    );
  }, [pedidosMostrados]);

  const gananciaMotorizados = useMemo(() => {
    return pedidosMostrados.reduce(
      (sum, p) => sum + obtenerCostoDomicilioPedido(p),
      0
    );
  }, [pedidosMostrados]);

  const efectivoEnManoMoto = useMemo(() => {
    return pedidosMostrados
      .filter((p) => String(p.metodoPago || "").toLowerCase() === "efectivo")
      .reduce((sum, p) => sum + obtenerValorProductosPedido(p), 0);
  }, [pedidosMostrados]);

  const transferenciasBanco = useMemo(() => {
    return pedidosMostrados
      .filter(
        (p) => String(p.metodoPago || "").toLowerCase() === "transferencia"
      )
      .reduce((sum, p) => sum + obtenerTotalCobradoPedido(p), 0);
  }, [pedidosMostrados]);

  const promedioTicket = useMemo(() => {
    if (!pedidosMostrados.length) return 0;
    return totalRecaudadoBruto / pedidosMostrados.length;
  }, [pedidosMostrados, totalRecaudadoBruto]);

  const exportarExcel = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent +=
      "ID Orden,Fecha,Cliente,Telefono,Direccion,Motorizado,Metodo Pago,Valor Productos,Valor Domicilio,Total Cobrado\n";

    pedidosMostrados.forEach((p) => {
      const idOrden = p.id.slice(-5).toUpperCase();
      const fecha = obtenerFechaPedido(p)?.toDate
        ? obtenerFechaPedido(p).toDate().toLocaleString("es-CO")
        : "N/A";
      const cliente = String(p.cliente || "").replace(/,/g, "");
      const telefono = String(p.telefono || "").replace(/,/g, "");
      const direccion = `${p.direccion || ""} ${p.barrio || ""}`.replace(/,/g, "");
      const moto = String(obtenerNombreMotoPedido(p)).replace(/,/g, "");
      const productos = obtenerValorProductosPedido(p);
      const domicilio = obtenerCostoDomicilioPedido(p);
      const total = obtenerTotalCobradoPedido(p);

      csvContent += `${idOrden},${fecha},${cliente},${telefono},${direccion},${moto},${p.metodoPago || "N/A"},${productos},${domicilio},${total}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    const nombreFiltro =
      filtroMoto === "Todos"
        ? "Global"
        : motorizados.find(
            (m) => m.id === filtroMoto || m.nombre === filtroMoto
          )?.nombre || "Moto";

    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Balance_${nombreFiltro}_${filtroTiempo}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const resumenGeneral = useMemo(() => {
    return {
      totalServicios: pedidosMostrados.length,
      totalRecaudadoBruto,
      totalProductos,
      gananciaMotorizados,
      promedioTicket,
      efectivoEnManoMoto,
      transferenciasBanco,
    };
  }, [
    pedidosMostrados,
    totalRecaudadoBruto,
    totalProductos,
    gananciaMotorizados,
    promedioTicket,
    efectivoEnManoMoto,
    transferenciasBanco,
  ]);

  if (cargando) {
    return (
      <div className="p-10 font-black italic text-xl text-slate-400">
        Calculando finanzas y cuadres...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto pb-20 px-4 md:px-8">
      <header className="flex flex-col xl:flex-row justify-between items-start xl:items-center mb-10 gap-6">
        <div>
          <p className="text-[11px] font-black uppercase tracking-[0.25em] text-[#D71920]">
            Centro financiero
          </p>
          <h1 className="text-4xl md:text-5xl font-black text-slate-900 uppercase italic tracking-tight mt-1">
            Caja y <span className="text-[#D71920]">Balance</span>
          </h1>
          <p className="text-slate-500 font-bold text-sm mt-2">
            Auditoría contable, control de entregas y liquidación operativa.
          </p>
        </div>

        <div className="flex flex-col gap-4 w-full xl:w-auto">
          <input
            type="text"
            placeholder="Buscar por cliente, orden, dirección o motorizado..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="bg-white p-3 rounded-xl shadow-sm border border-slate-200 font-semibold text-sm text-slate-700 outline-none focus:border-[#D71920] w-full xl:w-[380px]"
          />

          <div className="flex flex-col sm:flex-row gap-4 w-full xl:w-auto">
            <select
              value={filtroMoto}
              onChange={(e) => setFiltroMoto(e.target.value)}
              className="bg-white p-3 rounded-xl shadow-sm border border-slate-200 font-black uppercase text-[10px] text-slate-700 outline-none focus:border-[#D71920]"
            >
              <option value="Todos">Toda la Flota (Global)</option>
              {motorizados.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nombre}
                </option>
              ))}
            </select>

            <div className="flex bg-white p-1 rounded-2xl shadow-sm border border-slate-100 overflow-x-auto">
              {["Hoy", "Semana", "Mes", "Todo"].map((f) => (
                <button
                  key={f}
                  onClick={() => setFiltroTiempo(f)}
                  className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase italic transition-all whitespace-nowrap ${
                    filtroTiempo === f
                      ? "bg-slate-900 text-[#FFD200] shadow-md"
                      : "text-slate-400 hover:bg-slate-50"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {filtroMoto === "Todos" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-5 mb-10">
          <div className="xl:col-span-2 bg-slate-900 text-white p-8 rounded-[30px] shadow-2xl relative overflow-hidden">
            <div className="absolute top-[-20%] right-[-10%] w-32 h-32 bg-[#FFD200] blur-[50px] opacity-20"></div>
            <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-2">
              Ingreso Bruto
            </p>
            <p className="text-4xl font-black italic text-[#FFD200]">
              {formatearDinero(resumenGeneral.totalRecaudadoBruto)}
            </p>
            <p className="text-xs font-bold text-slate-500 mt-2">
              {resumenGeneral.totalServicios} servicios completados
            </p>
          </div>

          <div className="bg-white p-6 rounded-[30px] shadow-sm border border-slate-100">
            <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-2">
              Productos
            </p>
            <p className="text-2xl font-black italic text-slate-900">
              {formatearDinero(resumenGeneral.totalProductos)}
            </p>
            <p className="text-xs font-bold text-slate-500 mt-2">
              Valor de mercancía
            </p>
          </div>

          <div className="bg-white p-6 rounded-[30px] shadow-sm border border-slate-100">
            <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-2">
              Domicilios
            </p>
            <p className="text-2xl font-black italic text-[#D71920]">
              {formatearDinero(resumenGeneral.gananciaMotorizados)}
            </p>
            <p className="text-xs font-bold text-slate-500 mt-2">
              Costo logístico
            </p>
          </div>

          <div className="bg-white p-6 rounded-[30px] shadow-sm border border-slate-100">
            <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-2">
              Ticket promedio
            </p>
            <p className="text-2xl font-black italic text-blue-700">
              {formatearDinero(resumenGeneral.promedioTicket)}
            </p>
            <p className="text-xs font-bold text-slate-500 mt-2">
              Promedio por servicio
            </p>
          </div>
        </div>
      ) : (
        <div className="bg-blue-50 border border-blue-100 p-8 rounded-[35px] shadow-sm mb-10">
          <div className="flex items-center gap-4 mb-6 border-b border-blue-200 pb-4">
            <span className="text-4xl">🛵</span>
            <div>
              <h2 className="text-xl font-black text-blue-900 uppercase italic">
                Cuadre de Caja
              </h2>
              <p className="text-xs font-bold text-blue-700">
                {motorizados.find((m) => m.id === filtroMoto)?.nombre || filtroMoto} ·{" "}
                {filtroTiempo.toLowerCase()} · {pedidosMostrados.length} viajes
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-blue-50">
              <p className="text-[9px] font-black uppercase text-slate-400">
                Total Viajes
              </p>
              <p className="text-2xl font-black text-slate-800">
                {pedidosMostrados.length}
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl shadow-sm border border-blue-50">
              <p className="text-[9px] font-black uppercase text-slate-400">
                Su Ganancia
              </p>
              <p className="text-2xl font-black text-[#25D366]">
                {formatearDinero(resumenGeneral.gananciaMotorizados)}
              </p>
            </div>

            <div className="bg-blue-900 p-5 rounded-2xl shadow-md border border-blue-800 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-blue-500 blur-[20px] opacity-30"></div>
              <p className="text-[9px] font-black uppercase text-blue-300">
                Transferencias
              </p>
              <p className="text-2xl font-black text-white">
                {formatearDinero(resumenGeneral.transferenciasBanco)}
              </p>
              <p className="text-[8px] text-blue-400 mt-1 uppercase font-bold">
                Ya en banco
              </p>
            </div>

            <div className="bg-[#D71920] p-5 rounded-2xl shadow-md border border-red-900 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-red-500 blur-[20px] opacity-50"></div>
              <p className="text-[9px] font-black uppercase text-red-200">
                Debe entregar
              </p>
              <p className="text-2xl font-black text-white">
                {formatearDinero(resumenGeneral.efectivoEnManoMoto)}
              </p>
              <p className="text-[8px] text-red-200 mt-1 uppercase font-bold">
                Efectivo de productos
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white p-6 md:p-8 rounded-[35px] shadow-sm border border-slate-100">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-100 pb-4 mb-6 gap-4">
          <div>
            <h2 className="text-sm font-black text-slate-900 uppercase italic tracking-widest">
              {filtroMoto === "Todos"
                ? "Auditoría Global de Entregas"
                : `Historial de Entregas de ${
                    motorizados.find((m) => m.id === filtroMoto)?.nombre || filtroMoto
                  }`}
            </h2>
            <p className="text-[11px] text-slate-400 font-bold mt-1">
              Revisión de órdenes finalizadas y cuadre operativo.
            </p>
          </div>

          <button
            onClick={exportarExcel}
            className="bg-[#25D366] text-white px-5 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-transform flex items-center gap-2 shadow-sm w-full sm:w-auto justify-center"
          >
            <span>📊</span>
            {filtroMoto === "Todos" ? "Descargar Excel General" : "Descargar Cuadre"}
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="py-3 px-2 text-[10px] font-black uppercase text-slate-400 tracking-widest">
                  Orden
                </th>
                <th className="py-3 px-2 text-[10px] font-black uppercase text-slate-400 tracking-widest">
                  Fecha/Hora
                </th>
                <th className="py-3 px-2 text-[10px] font-black uppercase text-slate-400 tracking-widest">
                  Cliente y destino
                </th>
                {filtroMoto === "Todos" && (
                  <th className="py-3 px-2 text-[10px] font-black uppercase text-slate-400 tracking-widest">
                    Motorizado
                  </th>
                )}
                <th className="py-3 px-2 text-[10px] font-black uppercase text-slate-400 tracking-widest text-right">
                  Productos
                </th>
                <th className="py-3 px-2 text-[10px] font-black uppercase text-slate-400 tracking-widest text-right">
                  Domicilio
                </th>
                <th className="py-3 px-2 text-[10px] font-black uppercase text-slate-400 tracking-widest text-right">
                  Total
                </th>
              </tr>
            </thead>

            <tbody>
              {pedidosMostrados.length === 0 ? (
                <tr>
                  <td
                    colSpan={filtroMoto === "Todos" ? 7 : 6}
                    className="text-center py-10 text-xs font-bold text-slate-400 italic"
                  >
                    No hay viajes registrados con este filtro.
                  </td>
                </tr>
              ) : (
                pedidosMostrados.map((p) => (
                  <tr
                    key={p.id}
                    className="border-b border-slate-50 hover:bg-slate-50 transition-colors"
                  >
                    <td className="py-4 px-2">
                      <span className="bg-slate-100 text-slate-900 px-2 py-1 rounded text-[10px] font-black uppercase italic">
                        #{p.id.slice(-5)}
                      </span>
                    </td>

                    <td className="py-4 px-2 text-xs font-bold text-slate-500">
                      {formatearFecha(obtenerFechaPedido(p))}
                    </td>

                    <td className="py-4 px-2">
                      <p className="font-black text-xs text-slate-800 uppercase line-clamp-1">
                        {p.cliente || "Sin nombre"}
                      </p>
                      <p className="text-[10px] font-bold text-slate-400 line-clamp-1 max-w-[220px]">
                        {p.direccion || "Sin dirección"} ({p.barrio || "Sin barrio"})
                      </p>
                    </td>

                    {filtroMoto === "Todos" && (
                      <td className="py-4 px-2 text-xs font-black text-orange-600 uppercase italic">
                        {obtenerNombreMotoPedido(p)}
                      </td>
                    )}

                    <td className="py-4 px-2 text-right">
                      <p className="font-black text-sm text-slate-900">
                        {formatearDinero(obtenerValorProductosPedido(p))}
                      </p>
                      <div className="flex justify-end mt-1">
                        <span
                          className={`text-[8px] font-black uppercase px-2 py-0.5 rounded ${
                            String(p.metodoPago || "").toLowerCase() === "transferencia"
                              ? "bg-blue-100 text-blue-600"
                              : "bg-green-100 text-green-600"
                          }`}
                        >
                          {p.metodoPago || "N/A"}
                        </span>
                      </div>
                    </td>

                    <td className="py-4 px-2 text-right">
                      <p className="font-black text-sm text-[#D71920]">
                        {formatearDinero(obtenerCostoDomicilioPedido(p))}
                      </p>
                    </td>

                    <td className="py-4 px-2 text-right">
                      <p className="font-black text-sm text-slate-900">
                        {formatearDinero(obtenerTotalCobradoPedido(p))}
                      </p>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}