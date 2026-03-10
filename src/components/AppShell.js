"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MobileNav from "@/components/MobileNav";

export default function AppShell({ children }) {
  const pathname = usePathname();
  const esRutaAdmin = pathname?.startsWith("/admin");

  if (esRutaAdmin) {
    return (
      <div className="bg-gray-50 text-gray-900 min-h-screen">
        {children}
      </div>
    );
  }

  return (
    <div className="bg-gray-50 text-gray-900 flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-grow pb-20 lg:pb-0">{children}</main>
      <Footer />
      <MobileNav />
    </div>
  );
}