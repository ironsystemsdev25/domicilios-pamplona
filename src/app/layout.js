import "./globals.css";
import AppShell from "@/components/AppShell";

export const metadata = {
  title: "Domicilios al Instante | Pamplona",
  description: "Tus domicilios y mandados en Pamplona en minutos. ¡100% confiable!",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}