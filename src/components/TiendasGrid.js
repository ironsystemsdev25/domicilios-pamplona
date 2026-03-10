import Link from "next/link";

export default function TiendasGrid() {
  const bloques = [
    {
      id: 1,
      titulo: "Cobertura urbana inmediata",
      descripcion:
        "Operamos en Pamplona y atendemos domicilios y mandados dentro del casco urbano con respuesta rápida y coordinación directa.",
      icono: "📍",
      detalle: "Pamplona, Norte de Santander",
      color: "from-red-50 to-white",
      borde: "border-red-100",
      badge: "Cobertura local",
    },
    {
      id: 2,
      titulo: "Pedidos multi-tienda",
      descripcion:
        "Tus clientes pueden pedir productos de una o varias tiendas en una sola orden, y el sistema calcula el recorrido para organizar la entrega.",
      icono: "🛒",
      detalle: "Más flexibilidad por pedido",
      color: "from-amber-50 to-white",
      borde: "border-amber-100",
      badge: "Más ventas",
    },
    {
      id: 3,
      titulo: "Operación por WhatsApp",
      descripcion:
        "La comunicación con cliente, secretaria y motorizado se apoya en tickets y mensajes rápidos para confirmar, despachar y entregar.",
      icono: "💬",
      detalle: "Atención clara y directa",
      color: "from-green-50 to-white",
      borde: "border-green-100",
      badge: "Atención humana",
    },
    {
      id: 4,
      titulo: "Mandados personalizados",
      descripcion:
        "No solo llevamos comida. También resolvemos compras, vueltas urgentes, encargos y necesidades especiales dentro de la ciudad.",
      icono: "🛵",
      detalle: "Servicio flexible y real",
      color: "from-blue-50 to-white",
      borde: "border-blue-100",
      badge: "Más que domicilios",
    },
    {
      id: 5,
      titulo: "Pagos cómodos",
      descripcion:
        "Trabajamos con efectivo y transferencias para adaptarnos al cliente y facilitar tanto la entrega como el control operativo interno.",
      icono: "💳",
      detalle: "Efectivo + transferencia",
      color: "from-purple-50 to-white",
      borde: "border-purple-100",
      badge: "Pago flexible",
    },
    {
      id: 6,
      titulo: "Control administrativo",
      descripcion:
        "La empresa gestiona pedidos, motorizados, aliados, promociones y balance desde un panel central que ordena toda la operación.",
      icono: "🧠",
      detalle: "Centro de mando interno",
      color: "from-slate-100 to-white",
      borde: "border-slate-200",
      badge: "Operación profesional",
    },
  ];

  return (
    <section className="py-20 md:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="text-center max-w-4xl mx-auto mb-14 md:mb-16">
          <p className="text-[#D71920] text-[11px] font-black uppercase tracking-[0.28em] mb-3">
            Domicilios al Instante
          </p>

          <h2 className="text-3xl md:text-5xl font-black text-slate-900 italic uppercase tracking-tight leading-tight">
            Mucho más que
            <span className="text-[#D71920]"> un domicilio</span>
          </h2>

          <p className="text-slate-500 font-bold text-sm md:text-lg mt-5 leading-relaxed">
            Somos una operación urbana pensada para mover pedidos, resolver mandados,
            conectar aliados y dar respuesta rápida en Pamplona con apoyo humano,
            tecnología y control operativo real.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 md:gap-8">
          {bloques.map((bloque) => (
            <div
              key={bloque.id}
              className={`group rounded-[28px] md:rounded-[34px] p-6 md:p-7 border ${bloque.borde} bg-gradient-to-b ${bloque.color} shadow-[0_12px_35px_rgba(0,0,0,0.05)] hover:shadow-[0_20px_45px_rgba(0,0,0,0.08)] transition-all duration-300 hover:-translate-y-1`}
            >
              <div className="flex items-start justify-between gap-4 mb-6">
                <div className="w-16 h-16 rounded-2xl bg-white shadow-sm border border-white flex items-center justify-center text-3xl group-hover:scale-105 transition-transform">
                  {bloque.icono}
                </div>

                <span className="text-[10px] font-black uppercase px-3 py-1.5 rounded-full bg-white text-slate-600 border border-slate-100">
                  {bloque.badge}
                </span>
              </div>

              <h3 className="text-xl md:text-2xl font-black text-slate-900 italic uppercase tracking-tight leading-tight mb-3">
                {bloque.titulo}
              </h3>

              <p className="text-slate-500 font-bold text-sm leading-relaxed mb-5">
                {bloque.descripcion}
              </p>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <span className="text-[11px] font-black uppercase tracking-wider text-[#D71920]">
                  {bloque.detalle}
                </span>
                <span className="text-slate-300 text-xl">➜</span>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-14 md:mt-16 bg-[#0f172a] rounded-[30px] md:rounded-[40px] p-8 md:p-10 text-white shadow-[0_20px_50px_rgba(0,0,0,0.18)] overflow-hidden relative">
          <div className="absolute top-0 right-0 w-40 h-40 bg-[#D71920] opacity-20 blur-[80px] rounded-full"></div>
          <div className="absolute bottom-0 left-0 w-40 h-40 bg-[#FFD200] opacity-20 blur-[80px] rounded-full"></div>

          <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="max-w-3xl">
              <p className="text-[#FFD200] text-[11px] font-black uppercase tracking-[0.28em] mb-3">
                Correcaminos en acción
              </p>

              <h3 className="text-2xl md:text-4xl font-black italic uppercase tracking-tight leading-tight">
                Rapidez, confianza y operación real
              </h3>

              <p className="text-slate-300 font-bold text-sm md:text-base mt-4 leading-relaxed">
                No solo entregamos productos. Organizamos una experiencia completa:
                cliente, secretaria, aliados y motorizados conectados en un mismo flujo
                para que el servicio sea más rápido, más claro y más profesional.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
              <Link
                href="/tiendas"
                className="inline-flex items-center justify-center bg-[#D71920] text-white px-6 py-4 rounded-2xl font-black uppercase italic text-sm hover:scale-[1.02] transition-all"
              >
                Ver tiendas ➔
              </Link>

              <Link
                href="/servicios"
                className="inline-flex items-center justify-center bg-white text-slate-900 px-6 py-4 rounded-2xl font-black uppercase italic text-sm hover:bg-[#FFD200] transition-all"
              >
                Cómo funciona
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}