"use client";
import { useState } from "react";
import { auth } from "@/lib/firebase";
import { signInWithEmailAndPassword } from "firebase/auth";
import { useRouter } from "next/navigation";

export default function LoginAdmin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [cargando, setCargando] = useState(false);
  const router = useRouter();

  const handleLogin = async (e) => {
    e.preventDefault();
    setCargando(true);

    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.push("/admin/dashboard");
    } catch (error) {
      alert("Credenciales incorrectas. Intenta de nuevo.");
    } finally {
      setCargando(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#0a0a0a] flex items-center justify-center px-4 py-8 relative overflow-hidden font-sans">
      <div className="absolute top-[-10%] left-[-10%] w-[45%] h-[40%] bg-[#D71920] rounded-full blur-[120px] opacity-20 animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[45%] h-[40%] bg-[#FFD200] rounded-full blur-[120px] opacity-10"></div>

      <div className="w-full max-w-[460px] relative z-10">
        <div className="bg-white/[0.04] backdrop-blur-xl border border-white/10 rounded-[34px] md:rounded-[50px] p-6 sm:p-8 md:p-12 shadow-[0_32px_64px_-15px_rgba(0,0,0,0.5)]">
          <div className="text-center mb-10">
            <div className="inline-block bg-[#D71920] text-white px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.3em] mb-4">
              Admin Panel
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black italic uppercase tracking-tighter text-white leading-none">
              Domicilios
              <br />
              <span className="text-[#D71920]">Al Instante</span>
            </h1>

            <div className="h-1 w-20 bg-[#FFD200] mx-auto mt-5 rounded-full"></div>

            <p className="text-gray-500 text-[11px] font-bold mt-5 max-w-xs mx-auto">
              Ingresa al centro de operaciones para gestionar pedidos, repartidores y aliados.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-[10px] font-black uppercase text-gray-500 mb-2 ml-3 tracking-widest">
                Email Access
              </label>
              <input
                type="email"
                placeholder="admin@ejemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-4 sm:p-5 bg-white/5 border border-white/10 rounded-[24px] sm:rounded-[30px] text-white font-bold outline-none focus:border-[#D71920] focus:bg-white/10 transition-all duration-300 placeholder:text-gray-500"
                required
              />
            </div>

            <div>
              <label className="block text-[10px] font-black uppercase text-gray-500 mb-2 ml-3 tracking-widest">
                Secure Password
              </label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-4 sm:p-5 bg-white/5 border border-white/10 rounded-[24px] sm:rounded-[30px] text-white font-bold outline-none focus:border-[#D71920] focus:bg-white/10 transition-all duration-300 placeholder:text-gray-500"
                required
              />
            </div>

            <button
              type="submit"
              disabled={cargando}
              className="w-full bg-[#D71920] text-white py-5 rounded-[28px] sm:rounded-[35px] font-black uppercase italic text-sm tracking-widest shadow-[0_20px_40px_-10px_rgba(215,25,32,0.4)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 flex items-center justify-center gap-3"
            >
              {cargando ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                "DESBLOQUEAR ACCESO 🔒"
              )}
            </button>
          </form>

          <p className="text-center text-gray-600 text-[9px] font-black uppercase mt-8 tracking-[0.2em]">
            Pamplona, Norte de Santander
          </p>
        </div>
      </div>
    </main>
  );
}