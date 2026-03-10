"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import Footer from "@/components/Footer";

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();

  const [pendientes, setPendientes] = useState(0);
  const [menuMovil, setMenuMovil] = useState(false);
  const [authCargando, setAuthCargando] = useState(true);
  const [usuario, setUsuario] = useState(null);

  const esLoginAdmin = pathname === "/admin";

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      setUsuario(user || null);
      setAuthCargando(false);

      if (!user && !esLoginAdmin) {
        router.replace("/admin");
      }
    });

    return () => unsubAuth();
  }, [router, esLoginAdmin]);

  useEffect(() => {
    if (esLoginAdmin || !usuario) return;

    const q = query(
      collection(db, "pedidos"),
      where("estado", "==", "Por Confirmar")
    );

    const unsub = onSnapshot(q, (snap) => {
      setPendientes(snap.size);
    });

    return () => unsub();
  }, [esLoginAdmin, usuario]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMenuMovil(false);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const enlaces = [
    { name: "DASHBOARD", href: "/admin/dashboard", icon: "🧠" },
    { name: "PEDIDOS", href: "/admin/pedidos", icon: "🛵", badge: true },
    { name: "MOTORIZADOS", href: "/admin/motorizados", icon: "👥" },
    { name: "GESTIONAR TIENDAS", href: "/admin/aliados", icon: "🏪" },
    { name: "FLYERS / PROMOS", href: "/admin/promociones", icon: "🖼️" },
    { name: "BALANCE DIARIO", href: "/admin/balance", icon: "📈" },
  ];

  if (authCargando) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F9FA]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#D71920] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-sm font-black uppercase italic text-slate-500">
            Validando acceso...
          </p>
        </div>
      </div>
    );
  }

  // Login limpio: sin sidebar, sin footer admin, sin shell del panel
  if (esLoginAdmin) {
    return children;
  }

  // Si intenta entrar sin sesión, no renderizamos nada mientras redirige
  if (!usuario) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      {menuMovil && (
        <button
          aria-label="Cerrar menú"
          onClick={() => setMenuMovil(false)}
          className="lg:hidden fixed inset-0 bg-black/40 z-40"
        />
      )}

      <button
        onClick={() => setMenuMovil(!menuMovil)}
        className="lg:hidden fixed bottom-5 right-5 z-[100] bg-[#D71920] text-white w-14 h-14 rounded-full shadow-2xl flex items-center justify-center text-2xl"
      >
        {menuMovil ? "✕" : "☰"}
      </button>

      <aside
        className={`
          fixed inset-y-0 left-0 z-50 w-[280px] bg-white border-r border-slate-100
          flex flex-col px-6 py-7 shadow-[10px_0_30px_rgba(0,0,0,0.04)]
          transform transition-transform duration-300 lg:translate-x-0
          ${menuMovil ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        <div className="mb-8">
          <h2 className="text-[#D71920] font-black italic text-2xl tracking-tighter uppercase leading-none">
            CORRECAMINOS
          </h2>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mt-1">
            Centro de Mando
          </p>
        </div>

        <nav className="flex flex-col gap-2 flex-1 overflow-y-auto pr-1">
          <p className="text-[9px] font-black text-slate-300 uppercase mb-3 tracking-widest border-b border-slate-100 pb-2">
            Navegación Principal
          </p>

          {enlaces.map((link) => {
            const activo = pathname === link.href;

            return (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setMenuMovil(false)}
                className={`relative flex items-center gap-4 px-4 py-4 rounded-[20px] group transition-all border ${
                  activo
                    ? "bg-[#FFF8F0] border-orange-100"
                    : "border-transparent hover:bg-[#FFF8F0] hover:border-orange-100"
                }`}
              >
                <span className="text-xl group-hover:scale-110 transition-transform">
                  {link.icon}
                </span>

                <span
                  className={`font-black uppercase text-[11px] italic tracking-tight ${
                    activo
                      ? "text-slate-900"
                      : "text-slate-600 group-hover:text-slate-900"
                  }`}
                >
                  {link.name}
                </span>

                {link.badge && pendientes > 0 && (
                  <span className="absolute right-4 bg-[#D71920] text-white text-[10px] font-black min-w-[24px] h-6 px-1 flex items-center justify-center rounded-full border-2 border-white shadow-lg">
                    {pendientes}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="pt-6 border-t border-slate-100 mt-4">
          <Link
            href="/"
            className="flex items-center gap-3 text-[10px] font-black uppercase text-slate-400 hover:text-[#D71920] transition-colors"
          >
            <span>🚪</span> Volver al Inicio
          </Link>
        </div>
      </aside>

      <div className="lg:ml-[280px] flex flex-col min-h-screen">
        <main className="flex-1 p-4 md:p-8 lg:p-10 relative">
          <div className="absolute top-0 right-0 w-56 h-56 bg-[#D71920] opacity-[0.03] blur-[100px] pointer-events-none"></div>
          {children}
        </main>

        <Footer />
      </div>
    </div>
  );
}