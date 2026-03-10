import Link from 'next/link';

export default function PaginaNosotros() {
  const valores = [
    { id: 1, titulo: "Inmediatez", desc: "No caminamos, corremos. En Pamplona cada segundo cuenta.", icono: "⚡" },
    { id: 2, titulo: "Honestidad", desc: "Precios claros y manejo impecable de tus productos y dinero.", icono: "🤝" },
    { id: 3, titulo: "Compromiso Local", desc: "Apoyamos al comercio pamplonés impulsando sus ventas.", icono: "🏛️" },
    { id: 4, titulo: "Seguridad", desc: "Personal verificado para que tu pedido llegue sano y salvo.", icono: "🛡️" },
  ];

  const stats = [
    { cifra: "100%", etiqueta: "Confiables" },
    { cifra: "16h", etiqueta: "Al día (8am-12am)" },
    { cifra: "+1k", etiqueta: "Entregas" },
    { cifra: "0", etiqueta: "Excusas" },
  ];

  return (
    <main className="min-h-screen bg-white">
      {/* 1. HERO INMERSIVO */}
      <section className="relative h-[80vh] flex items-center justify-center overflow-hidden bg-gray-950">
        <div className="absolute inset-0 opacity-40">
           {/* Aquí podrías poner una foto de Pamplona de fondo */}
           <div className="w-full h-full bg-gradient-to-b from-[#D71920]/20 to-gray-950"></div>
        </div>
        
        <div className="relative z-10 text-center px-4">
          <span className="bg-[#FFD200] text-gray-950 px-6 py-2 rounded-full font-black uppercase text-xs tracking-widest mb-6 inline-block">
            Establecidos en Pamplona
          </span>
          <h1 className="text-6xl md:text-9xl font-black text-white italic uppercase leading-none tracking-tighter">
            MÁS QUE <br/> <span className="text-[#D71920]">LOGÍSTICA</span>
          </h1>
          <p className="mt-8 text-gray-300 text-xl md:text-2xl font-bold max-w-2xl mx-auto italic leading-relaxed">
            Nacimos para romper las barreras entre el comercio y tu hogar. 100% Confiables.
          </p>
        </div>
        
        {/* Decoración flotante */}
        <div className="absolute -bottom-10 left-0 w-full h-32 bg-gradient-to-t from-white to-transparent"></div>
      </section>

      {/* 2. NUESTRA HISTORIA (Storytelling) */}
      <section className="py-24 px-6 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row gap-16 items-center">
          <div className="flex-1">
            <h2 className="text-4xl md:text-6xl font-black text-gray-950 italic uppercase mb-8 leading-none">
              ¿CÓMO <span className="text-[#D71920]">EMPEZÓ</span> TODO?
            </h2>
            <div className="space-y-6 text-gray-600 font-bold text-lg leading-relaxed">
              <p>
                En las calles empinadas y el frío acogedor de nuestra querida <span className="text-gray-950 underline decoration-[#FFD200] decoration-4">Pamplona</span>, identificamos una necesidad: la falta de una conexión real y honesta entre los negocios locales y los ciudadanos que necesitaban soluciones inmediatas.
              </p>
              <p>
                Así nació <span className="text-gray-950 uppercase italic">Domicilios al Instante</span>. No como una simple empresa de envíos, sino como un puente de confianza. Empezamos con un solo objetivo: que ningún pamplonés tuviera que salir de su casa para obtener lo que necesita, desde una pizza hasta el pago de su recibo de luz.
              </p>
            </div>
          </div>
          <div className="flex-1 bg-gray-100 rounded-[60px] aspect-square flex items-center justify-center text-[150px] shadow-inner relative overflow-hidden">
            📦
            <div className="absolute top-0 right-0 p-10 bg-[#FFD200] rounded-bl-[60px] font-black italic text-2xl">
              2026
            </div>
          </div>
        </div>
      </section>

      {/* 3. CONTADOR DE ÉXITO (Stats) */}
      <section className="py-20 bg-gray-950">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-12 text-center">
          {stats.map((stat, idx) => (
            <div key={idx} className="group">
              <p className="text-[#FFD200] text-5xl md:text-7xl font-black italic mb-2 group-hover:scale-110 transition-transform">{stat.cifra}</p>
              <p className="text-gray-400 font-black uppercase text-xs tracking-[0.3em]">{stat.etiqueta}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. MISIÓN, VISIÓN Y MANIFIESTO (Cards Pro) */}
      <section className="py-32 px-6 bg-gray-50">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="bg-white p-12 rounded-[50px] shadow-2xl border-b-8 border-[#D71920]">
            <h3 className="text-3xl font-black italic uppercase mb-6 text-gray-950">Misión</h3>
            <p className="text-gray-600 font-bold leading-relaxed italic text-sm">
              Potenciar el ecosistema comercial de Pamplona mediante una red logística impecable, garantizando que la distancia nunca sea un obstáculo para el bienestar de nuestra comunidad.
            </p>
          </div>
          <div className="bg-white p-12 rounded-[50px] shadow-2xl border-b-8 border-[#FFD200]">
            <h3 className="text-3xl font-black italic uppercase mb-6 text-gray-950">Visión</h3>
            <p className="text-gray-600 font-bold leading-relaxed italic text-sm">
              Convertirnos en la aplicación nativa de cada pamplonés para 2030, siendo el estándar de oro en envíos de última milla y servicios de asistencia personal en la región.
            </p>
          </div>
          <div className="bg-gray-950 p-12 rounded-[50px] shadow-2xl text-white">
            <h3 className="text-3xl font-black italic uppercase mb-6 text-[#FFD200]">Manifiesto</h3>
            <p className="text-gray-400 font-bold leading-relaxed italic text-sm">
              Creemos en la puntualidad como una forma de respeto. Creemos que la tecnología debe ser simple. Pero sobre todo, creemos en nuestra gente de Pamplona.
            </p>
          </div>
        </div>
      </section>

      {/* 5. VALORES (Grid Dinámico) */}
      <section className="py-24 px-6 max-w-7xl mx-auto text-center">
        <h2 className="text-4xl font-black uppercase italic mb-16">Lo que nos hace <span className="text-[#D71920]">Diferentes</span></h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {valores.map(v => (
            <div key={v.id} className="p-8 bg-white rounded-[40px] border-2 border-gray-100 hover:border-[#FFD200] transition-all hover:-translate-y-2">
              <span className="text-5xl block mb-6">{v.icono}</span>
              <h4 className="font-black uppercase italic text-gray-900 mb-2">{v.titulo}</h4>
              <p className="text-gray-500 font-bold text-xs">{v.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. FAQ - PREGUNTAS FRECUENTES (Acordeón Visual) */}
      <section className="py-24 px-6 bg-gray-950 text-white">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-4xl font-black uppercase italic mb-12 text-center text-[#FFD200]">Preguntas Frecuentes</h2>
          <div className="space-y-4">
            <details className="group bg-white/5 rounded-3xl p-6 border border-white/10 open:bg-[#D71920] transition-all cursor-pointer">
              <summary className="font-black uppercase italic flex justify-between items-center outline-none">
                ¿Cuál es el horario de atención?
                <span className="text-[#FFD200] group-open:text-white">+</span>
              </summary>
              <p className="mt-4 font-bold text-gray-400 group-open:text-white/80">
                Operamos todos los días, incluyendo festivos, desde las 8:00 AM hasta las 12:00 AM medianoche.
              </p>
            </details>
            <details className="group bg-white/5 rounded-3xl p-6 border border-white/10 open:bg-[#D71920] transition-all cursor-pointer">
              <summary className="font-black uppercase italic flex justify-between items-center outline-none">
                ¿Hacen mandados fuera de Pamplona?
                <span className="text-[#FFD200] group-open:text-white">+</span>
              </summary>
              <p className="mt-4 font-bold text-gray-400 group-open:text-white/80">
                Actualmente nos enfocamos en el casco urbano de Pamplona para garantizar la inmediatez de 10 a 20 minutos.
              </p>
            </details>
            <details className="group bg-white/5 rounded-3xl p-6 border border-white/10 open:bg-[#D71920] transition-all cursor-pointer">
              <summary className="font-black uppercase italic flex justify-between items-center outline-none">
                ¿Qué medios de pago aceptan?
                <span className="text-[#FFD200] group-open:text-white">+</span>
              </summary>
              <p className="mt-4 font-bold text-gray-400 group-open:text-white/80">
                Aceptamos Efectivo, Nequi, Daviplata, Bancolombia y Tarjetas de Crédito/Débito.
              </p>
            </details>
          </div>
        </div>
      </section>

      {/* 7. CTA FINAL (Llamado a la acción) */}
      <section className="py-32 bg-[#FFD200] text-center px-4">
        <h2 className="text-5xl md:text-7xl font-black text-gray-950 italic uppercase leading-none mb-8">
          ¿DÓNDE QUIERES <br/> <span className="text-[#D71920]">TU PEDIDO?</span>
        </h2>
        <Link 
          href="https://wa.me/573144172061"
          className="bg-gray-950 text-white px-12 py-6 rounded-full font-black text-2xl italic uppercase hover:scale-110 transition-transform inline-block shadow-2xl"
        >
          CONTACTAR AHORA 🛵
        </Link>
      </section>
    </main>
  );
}