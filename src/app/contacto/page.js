export default function PaginaContacto() {
  return (
    <main className="min-h-screen pt-20 bg-gray-50 text-center">
      <div className="max-w-4xl mx-auto px-4 py-16 bg-white rounded-[40px] shadow-2xl border border-gray-100">
        <h1 className="text-4xl md:text-6xl font-black text-[#D71920] italic uppercase mb-8">
          Contáctanos
        </h1>
        <p className="text-xl font-bold text-gray-600 mb-12">
          ¿Tienes dudas o necesitas un servicio especial? ¡Estamos listos!
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="p-8 bg-[#FFF5F5] rounded-3xl border-2 border-dashed border-red-200">
            <p className="text-4xl mb-4">📲</p>
            <h3 className="font-black uppercase italic text-gray-900 mb-2 text-xl">WhatsApp</h3>
            <p className="font-bold text-[#D71920] text-2xl">3144172061</p>
          </div>
          
          <div className="p-8 bg-[#FFF5F5] rounded-3xl border-2 border-dashed border-red-200">
            <p className="text-4xl mb-4">📍</p>
            <h3 className="font-black uppercase italic text-gray-900 mb-2 text-xl">Ubicación</h3>
            <p className="font-bold text-gray-600">Pamplona, Norte de Santander</p>
          </div>
        </div>
        
        <div className="mt-12">
          <p className="font-black uppercase text-gray-400 mb-4 tracking-[0.2em]">SÍGUENOS EN REDES</p>
          <div className="flex justify-center gap-6">
            <a href="https://facebook.com/..." className="font-black text-gray-900 hover:text-[#D71920] transition uppercase italic underline decoration-[#FFD200] decoration-4">Facebook</a>
            <a href="https://instagram.com/..." className="font-black text-gray-900 hover:text-[#D71920] transition uppercase italic underline decoration-[#FFD200] decoration-4">Instagram</a>
          </div>
        </div>
      </div>
    </main>
  );
}