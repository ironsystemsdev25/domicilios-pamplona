import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-[#0f0f0f] text-white pt-10 md:pt-14 pb-6 border-t-4 border-[#FFD200]">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        {/* CABECERA COMPACTA */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 pb-8 border-b border-white/10">
          <div>
            <p className="font-black text-2xl md:text-3xl italic tracking-tighter text-[#FFD200] uppercase leading-none">
              Domicilios <span className="text-white">Al Instante</span>
            </p>
            <p className="text-gray-400 font-bold text-[10px] tracking-[0.25em] mt-2 uppercase">
              Pamplona • Norte de Santander
            </p>
            <p className="text-white font-black italic text-sm md:text-base mt-3">
              Pamplona se mueve con Correcaminos.
            </p>
          </div>

          <div className="w-full lg:w-auto">
            <Link
              href="/tiendas"
              className="inline-flex items-center justify-center bg-[#D71920] px-6 py-3 rounded-2xl font-black italic text-xs uppercase hover:bg-white hover:text-[#D71920] transition shadow-lg w-full sm:w-auto"
            >
              Pedir ahora ➔
            </Link>
          </div>
        </div>

        {/* CUERPO COMPACTO */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 py-8">
          {/* SERVICIOS */}
          <div>
            <h4 className="text-sm font-black uppercase italic mb-4 text-white">
              Servicios
            </h4>
            <ul className="space-y-2 text-gray-400 font-bold text-sm">
              <li>Entrega de restaurantes</li>
              <li>Mandados personales</li>
              <li>Compras rápidas</li>
              <li>Vuelta urbana inmediata</li>
            </ul>
          </div>

          {/* EMPRESA */}
          <div>
            <h4 className="text-sm font-black uppercase italic mb-4 text-white">
              Empresa
            </h4>
            <ul className="space-y-2 text-gray-400 font-bold text-sm">
              <li>
                <Link href="/nosotros" className="hover:text-white transition">
                  Quiénes somos
                </Link>
              </li>
              <li>
                <Link href="/contacto" className="hover:text-white transition">
                  Contacto
                </Link>
              </li>
              <li>
                <Link href="/tiendas" className="hover:text-white transition">
                  Aliados y tiendas
                </Link>
              </li>
              <li>
                <Link href="/servicios" className="hover:text-white transition">
                  Cómo funciona
                </Link>
              </li>
            </ul>
          </div>

          {/* CONTACTO */}
          <div>
            <h4 className="text-sm font-black uppercase italic mb-4 text-white">
              Contacto
            </h4>
            <div className="space-y-3 text-sm">
              <p className="text-gray-400 font-bold">
                <span className="text-white">Ubicación:</span> Pamplona, Norte de Santander
              </p>
              <p className="text-gray-400 font-bold">
                <span className="text-white">Cobertura:</span> casco urbano
              </p>
              <p className="text-gray-400 font-bold">
                <span className="text-white">Horario:</span> 8:00 AM - 12:00 AM
              </p>
              <p className="text-gray-400 font-bold">
                <span className="text-white">WhatsApp:</span> 3144172061
              </p>
            </div>
          </div>

          {/* PAGOS */}
          <div>
            <h4 className="text-sm font-black uppercase italic mb-4 text-white">
              Medios de pago
            </h4>
            <div className="flex flex-wrap gap-2 mb-4">
              {[
                "Efectivo",
                "Transferencia",
                "Nequi",
                "Daviplata",
                "Bancolombia",
              ].map((pago) => (
                <span
                  key={pago}
                  className="bg-white/10 border border-white/10 px-3 py-2 rounded-xl text-[10px] font-black uppercase text-gray-300"
                >
                  {pago}
                </span>
              ))}
            </div>

            <div className="bg-[#D71920]/15 p-3 rounded-2xl border border-[#D71920]/30">
              <p className="text-[#FFD200] font-black text-[10px] uppercase tracking-[0.18em]">
                Atención rápida • pago seguro
              </p>
            </div>
          </div>
        </div>

        {/* LÍNEA FINAL */}
        <div className="border-t border-white/10 pt-5 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-gray-500 text-[9px] font-black uppercase tracking-[0.2em] text-center md:text-left leading-relaxed">
            © 2026 Domicilios al Instante Pamplona. Todos los derechos reservados.
          </p>

          <div className="flex gap-3">
            <a
              href="#"
              className="w-9 h-9 bg-white/5 rounded-full flex items-center justify-center hover:bg-[#D71920] transition border border-white/5 font-black text-xs italic"
            >
              f
            </a>
            <a
              href="#"
              className="w-9 h-9 bg-white/5 rounded-full flex items-center justify-center hover:bg-[#D71920] transition border border-white/5 font-black text-xs italic"
            >
              ig
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}