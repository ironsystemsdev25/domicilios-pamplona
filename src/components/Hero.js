"use client";
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { db } from '@/lib/firebase';
import { collection, onSnapshot, doc, getDoc, query, limit } from 'firebase/firestore';

export default function HeroHome() {
  const [flyerUrl, setFlyerUrl] = useState(null);
  const [tiendas, setTiendas] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const obtenerFlyer = async () => {
      try {
        const configRef = doc(db, "config", "promocion");
        const configSnap = await getDoc(configRef);
        if (configSnap.exists()) setFlyerUrl(configSnap.data().imagenUrl);
      } catch (e) { console.log("Error flyer"); }
    };
    obtenerFlyer();

    const q = query(collection(db, "tiendas"), limit(4));
    const unsub = onSnapshot(q, (snap) => {
      setTiendas(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setCargando(false);
    });
    return () => unsub();
  }, []);

  return (
    <main className="bg-[#FCFBFA] min-h-screen font-sans">
      
      {/* 1. SECCIÓN HERO: DEGRADADO CREMA Y SOMBRA DE IMPACTO */}
      <section className="relative bg-gradient-to-b from-[#FFF9F2] to-[#FCFBFA] pt-16 pb-24 px-6 border-b border-orange-50">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-12 relative z-10">
          
          <div className="flex-1 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 bg-white border border-orange-100 px-5 py-2 rounded-2xl shadow-sm mb-8">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-[#D71920]"></span>
              </span>
              <span className="text-[#D71920] font-black uppercase text-[10px] tracking-[0.2em]">Servicio Correcaminos Activo</span>
            </div>

            <h1 className="text-6xl md:text-8xl font-black text-slate-900 mb-6 uppercase italic leading-[0.85] tracking-tighter">
              PAMPLONA <br/> <span className="text-[#D71920]">AL INSTANTE</span>
            </h1>
            
            <p className="text-slate-600 text-lg md:text-xl font-bold mb-10 max-w-lg mx-auto lg:mx-0">
              Lo que necesites de la ciudad, entregado en la puerta de tu casa con la rapidez que mereces.
            </p>

            <Link href="/tiendas" className="inline-block bg-[#D71920] text-white font-black px-12 py-5 rounded-[22px] hover:translate-y-[-5px] transition-all shadow-[0_20px_40px_-10px_rgba(215,25,32,0.4)] uppercase italic text-xl border-b-[6px] border-red-900">
              PEDIR AHORA ➔
            </Link>
          </div>

          {/* FLYER: Caja Flotante con Sombra Profunda */}
          <div className="w-full lg:w-[40%]">
            {flyerUrl ? (
              <div className="relative p-4 bg-white rounded-[50px] shadow-[0_40px_80px_-15px_rgba(0,0,0,0.15)] border border-orange-50 transform lg:rotate-3 hover:rotate-0 transition-all duration-500">
                <div className="rounded-[35px] overflow-hidden border-2 border-orange-50">
                  <img src={flyerUrl} alt="Promoción" className="w-full h-auto object-cover" />
                </div>
                <div className="absolute -top-4 -right-4 bg-[#FFD200] text-gray-900 font-black px-6 py-3 rounded-2xl shadow-2xl border-2 border-white text-xs italic uppercase animate-bounce-slow">
                  OFERTA ESPECIAL 🔥
                </div>
              </div>
            ) : (
              <div className="aspect-[3/4] bg-white rounded-[50px] shadow-inner border-4 border-dashed border-orange-100 flex items-center justify-center text-orange-200 font-black italic uppercase">
                Espacio Publicitario
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. PASOS: TARJETAS CON SOMBRAS DISTINTIVAS */}
      <section className="py-24 px-6 bg-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12">
          {[
            { n: "01", t: "ELIGE", d: "Busca tu restaurante o tienda favorita en nuestra app.", c: "border-red-500", icon: "🍔" },
            { n: "02", t: "PIDE", d: "Envía tu pedido por WhatsApp con un solo clic.", c: "border-yellow-400", icon: "📲" },
            { n: "03", t: "DISFRUTA", d: "Recibe en la puerta de tu casa en tiempo récord.", c: "border-slate-900", icon: "🛵" }
          ].map((step, i) => (
            <div key={i} className={`group bg-[#FEFEFE] p-12 rounded-[55px] border-b-[8px] ${step.c} shadow-[0_25px_50px_-12px_rgba(0,0,0,0.08)] hover:shadow-[0_40px_70px_-15px_rgba(0,0,0,0.12)] transition-all hover:translate-y-[-10px]`}>
              <div className="flex justify-between items-start mb-8">
                <span className="text-7xl font-black text-slate-50 italic leading-none">{step.n}</span>
                <span className="text-5xl group-hover:scale-125 transition-transform">{step.icon}</span>
              </div>
              <h3 className="font-black uppercase italic text-slate-900 mb-4 text-3xl tracking-tighter">{step.t}</h3>
              <p className="text-slate-500 font-bold text-base leading-relaxed">{step.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. ALIADOS: EL ESTILO DE TUS CAPTURAS CON SOMBRAS MEJORADAS */}
      <section className="py-24 px-6 bg-[#FFF9F2] rounded-t-[80px] shadow-[0_-30px_60px_-20px_rgba(0,0,0,0.05)]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-5xl md:text-6xl font-black uppercase italic text-slate-900 tracking-tighter">NUESTROS <span className="text-[#D71920]">ALIADOS</span></h2>
            <div className="h-2.5 w-32 bg-[#FFD200] mt-6 rounded-full mx-auto shadow-sm"></div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
            {cargando ? (
              <p className="col-span-full text-center py-20 text-[#D71920] font-black italic animate-pulse">Cargando la ciudad...</p>
            ) : (
              tiendas.map(t => (
                <Link key={t.id} href={`/tiendas/${t.id}`} className="bg-white p-12 rounded-[60px] shadow-[0_20px_40px_-10px_rgba(0,0,0,0.07)] hover:shadow-[0_50px_80px_-20px_rgba(215,25,32,0.2)] transition-all group flex flex-col items-center border border-orange-50/50 relative">
                  {/* Etiqueta En Línea mejorada */}
                  <div className="absolute top-8 right-10 flex items-center gap-2 bg-green-50 px-4 py-1.5 rounded-full border border-green-100 shadow-sm">
                    <div className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse"></div>
                    <span className="text-[10px] font-black text-green-700 uppercase tracking-widest">En Línea</span>
                  </div>
                  
                  {/* Logo con relieve */}
                  <div className="relative mb-10 mt-6">
                    <div className="absolute inset-0 bg-[#FFD200] rounded-full blur-3xl opacity-10 group-hover:opacity-40 transition-opacity"></div>
                    <img src={t.logo} className="w-32 h-32 rounded-full object-cover border-[6px] border-white shadow-2xl relative z-10 group-hover:scale-110 transition-transform" />
                  </div>

                  <h3 className="font-black uppercase italic text-slate-900 text-2xl mb-2 text-center leading-tight tracking-tight">{t.nombre}</h3>
                  <span className="text-[11px] text-slate-400 font-black uppercase tracking-[0.3em] bg-slate-50 px-4 py-1.5 rounded-full mb-10">{t.categoria || 'Aliado'}</span>
                  
                  <div className="w-full bg-slate-50 text-slate-900 py-5 rounded-[25px] text-[12px] font-black uppercase italic group-hover:bg-[#D71920] group-hover:text-white transition-all text-center border border-slate-100 shadow-inner">
                    ENTRAR AL MENÚ ➔
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </section>

      {/* 4. CIERRE: LLAMADO A LA ACCIÓN CON DEGRADADO CÁLIDO */}
      <section className="bg-gradient-to-t from-[#FFF9F2] to-white py-32 px-6 text-center border-t border-orange-100">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-6xl md:text-8xl font-black text-slate-900 uppercase italic leading-[0.85] mb-10 tracking-tighter">
            ¿TIENES UN <br/> <span className="text-[#D71920]">MANDADO?</span>
          </h2>
          <p className="text-slate-500 font-bold text-xl mb-14 max-w-2xl mx-auto">
            Hacemos cualquier vuelta por ti. Compras especiales, entrega de documentos o favores urgentes.
          </p>
          <button className="bg-white text-slate-950 font-black px-16 py-7 rounded-[30px] hover:bg-[#FFD200] hover:scale-105 transition-all shadow-[0_30px_60px_-15px_rgba(0,0,0,0.1)] uppercase italic text-2xl border-b-[8px] border-slate-200 active:border-b-0">
            PEDIR MANDADO 🛵
          </button>
        </div>
      </section>

    </main>
  );
}