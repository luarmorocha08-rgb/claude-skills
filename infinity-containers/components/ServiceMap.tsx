"use client";
import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
import type { City } from "@/lib/types";

/** Mapa interativo (Leaflet + OpenStreetMap) com as cidades cadastradas no painel. */
export default function ServiceMap({ cities }: { cities: City[] }) {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let map: import("leaflet").Map | undefined;
    (async () => {
      const L = (await import("leaflet")).default;
      if (!el.current) return;
      map = L.map(el.current, { scrollWheelZoom: false, zoomControl: true, attributionControl: true });
      L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; CARTO',
        maxZoom: 18,
      }).addTo(map);
      const icon = L.divIcon({
        className: "",
        html: '<span style="display:block;width:18px;height:18px;border-radius:999px;background:#F28C00;border:3px solid #fff;box-shadow:0 0 0 6px rgba(242,140,0,.25),0 4px 12px rgba(7,27,59,.4)"></span>',
        iconSize: [18, 18],
        iconAnchor: [9, 9],
      });
      if (cities.length) {
        const pts = cities.map((c) => {
          L.marker([c.lat, c.lng], { icon }).addTo(map!).bindPopup(`<strong>${c.name} — ${c.state}</strong>${c.note ? `<br/>${c.note}` : ""}`);
          return [c.lat, c.lng] as [number, number];
        });
        map.fitBounds(L.latLngBounds(pts).pad(0.4), { maxZoom: 10 });
      } else {
        map.setView([-15.8, -50], 4);
      }
    })();
    return () => { map?.remove(); };
  }, [cities]);
  return <div ref={el} className="h-full min-h-[380px] w-full" aria-label="Mapa das regiões atendidas" />;
}
