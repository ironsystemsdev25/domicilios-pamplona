"use client";
import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import Link from 'next/link';

export default function PaginaServicios() {
  const [flyerUrl, setFlyerUrl] = useState(null);

  // 1. LÓGICA DE FIREBASE: Escucha el flyer en tiempo real
  useEffect(() => {
    const unsub = onSnapshot(doc(db, "config", "promocion"), (docSnap) => {
      if (docSnap.exists()) {
        setFlyerUrl(docSnap.data().imagenUrl);
      } else {
        setFlyerUrl(null);
      }
    });
    return () => unsub();
  }, []);

  // 2. TUS 9 SERVICIOS PRO (Mantenidos al 100%)
  const serviciosExtra = [
    { id: 1, titulo: "Mandados Personales", icono: "📦", desc: "Recogida y entrega de objetos olvidados o compras específicas en Pamplona.", color: "bg-blue-100" },
    { id: 2, titulo: "Pago de Recibos", icono: "🧾", desc: "Hacemos la fila por ti para servicios públicos, facturas y bancos.", color: "bg-green-100" },
    { id: 3, titulo: "Alquiler de Equipos", icono: "🛠️", desc: "Herramientas y objetos disponibles bajo pedido gestionados desde el dashboard.", color: "bg-yellow-100" },
    { id: 4, titulo: "Mensajería Express", icono: "✉️", desc: "Envío de documentos, sobres y paquetes urgentes en toda la ciudad.", color: "bg-purple-100" },
    { id: 5, titulo: "Compras de Super", icono: "🛒", desc: "Mercado completo desde tu lista de confianza directamente a tu puerta.", color: "bg-orange-100" },
    { id: 6, titulo: "Farmacia 24/7", icono: "💊", desc: "Medicamentos urgentes a cualquier hora en el casco urbano de Pamplona.", color: "bg-red-100" },
    { id: 7, titulo: "Mascotas", icono: "🐾", desc: "Transporte seguro para tu mejor amigo al veterinario o peluquería.", color: "bg-indigo-100" },
    { id: 8, titulo: "Trámites", icono: "📂", desc: "Radicación de documentos y gestiones notariales o bancarias.", color: "bg-cyan-100" },
    { id: 9, titulo: "Regalos", icono: "🎁", desc: "Entrega de detalles, flores y desayunos para fechas especiales.", color: "bg-pink-100" },
  ];

  return (
    <main className="min-h-screen bg-gray-50 pb-20">
      {/* HEADER IMPACTANTE */}
      <section className="pt-28 pb-12 px-6 text-center">
        <h1 className="text-5xl md:text-7xl font-black text-gray-950 italic uppercase tracking-tighter leading-none">
          MÁS QUE <span className="text-[#D71920]">DOMICILIOS</span>
        </h1>
        <p className="text-gray-600 font-extrabold mt-4 italic uppercase tracking-widest text-sm md:text-base">
          Soluciones logísticas 100% confiables en Pamplona
        </p>
      </section>

      <div className="max-w-7xl mx-auto px-6 flex flex-col lg:flex-row gap-12">
        
        {/* LADO IZQUIERDO: GRID DE SERVICIOS */}
        <div className="flex-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {serviciosExtra.map((ser) => (
              <div 
                key={ser.id} 
                className="group relative overflow-hidden rounded-[40px] p-8 border-2 border-white shadow-2xl transition-all duration-500 hover:-translate-y-2 bg-white"
              >
                <div className={`${ser.color} w-20 h-20 rounded-3xl flex items-center justify-center text-5xl mb-6 shadow-inner group-hover:scale-110 transition-transform`}>
                  {ser.icono}
                </div>
                <h3 className="text-xl font-black text-gray-950 uppercase italic mb-3 leading-tight tracking-tight">
                  {ser.titulo}
                </h3>
                <p className="text-gray-700 text-sm font-bold leading-snug mb-8">
                  {ser.desc}
                </p>
                <Link 
                  href={`https://wa.me/573144172061?text=Hola!%20Me%20interesa%20el%20servicio:%20${ser.titulo}`}
                  target="_blank"
                  className="inline-flex items-center gap-2 bg-[#FFD200] text-gray-950 font-black uppercase italic text-xs px-6 py-3 rounded-2xl shadow-md hover:bg-[#D71920] hover:text-white transition-all"
                >
                  CONTACTAR 📲
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* LADO DERECHO: FLYER DINÁMICO (AJUSTE DE NITIDEZ) */}
        <aside className="w-full lg:w-[400px]">
          <div className="sticky top-28 bg-gray-950 rounded-[50px] p-8 border-4 border-white shadow-2xl overflow-hidden relative min-h-[550px] flex flex-col items-center justify-center">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#D71920] blur-[80px] opacity-30"></div>
            
            <h2 className="relative z-10 text-2xl font-black text-[#FFD200] italic uppercase mb-8 text-center tracking-tighter border-b-2 border-white/10 pb-4 w-full">
              Promoción del Día
            </h2>

            {flyerUrl ? (
              <div className="relative z-10 w-full animate-in fade-in zoom-in duration-500">
                {/* CAMBIO CLAVE: h-auto y object-contain para evitar distorsión */}
                <img 
                  src={flyerUrl} 
                  alt="Promoción Activa Pamplona" 
                  className="w-full h-auto rounded-[35px] shadow-2xl border-2 border-white/20 object-contain bg-white"
                  style={{ imageRendering: 'crisp-edges' }}
                />
                <Link 
                   href="https://wa.me/573144172061?text=Hola!%20Quiero%20pedir%20la%20promoción%20que%20vi%20en%20la%20web"
                   className="mt-8 block w-full text-center bg-[#D71920] text-white font-black uppercase italic py-4 rounded-2xl hover:bg-[#FFD200] hover:text-gray-900 transition-all shadow-lg active:scale-95"
                >
                  ¡PEDIR PROMO YA! 🛵
                </Link>
              </div>
            ) : (
              <div className="relative z-10 py-20 text-center">
                <span className="text-6xl block mb-6 animate-pulse">📢</span>
                <p className="text-white font-black uppercase italic text-[10px] leading-relaxed tracking-[0.2em] opacity-40">
                  No hay promociones <br/> activas hoy.
                </p>
                <p className="text-[#FFD200] text-[8px] font-bold mt-4 uppercase tracking-widest">Pamplona, N. de S.</p>
              </div>
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}