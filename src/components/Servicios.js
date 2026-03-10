import Link from 'next/link';

export default function Servicios() {
  const serviciosExtra = [
    { 
      id: 1, 
      titulo: "Mandados Express", 
      desc: "¿Olvidaste algo o necesitas un favor especial? Nosotros vamos por ti.", 
      icono: "📦",
      color: "bg-blue-50" 
    },
    { 
      id: 2, 
      titulo: "Pago de Recibos", 
      desc: "Envíanos la foto de tu recibo y nosotros hacemos la fila por ti.", 
      icono: "🧾",
      color: "bg-green-50" 
    },
    { 
      id: 3, 
      titulo: "Servicios Especiales", 
      desc: "Alquiler de equipos y logística personalizada gestionada desde el dashboard.", 
      icono: "🛠️",
      color: "bg-yellow-50" 
    }
  ];

  return (
    <section id="servicios" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-6xl font-black text-gray-900 italic uppercase">
            Más que <span className="text-[#D71920]">Domicilios</span>
          </h2>
          <div className="w-24 h-2 bg-[#FFD200] mx-auto mt-4 rounded-full"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {serviciosExtra.map((ser) => (
            <div key={ser.id} className="group relative overflow-hidden rounded-3xl p-8 border border-gray-100 shadow-2xl hover:shadow-red-100 transition-all duration-500 hover:-translate-y-2 bg-white">
              <div className={`${ser.color} w-20 h-20 rounded-2xl flex items-center justify-center text-5xl mb-6 group-hover:rotate-12 transition-transform`}>
                {ser.icono}
              </div>
              <h3 className="text-2xl font-black text-gray-900 uppercase italic mb-4">{ser.titulo}</h3>
              <p className="text-gray-500 font-medium leading-relaxed mb-6">{ser.desc}</p>
              <button className="text-[#D71920] font-black uppercase italic flex items-center gap-2 group-hover:gap-4 transition-all">
                SOLICITAR AHORA ➔
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}