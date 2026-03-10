"use client";
import { useState } from 'react';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
// import { useCarrito } from '@/context/CarritoContext'; // Descomenta esto si usas un contexto para tu carrito

export default function CheckoutPro() {
  // NOTA: Reemplaza este 'carritoDummy' por la variable real de tu carrito.
  // Lo pongo así para que puedas probar la lógica de inmediato.
  const carrito = [
    { id: 1, nombre: "Hamburguesa Monster", precio: 25000, tiendaNombre: "Los Abuelos" },
    { id: 2, nombre: "Papas Fritas Grandes", precio: 8000, tiendaNombre: "Los Abuelos" },
    { id: 3, nombre: "Helado de Vainilla", precio: 12000, tiendaNombre: "Helados Feliz" }
  ];

  const totalProductos = carrito.reduce((sum, item) => sum + item.precio, 0);
  
  // LÓGICA INTELIGENTE: Calcula el domicilio según las tiendas
  const tiendasUnicas = new Set(carrito.map(item => item.tiendaNombre)).size;
  const costoDomicilio = tiendasUnicas * 5000;
  const totalFinal = totalProductos + costoDomicilio;

  // ESTADOS DEL FORMULARIO
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [direccion, setDireccion] = useState('');
  const [barrio, setBarrio] = useState('');
  const [metodoPago, setMetodoPago] = useState('Efectivo');
  
  // ESTADOS DE LA LÓGICA DE ENVÍO
  const [enviando, setEnviando] = useState(false);
  const [ordenExitosa, setOrdenExitosa] = useState(null);

  // EL DISPARO HACIA EL DASHBOARD DE LA SECRETARIA
  const confirmarPedido = async (e) => {
    e.preventDefault();
    if (carrito.length === 0) return alert("Tu carrito está vacío.");
    setEnviando(true);

    try {
      // 1. Enviamos el paquete a Firebase (¡Esto hace saltar la alerta roja en el Dashboard!)
      const docRef = await addDoc(collection(db, "pedidos"), {
        cliente: nombre,
        telefono: telefono,
        direccion: direccion,
        barrio: barrio,
        metodoPago: metodoPago,
        items: carrito,
        total: totalProductos, // Solo enviamos el total de productos, el Dashboard sabe calcular el domicilio
        estado: 'Por Confirmar',
        fecha: serverTimestamp(),
      });

      // 2. Guardamos el ID corto para mostrárselo al cliente
      const idCorto = docRef.id.slice(-5).toUpperCase();
      
      // 3. Cambiamos la pantalla a la vista de éxito
      setOrdenExitosa({ id: docRef.id, idCorto, metodoPago });
      
      // Aquí podrías vaciar el carrito: vaciarCarrito();
    } catch (error) {
      console.error("Error al enviar pedido:", error);
      alert("Hubo un problema al procesar tu orden. Intenta de nuevo.");
      setEnviando(false);
    }
  };

  // PANTALLA 2: EL FEEDBACK DE ÉXITO (Sin abrir WhatsApp a menos que sea transferencia)
  if (ordenExitosa) {
    return (
      <div className="max-w-2xl mx-auto p-6 md:p-12 text-center mt-10">
        <div className="bg-white p-10 rounded-[40px] shadow-2xl border-t-8 border-[#25D366]">
          <span className="text-6xl mb-4 block">✅</span>
          <h2 className="text-4xl font-black uppercase italic text-slate-900 leading-tight">
            ¡Orden <span className="text-[#D71920]">Recibida!</span>
          </h2>
          <p className="text-xl font-bold text-slate-500 mt-2">Tu número de orden es: <span className="text-slate-900 bg-[#FFD200] px-3 py-1 rounded-lg">#{ordenExitosa.idCorto}</span></p>

          {/* LÓGICA SI ES EFECTIVO */}
          {ordenExitosa.metodoPago === 'Efectivo' && (
            <div className="mt-8 bg-slate-50 p-6 rounded-2xl border border-slate-100">
              <p className="text-sm font-bold text-slate-600">Nuestra secretaria está confirmando tu pedido en este instante.</p>
              <p className="text-sm font-bold text-slate-600 mt-2">Recibirás un WhatsApp pronto con los datos de tu motorizado.</p>
              <div className="mt-6 inline-block bg-slate-900 text-white px-8 py-3 rounded-xl font-black uppercase italic text-xs animate-pulse">
                Esperando confirmación... ⏱️
              </div>
            </div>
          )}

          {/* LÓGICA SI ES TRANSFERENCIA (El único botón de WhatsApp) */}
          {ordenExitosa.metodoPago === 'Transferencia' && (
            <div className="mt-8 bg-blue-50 p-6 rounded-2xl border border-blue-100">
              <p className="text-sm font-black text-blue-900 uppercase mb-4 tracking-widest">Paso Final: Tu Comprobante</p>
              <div className="text-left bg-white p-4 rounded-xl border border-blue-100 mb-6 shadow-sm">
                <p className="font-bold text-slate-700 text-sm">Transfiere el total a nuestras cuentas autorizadas:</p>
                <ul className="mt-3 space-y-2 text-sm font-black text-slate-900">
                  <li>🟣 NEQUI: 314 417 2061</li>
                  <li>🟡 BANCOLOMBIA: 123-456789-00</li>
                </ul>
              </div>
              <a 
                href={`https://wa.me/573144172061?text=Hola Correcaminos, adjunto el comprobante de mi orden *#${ordenExitosa.idCorto}*`}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full bg-[#25D366] text-white font-black py-4 rounded-xl shadow-lg hover:scale-105 transition-transform uppercase italic text-sm"
              >
                📲 ENVIAR COMPROBANTE AL WHATSAPP
              </a>
            </div>
          )}
        </div>
      </div>
    );
  }

  // PANTALLA 1: EL FORMULARIO DE CHECKOUT
  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8 mt-10">
      <h1 className="text-4xl font-black text-slate-900 uppercase italic tracking-tighter mb-8">Finalizar <span className="text-[#D71920]">Pedido</span></h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        
        {/* FORMULARIO DE DATOS */}
        <div className="bg-white p-8 rounded-[35px] shadow-[0_15px_30px_rgba(0,0,0,0.05)] border border-slate-100">
          <h2 className="text-sm font-black uppercase tracking-widest text-slate-400 mb-6">Datos de Entrega</h2>
          <form onSubmit={confirmarPedido} className="space-y-4">
            <input type="text" placeholder="Tu Nombre Completo" required value={nombre} onChange={(e) => setNombre(e.target.value)} className="w-full bg-slate-50 p-4 rounded-xl outline-none border-2 border-transparent focus:border-[#FFD200] font-bold text-sm" />
            <input type="tel" placeholder="Número de Celular (WhatsApp)" required value={telefono} onChange={(e) => setTelefono(e.target.value)} className="w-full bg-slate-50 p-4 rounded-xl outline-none border-2 border-transparent focus:border-[#FFD200] font-bold text-sm" />
            
            <div className="grid grid-cols-2 gap-4">
              <input type="text" placeholder="Barrio" required value={barrio} onChange={(e) => setBarrio(e.target.value)} className="w-full bg-slate-50 p-4 rounded-xl outline-none border-2 border-transparent focus:border-[#FFD200] font-bold text-sm" />
              <input type="text" placeholder="Dirección Exacta" required value={direccion} onChange={(e) => setDireccion(e.target.value)} className="w-full bg-slate-50 p-4 rounded-xl outline-none border-2 border-transparent focus:border-[#FFD200] font-bold text-sm" />
            </div>

            <h2 className="text-sm font-black uppercase tracking-widest text-slate-400 mt-8 mb-4">Método de Pago</h2>
            <div className="grid grid-cols-2 gap-4">
              <button type="button" onClick={() => setMetodoPago('Efectivo')} className={`p-4 rounded-xl font-black uppercase italic text-xs transition-all border-2 ${metodoPago === 'Efectivo' ? 'bg-[#D71920] text-white border-[#D71920]' : 'bg-white text-slate-500 border-slate-200'}`}>
                💵 Efectivo
              </button>
              <button type="button" onClick={() => setMetodoPago('Transferencia')} className={`p-4 rounded-xl font-black uppercase italic text-xs transition-all border-2 ${metodoPago === 'Transferencia' ? 'bg-[#D71920] text-white border-[#D71920]' : 'bg-white text-slate-500 border-slate-200'}`}>
                📱 Transferencia
              </button>
            </div>

            <button type="submit" disabled={enviando} className="w-full bg-slate-900 text-[#FFD200] font-black py-5 rounded-2xl shadow-xl hover:bg-[#D71920] hover:text-white transition-all uppercase italic text-sm mt-6 tracking-widest">
              {enviando ? 'PROCESANDO ORDEN...' : 'ENVIAR PEDIDO AHORA ➔'}
            </button>
          </form>
        </div>

        {/* RESUMEN DEL CARRITO (Dinámico) */}
        <div className="bg-slate-50 p-8 rounded-[35px] border border-slate-200 h-fit">
          <h2 className="text-sm font-black uppercase tracking-widest text-slate-400 mb-6">Resumen de tu Orden</h2>
          
          <div className="space-y-4 mb-6">
            {carrito.map((item, i) => (
              <div key={i} className="flex justify-between items-center border-b border-slate-200 pb-2">
                <div>
                  <p className="font-bold text-slate-800 text-sm">{item.nombre}</p>
                  <p className="text-[10px] font-black text-slate-400 uppercase italic">{item.tiendaNombre}</p>
                </div>
                <p className="font-black text-slate-900">${item.precio.toLocaleString()}</p>
              </div>
            ))}
          </div>

          <div className="space-y-2 border-t border-slate-200 pt-4">
            <div className="flex justify-between text-sm font-bold text-slate-500">
              <span>Subtotal Productos:</span>
              <span>${totalProductos.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm font-bold text-[#D71920]">
              <span>Costo de Domicilio ({tiendasUnicas} paradas):</span>
              <span>+ ${costoDomicilio.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-2xl font-black italic text-slate-900 mt-4 pt-4 border-t border-slate-200">
              <span>TOTAL:</span>
              <span>${totalFinal.toLocaleString()}</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}