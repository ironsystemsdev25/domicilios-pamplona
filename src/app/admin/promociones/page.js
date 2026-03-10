"use client";
import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

export default function GestionPromociones() {
  const [imagenUrl, setImagenUrl] = useState('');
  const [subiendo, setSubiendo] = useState(false);

  useEffect(() => {
    const cargarActual = async () => {
      const snap = await getDoc(doc(db, "config", "promocion"));
      if (snap.exists()) setImagenUrl(snap.data().imagenUrl);
    };
    cargarActual();
  }, []);

  const manejarSubidaLocal = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setSubiendo(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', 'pamplona_preset'); // Tu preset configurado

    try {
      // Proceso Cloudinary: Sube archivo local -> Devuelve link optimizado
      const res = await fetch('https://api.cloudinary.com/v1_1/dclr8myuj/image/upload', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      
      if (data.secure_url) {
        await setDoc(doc(db, "config", "promocion"), { 
          imagenUrl: data.secure_url,
          actualizado: new Date()
        });
        setImagenUrl(data.secure_url);
        alert("¡Flyer Publicado con éxito!");
      }
    } catch (error) {
      alert("Error al procesar la imagen");
    } finally {
      setSubiendo(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-4">
      <header className="mb-10 text-center">
        <h1 className="text-4xl font-black text-slate-900 uppercase italic tracking-tighter">
          Flyer <span className="text-[#D71920]">Promocional</span>
        </h1>
        <p className="text-slate-500 font-bold text-sm">Actualiza el cartel principal de la aplicación</p>
      </header>

      <div className="bg-white p-10 rounded-[50px] shadow-[0_30px_60px_rgba(0,0,0,0.1)] border border-orange-50 text-center">
        {/* Vista previa con sombras */}
        <div className="relative mx-auto w-64 aspect-[4/5] bg-slate-50 rounded-[40px] overflow-hidden border-4 border-white shadow-2xl mb-8">
          {imagenUrl ? (
            <img src={imagenUrl} className="w-full h-full object-cover" alt="Flyer actual" />
          ) : (
            <div className="flex items-center justify-center h-full text-slate-300 font-black italic">Sin Imagen</div>
          )}
          {subiendo && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-[#FFD200] font-black italic">
              OPTIMIZANDO...
            </div>
          )}
        </div>

        <label className="inline-block bg-[#D71920] text-white font-black px-10 py-5 rounded-2xl shadow-xl hover:scale-105 transition-all cursor-pointer uppercase italic text-sm border-b-4 border-red-900">
          {subiendo ? 'Procesando Archivo...' : '📁 SUBIR FLYER LOCAL'}
          <input type="file" className="hidden" onChange={manejarSubidaLocal} accept="image/*" disabled={subiendo} />
        </label>
        
        <p className="mt-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed">
          La imagen se optimizará automáticamente para <br/> no forzar la vista y cargar al instante.
        </p>
      </div>
    </div>
  );
}