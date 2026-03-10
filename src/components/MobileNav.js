import Link from 'next/link';

export default function MobileNav() {
  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-6 py-3 flex justify-between items-center z-[100] shadow-[0_-5px_20px_rgba(0,0,0,0.1)] pb-safe">
      <Link href="/" className="flex flex-col items-center gap-1">
        <span className="text-xl">🏠</span>
        <span className="text-[10px] font-black uppercase italic text-gray-400">Inicio</span>
      </Link>
      
      {/* Viaja a /tiendas */}
      <Link href="/tiendas" className="flex flex-col items-center gap-1">
        <span className="text-xl">🍔</span>
        <span className="text-[10px] font-black uppercase italic text-[#D71920]">Tiendas</span>
      </Link>

      {/* WhatsApp Central */}
      <Link href="https://wa.me/573144172061" target="_blank" className="bg-[#D71920] w-14 h-14 rounded-full flex items-center justify-center shadow-lg -mt-10 border-4 border-white">
        <span className="text-2xl">🛵</span>
      </Link>

      {/* Viaja a /servicios */}
      <Link href="/servicios" className="flex flex-col items-center gap-1">
        <span className="text-xl">🛠️</span>
        <span className="text-[10px] font-black uppercase italic text-gray-400">Servicios</span>
      </Link>

      {/* Viaja a /nosotros */}
      <Link href="/nosotros" className="flex flex-col items-center gap-1">
        <span className="text-xl">👥</span>
        <span className="text-[10px] font-black uppercase italic text-gray-400">Nosotros</span>
      </Link>
    </div>
  );
}