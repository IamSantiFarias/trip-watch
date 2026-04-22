// components/Map.tsx
"use client";

import { useEffect, useRef, useState } from "react";

interface MapProps {
  origin: string;
  destination: string;
}

export default function Map({ origin, destination }: MapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const [mounted, setMounted] = useState(false);

  // Paso 1: confirmar que el componente está montado en el cliente
  useEffect(() => {
    setMounted(true);
  }, []);

  // Paso 2: inicializar el mapa SOLO cuando mounted === true
  useEffect(() => {
    if (!mounted) return;
    if (!mapRef.current) return;

    const initMap = async () => {
      const L = (await import("leaflet")).default;
      await import("leaflet/dist/leaflet.css");

      // Limpiar instancia anterior si existe
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }

      // Verificar que el contenedor sigue en el DOM
      if (!mapRef.current) return;

      const map = L.map(mapRef.current, {
        zoomControl: true,
        preferCanvas: true,
      });

      mapInstanceRef.current = map;

      L.tileLayer(
        "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
        {
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>',
          maxZoom: 19,
        }
      ).addTo(map);

      const geocode = async (address: string): Promise<[number, number]> => {
        const params = new URLSearchParams({
          q: address,
          format: "json",
          limit: "1",
        });
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?${params}`,
          { headers: { "Accept-Language": "es" } }
        );
        const data = await res.json();
        if (!data[0]) throw new Error(`No se encontró: ${address}`);
        return [parseFloat(data[0].lat), parseFloat(data[0].lon)];
      };

      try {
        const [originCoords, destCoords] = await Promise.all([
          geocode(origin),
          geocode(destination),
        ]);

        const pinIcon = (color: string) =>
          L.divIcon({
            className: "",
            html: `<div style="
              width:14px;height:14px;
              border-radius:50%;
              background:${color};
              border:3px solid #fff;
              box-shadow:0 2px 8px rgba(0,0,0,0.5);
            "></div>`,
            iconSize: [14, 14],
            iconAnchor: [7, 7],
          });

        L.marker(originCoords, { icon: pinIcon("#4ade80") })
          .addTo(map)
          .bindPopup(`<b>Origen:</b> ${origin}`);

        L.marker(destCoords, { icon: pinIcon("#e94560") })
          .addTo(map)
          .bindPopup(`<b>Destino:</b> ${destination}`);

        const line = L.polyline([originCoords, destCoords], {
          color: "#e94560",
          weight: 3,
          opacity: 0.8,
          dashArray: "8, 6",
        }).addTo(map);

        map.fitBounds(line.getBounds(), { padding: [40, 40] });
      } catch (err) {
        console.error("Error al cargar el mapa:", err);
        map.setView([-34.6, -58.4], 5);
      }
    };

    initMap();

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [mounted, origin, destination]);

  if (!mounted) return null;

  return (
    <div className="map-container">
      <div
        ref={mapRef}
        className="map-canvas"
        style={{ width: "100%", height: "350px" }}
      />
    </div>
  );
}