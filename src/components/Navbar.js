"use client"; // Necesario para que el menú abra y cierre
import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  const menuLinks = [
    { name: 'Inicio', href: '/' },
    { name: '🍔 Tiendas', href: '/tiendas', extra: 'text-[#FFD200]' },
    { name: 'Servicios', href: '/servicios' },
    { name: 'Nosotros', href: '/nosotros' },
    { name: 'Contacto', href: '/contacto' },
  ];

  return (
    <nav className="bg-[#D71920] text-white shadow-xl sticky top-0 z-[100]">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between h-20 items-center">
          
          {/* LOGO Y NOMBRE */}
          <div className="flex-shrink-0">
            <Link href="/" className="flex items-center gap-3">
              <Image 
                src="/logo.png" 
                alt="Logo" 
                width={50} 
                height={50} 
                className="rounded-full border-2 border-white bg-white shadow-md"
              />
              <div className="leading-tight">
                <p className="font-black text-lg italic tracking-tighter leading-none">DOMICILIOS</p>
                <p className="text-[#FFD200] font-black text-xs uppercase tracking-widest">Al Instante</p>
              </div>
            </Link>
          </div>

          {/* MENÚ DESKTOP (Se oculta en móviles) */}
          <div className="hidden lg:flex items-center gap-8">
            <div className="flex space-x-6 font-black text-sm uppercase italic">
              {menuLinks.map((link) => (
                <Link key={link.name} href={link.href} className={`hover:text-[#FFD200] transition ${link.extra || ''}`}>
                  {link.name}
                </Link>
              ))}
            </div>
            <Link href="/admin" className="bg-[#FFD200] text-[#D71920] px-6 py-2 rounded-full font-black italic hover:bg-white transition text-sm">
              INGRESAR 🔒
            </Link>
          </div>

          {/* BOTÓN HAMBURGUESA (Solo sale en móviles) */}
          <div className="lg:hidden flex items-center">
            <button 
              onClick={() => setIsOpen(!isOpen)}
              className="text-white focus:outline-none p-2"
            >
              <div className="w-8 h-6 flex flex-col justify-between items-end">
                <span className={`h-1 bg-white rounded-full transition-all duration-300 ${isOpen ? 'w-8 rotate-45 translate-y-2.5' : 'w-8'}`}></span>
                <span className={`h-1 bg-[#FFD200] rounded-full transition-all duration-300 ${isOpen ? 'opacity-0' : 'w-6'}`}></span>
                <span className={`h-1 bg-white rounded-full transition-all duration-300 ${isOpen ? 'w-8 -rotate-45 -translate-y-2.5' : 'w-4'}`}></span>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* MENÚ MÓVIL DESPLEGABLE (Overlay) */}
      <div className={`lg:hidden overflow-hidden transition-all duration-500 ease-in-out bg-[#D71920] border-t border-white/10 ${isOpen ? 'max-h-screen opacity-100' : 'max-h-0 opacity-0'}`}>
        <div className="px-6 py-8 space-y-4">
          {menuLinks.map((link) => (
            <Link 
              key={link.name} 
              href={link.href} 
              onClick={() => setIsOpen(false)}
              className="block text-2xl font-black italic uppercase hover:text-[#FFD200] transition"
            >
              {link.name}
            </Link>
          ))}
          <div className="pt-6">
            <Link 
              href="/admin" 
              onClick={() => setIsOpen(false)}
              className="block w-full text-center bg-[#FFD200] text-[#D71920] py-4 rounded-2xl font-black italic text-xl shadow-lg"
            >
              INGRESAR AL PANEL 🔒
            </Link>
          </div>
          
          {/* INFO EXTRA EN MENÚ MÓVIL */}
          <div className="pt-10 text-center">
            <p className="text-white/50 text-xs font-bold uppercase tracking-widest">Pamplona, Norte de Santander</p>
            <p className="text-[#FFD200] font-black mt-1">3144172061</p>
          </div>
        </div>
      </div>
    </nav>
  );
}