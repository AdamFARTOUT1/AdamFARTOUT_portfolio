"use client";
import { MapContainer, TileLayer, CircleMarker } from "react-leaflet";
import "leaflet/dist/leaflet.css";
const center = [33.5731, -7.5898];
export default function Map() {
  return (
    <MapContainer
      center={center}
      zoom={11}
      className="map"
      scrollWheelZoom={false}
      dragging={false}
      zoomControl={false}
      doubleClickZoom={false}
      touchZoom={false}
      keyboard={false}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
        url="https://basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png"
      />
      <CircleMarker
        center={center}
        radius={10}
        pathOptions={{ color: "#ffca62", fillOpacity: 0.6 }}
      />
    </MapContainer>
  );
}
