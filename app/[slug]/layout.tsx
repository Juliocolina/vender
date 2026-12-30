"use client";

import { HistoriasProvider } from "@/contexts/HistoriasContext";
import { CampanasProvider } from "@/contexts/CampanasContext";

export default function TiendaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CampanasProvider>
      <HistoriasProvider>
        {children}
      </HistoriasProvider>
    </CampanasProvider>
  );
}
