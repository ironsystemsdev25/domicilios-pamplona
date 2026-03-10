export default function Nosotros() {
  return (
    <section id="nosotros" className="py-24 bg-[#FFF5F5] overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center gap-16">
        <div className="flex-1 relative">
          <div className="w-full aspect-square bg-white rounded-[40px] shadow-inner flex items-center justify-center text-[150px] relative z-10 border-8 border-white">
            🛵
          </div>
          <div className="absolute -top-10 -left-10 w-40 h-40 bg-[#FFD200] rounded-full blur-3xl opacity-30"></div>
          <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-[#D71920] rounded-full blur-3xl opacity-20"></div>
        </div>

        <div className="flex-1 text-center md:text-left">
          <span className="text-[#D71920] font-black uppercase tracking-[0.2em] text-sm mb-4 block">100% Confiables en Pamplona</span>
          <h2 className="text-4xl md:text-6xl font-black text-gray-900 italic uppercase leading-none mb-8">
            DOMICILIOS <br/> <span className="text-[#D71920]">AL INSTANTE</span>
          </h2>
          <p className="text-gray-600 text-lg font-medium leading-relaxed mb-8">
            Somos la solución logística líder en Pamplona. Nacimos para conectar a los pamploneses con sus comercios favoritos de forma rápida y segura.
          </p>
          
          <div className="grid grid-cols-2 gap-6 border-t border-red-100 pt-8 text-sm">
            <div>
              <p className="font-black text-gray-900 uppercase italic">Horario Global</p>
              <p className="text-[#D71920] font-bold">8:00 AM - 12:00 AM</p>
            </div>
            <div>
              <p className="font-black text-gray-900 uppercase italic">Ubicación</p>
              <p className="text-gray-500 font-bold">Pamplona, Colombia</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}