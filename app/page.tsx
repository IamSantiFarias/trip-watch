// app/app.tsx  →  app/page.tsx (renombrar)
"use client";

import { useState } from "react";
import Form from "@/components/Form";
import Map from "@/components/Map";
import Results from "@/components/Results";
import { ContentType, RecommendationResponse } from "@/lib/recomendation";

type AppState = "idle" | "loading" | "success" | "error";

export default function HomePage() {
  const [state, setState] = useState<AppState>("idle");
  const [result, setResult] = useState<RecommendationResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [tripParams, setTripParams] = useState<{
    origin: string;
    destination: string;
  } | null>(null);

  const handleSearch = async (
    origin: string,
    destination: string,
    contentType: ContentType
  ) => {
    setState("loading");
    setErrorMsg("");
    setTripParams({ origin, destination });

    try {
      const params = new URLSearchParams({ origin, destination, type: contentType });
      const res = await fetch(`/api/recomendaciones?${params}`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Error al obtener recomendaciones");
      }

      setResult(data);
      setState("success");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Error desconocido";
      setErrorMsg(message);
      setState("error");
    }
  };

  return (
    <main className="app-main">
      {/* Header */}
      <header className="app-header">
        <div className="logo">
          <span className="logo-icon">🎬</span>
          <span className="logo-text">TripWatch</span>
        </div>
        <p className="tagline">
          Descubrí qué ver durante tu próximo viaje
        </p>
      </header>

      {/* Form */}
      <section className="form-section">
        <Form onSubmit={handleSearch} isLoading={state === "loading"} />
      </section>

      {/* Map - aparece después de buscar */}
      {tripParams && state !== "idle" && (
        <section className="map-section">
          <Map origin={tripParams.origin} destination={tripParams.destination} />
        </section>
      )}

      {/* Loading */}
      {state === "loading" && (
        <div className="loading-screen">
          <div className="loading-animation">
            <div className="film-strip">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="film-frame" style={{ animationDelay: `${i * 0.1}s` }} />
              ))}
            </div>
            <p>Calculando tu viaje y buscando contenido...</p>
          </div>
        </div>
      )}

      {/* Error */}
      {state === "error" && (
        <div className="error-card">
          <span>⚠️</span>
          <p>{errorMsg}</p>
          <button onClick={() => setState("idle")}>Intentar de nuevo</button>
        </div>
      )}

      {/* Results */}
      {state === "success" && result && (
        <section className="results-section">
          <Results data={result} />
        </section>
      )}
    </main>
  );
}