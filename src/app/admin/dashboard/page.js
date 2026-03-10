"use client";
import { useEffect, useMemo, useState } from "react";
import { auth, db } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { collection, onSnapshot } from "firebase/firestore";

export default function DashboardCRM() {
  const router = useRouter();

  const [pedidos, setPedidos] = useState([]);
  const [motorizados, setMotorizados] = useState([]);
  const [tiendas, setTiendas] = useState([]);

  useEffect(() => {
    const unsubPedidos = onSnapshot(collection(db, "pedidos"), (snap) => {
      setPedidos(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    const unsubMotos = onSnapshot(collection(db, "motorizados"), (snap) => {
      setMotorizados(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    const unsubTiendas = onSnapshot(collection(db, "tiendas"), (snap) => {
      setTiendas(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    return () => {
      unsubPedidos();
      unsubMotos();
      unsubTiendas();
    };
  }, []);

  const resumen = useMemo(() => {
    return {
      porConfirmar: pedidos.filter((p) => p.estado === "Por Confirmar").length,
      enCamino: pedidos.filter((p) => p.estado === "En Camino").length,
      entregados: pedidos.filter((p) => p.estado === "Entregado").length,
      totalTiendas: tiendas.length,
      totalMotorizados: motorizados.length,
    };
  }, [pedidos, tiendas, motorizados]);

  const acciones = [
    {
      titulo: "Pedidos",
      texto:
        "Confirma órdenes, asigna repartidores, envía tickets y controla la operación.",
      href: "/admin/pedidos",
      color: "from-red-600 to-red-500",
      icono: "🛵",
    },
    {
      titulo: "Motorizados",
      texto:
        "Administra tu equipo de reparto, números de contacto y disponibilidad.",
      href: "/admin/motorizados",
      color: "from-slate-900 to-slate-700",
      icono: "👥",
    },
    {
      titulo: "Aliados",
      texto:
        "Registra tiendas, categorías, logos y menús para la vitrina pública.",
      href: "/admin/aliados",
      color: "from-amber-500 to-yellow-400",
      icono: "🏪",
    },
    {
      titulo: "Promociones",
      texto:
        "Actualiza el flyer principal y destaca promociones del día.",
      href: "/admin/promociones",
      color: "from-pink-600 to-rose-500",
      icono: "🖼️",
    },
    {
      titulo: "Balance",
      texto:
        "Revisa ingresos, domicilios, efectivo, transferencias y cuadre diario.",
      href: "/admin/balance",
      color: "from-blue-600 to-cyan-500",
      icono: "📈",
    },
  ];

  const cerrarSesion = async () => {
    await signOut(auth);
    router.push("/admin");
  };

  return (
    <main className="min-h-screen bg-[#F4F7FE] font-sans text-slate-900">
      <div className="max-w-7xl mx-auto space-y-6 md:space-y-8">
        <section className="bg-white rounded-[24px] md:rounded-[40px] p-5 md:p-8 shadow-xl border border-slate-100 overflow-hidden relative">
          <div className="absolute top-0 right-0 w-48 h-48 bg-[#D71920] opacity-[0.05] blur-[90px] rounded-full"></div>
          <div className="absolute bottom-0 left-0 w-40 h-40 bg-[#FFD200] opacity-[0.08] blur-[80px] rounded-full"></div>

          <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-3xl">
              <p className="text-[11px] font-black uppercase tracking-[0.25em] text-[#D71920]">
                Bienvenido
              </p>
              <h1 className="text-2xl sm:text-3xl md:text-5xl font-black italic uppercase tracking-tight mt-2 leading-tight">
                A la <span className="text-[#D71920]">mente</span> de Correcaminos
              </h1>
              <p className="text-slate-500 font-bold text-sm md:text-base mt-4 max-w-2xl">
                Desde aquí controlas pedidos, motorizados, aliados, promociones y balance.
                Este panel es el centro de mando de la empresa: organiza, despacha,
                confirma y supervisa toda la operación.
              </p>
            </div>

            <button
              onClick={cerrarSesion}
              className="bg-slate-950 text-white px-6 py-4 rounded-2xl font-black uppercase text-[11px] italic shadow-lg hover:bg-[#D71920] transition-all w-full lg:w-auto"
            >
              Salir del panel 🔒
            </button>
          </div>
        </section>

        <section className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3 md:gap-4">
          <div className="bg-white p-4 md:p-5 rounded-[22px] md:rounded-[24px] shadow-sm border border-slate-100">
            <p className="text-[10px] font-black uppercase text-slate-400">Por confirmar</p>
            <p className="text-2xl font-black text-amber-600 mt-1">{resumen.porConfirmar}</p>
          </div>

          <div className="bg-white p-4 md:p-5 rounded-[22px] md:rounded-[24px] shadow-sm border border-slate-100">
            <p className="text-[10px] font-black uppercase text-slate-400">En camino</p>
            <p className="text-2xl font-black text-blue-600 mt-1">{resumen.enCamino}</p>
          </div>

          <div className="bg-white p-4 md:p-5 rounded-[22px] md:rounded-[24px] shadow-sm border border-slate-100">
            <p className="text-[10px] font-black uppercase text-slate-400">Entregados</p>
            <p className="text-2xl font-black text-emerald-600 mt-1">{resumen.entregados}</p>
          </div>

          <div className="bg-white p-4 md:p-5 rounded-[22px] md:rounded-[24px] shadow-sm border border-slate-100">
            <p className="text-[10px] font-black uppercase text-slate-400">Aliados</p>
            <p className="text-2xl font-black text-[#D71920] mt-1">{resumen.totalTiendas}</p>
          </div>

          <div className="bg-white p-4 md:p-5 rounded-[22px] md:rounded-[24px] shadow-sm border border-slate-100">
            <p className="text-[10px] font-black uppercase text-slate-400">Motorizados</p>
            <p className="text-2xl font-black text-slate-900 mt-1">{resumen.totalMotorizados}</p>
          </div>
        </section>

        <section className="bg-white rounded-[24px] md:rounded-[36px] p-5 md:p-8 shadow-sm border border-slate-100">
          <div className="mb-6">
            <p className="text-[11px] font-black uppercase tracking-[0.25em] text-slate-400">
              Cómo usar este panel
            </p>
            <h2 className="text-xl md:text-3xl font-black italic uppercase tracking-tight mt-2">
              Centro de control operativo
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-5">
            {acciones.map((item) => (
              <button
                key={item.titulo}
                onClick={() => router.push(item.href)}
                className="text-left rounded-[22px] md:rounded-[26px] overflow-hidden shadow-sm border border-slate-100 bg-white hover:-translate-y-1 hover:shadow-xl transition-all"
              >
                <div className={`bg-gradient-to-r ${item.color} p-5 text-white`}>
                  <div className="flex items-center justify-between gap-3">
                    <div className="text-3xl">{item.icono}</div>
                    <span className="text-[10px] font-black uppercase tracking-widest bg-white/15 px-3 py-1 rounded-full">
                      Abrir módulo
                    </span>
                  </div>
                  <h3 className="text-xl font-black italic uppercase mt-4">
                    {item.titulo}
                  </h3>
                </div>

                <div className="p-5">
                  <p className="text-sm font-bold text-slate-500 leading-relaxed">
                    {item.texto}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-2 gap-5 md:gap-6">
          <div className="bg-slate-900 text-white rounded-[24px] md:rounded-[28px] p-5 md:p-8 shadow-xl overflow-hidden relative">
            <div className="absolute top-0 right-0 w-28 h-28 bg-[#FFD200] blur-[40px] opacity-20 rounded-full"></div>
            <p className="text-[11px] font-black uppercase tracking-[0.25em] text-slate-400">
              Prioridad del día
            </p>
            <h3 className="text-2xl font-black italic uppercase mt-3 leading-tight">
              Primero revisa
              <br />
              los pedidos pendientes
            </h3>
            <p className="text-slate-400 font-bold text-sm mt-4 max-w-md">
              Si hay pedidos por confirmar, entra primero a la sección de pedidos
              para evitar retrasos y mejorar el tiempo de respuesta al cliente.
            </p>
            <button
              onClick={() => router.push("/admin/pedidos")}
              className="mt-6 bg-[#D71920] text-white px-6 py-4 rounded-2xl font-black uppercase text-[11px] italic"
            >
              Ir a pedidos ➔
            </button>
          </div>

          <div className="bg-white rounded-[24px] md:rounded-[28px] p-5 md:p-8 shadow-sm border border-slate-100">
            <p className="text-[11px] font-black uppercase tracking-[0.25em] text-slate-400">
              Guía rápida
            </p>
            <h3 className="text-2xl font-black italic uppercase mt-3 leading-tight">
              Flujo ideal
              <br />
              de trabajo
            </h3>

            <div className="mt-5 space-y-4">
              <div className="flex gap-4">
                <span className="w-8 h-8 rounded-full bg-amber-100 text-amber-700 font-black flex items-center justify-center text-sm">
                  1
                </span>
                <p className="text-sm font-bold text-slate-500">
                  Revisa pedidos nuevos y valida pago, dirección y tiendas.
                </p>
              </div>

              <div className="flex gap-4">
                <span className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-black flex items-center justify-center text-sm">
                  2
                </span>
                <p className="text-sm font-bold text-slate-500">
                  Asigna un motorizado y envía ticket al cliente y al repartidor.
                </p>
              </div>

              <div className="flex gap-4">
                <span className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 font-black flex items-center justify-center text-sm">
                  3
                </span>
                <p className="text-sm font-bold text-slate-500">
                  Cuando se entregue, revisa balance y cuadre para cerrar la operación.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}