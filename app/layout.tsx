// app/layout.tsx
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TripWatch - ¿Qué ver en tu viaje?",
  description:
    "Ingresá tu origen y destino y te recomendamos películas o series que podés ver durante el trayecto.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}