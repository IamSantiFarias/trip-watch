// components/Form.tsx
"use client";

import { useState } from "react";
import { ContentType } from "@/lib/recomendation";

interface FormProps {
  onSubmit: (origin: string, destination: string, type: ContentType) => void;
  isLoading: boolean;
}

export default function Form({ onSubmit, isLoading }: FormProps) {
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [contentType, setContentType] = useState<ContentType>("all");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!origin.trim() || !destination.trim()) return;
    onSubmit(origin.trim(), destination.trim(), contentType);
  };

  return (
    <form onSubmit={handleSubmit} className="trip-form">
      <div className="form-group">
        <label htmlFor="origin">
          <span className="label-icon">📍</span> Origen
        </label>
        <input
          id="origin"
          type="text"
          value={origin}
          onChange={(e) => setOrigin(e.target.value)}
          placeholder="Ej: Buenos Aires, Argentina"
          required
          disabled={isLoading}
        />
      </div>

      <div className="form-group">
        <label htmlFor="destination">
          <span className="label-icon">🏁</span> Destino
        </label>
        <input
          id="destination"
          type="text"
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          placeholder="Ej: Mar del Plata, Argentina"
          required
          disabled={isLoading}
        />
      </div>

      <div className="form-group">
        <label>
          <span className="label-icon">🎬</span> Tipo de contenido
        </label>
        <div className="content-type-selector">
          {(["all", "movie", "tv"] as ContentType[]).map((type) => (
            <button
              key={type}
              type="button"
              className={`type-btn ${contentType === type ? "active" : ""}`}
              onClick={() => setContentType(type)}
              disabled={isLoading}
            >
              {type === "all" ? "🎭 Todo" : type === "movie" ? "🎬 Películas" : "📺 Series"}
            </button>
          ))}
        </div>
      </div>

      <button type="submit" className="submit-btn" disabled={isLoading || !origin || !destination}>
        {isLoading ? (
          <span className="loading-text">
            <span className="spinner" /> Buscando...
          </span>
        ) : (
          "¿Qué puedo ver? →"
        )}
      </button>
    </form>
  );
}