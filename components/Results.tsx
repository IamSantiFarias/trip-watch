// components/Results.tsx
"use client";

import Image from "next/image";
import { RecommendationResponse } from "@/lib/recomendation";
import { MediaItem } from "@/lib/omdb";

interface ResultsProps {
  data: RecommendationResponse;
}

function MediaCard({ item }: { item: MediaItem }) {
  const hours = item.runtimeMinutes ? Math.floor(item.runtimeMinutes / 60) : 0;
  const mins = item.runtimeMinutes ? item.runtimeMinutes % 60 : 0;
  const durationLabel = hours > 0 ? `${hours}h ${mins}min` : `${mins}min`;

  const year = item.releaseDate?.split("-")[0] || "";
  const rating = item.voteAverage?.toFixed(1) || "—";

  return (
    <div className="media-card">
      <div className="media-poster">
        {item.posterPath ? (
          <Image
            src={item.posterPath}
            alt={item.title}
            fill
            style={{ objectFit: "cover" }}
            sizes="(max-width: 768px) 50vw, 200px"
          />
        ) : (
          <div className="no-poster">
            {item.mediaType === "movie" ? "🎬" : "📺"}
          </div>
        )}
        <div className="media-badge">
          {item.mediaType === "movie" ? "Película" : "Serie"}
        </div>
      </div>

      <div className="media-info">
        <h3 className="media-title">{item.title}</h3>
        <div className="media-meta">
          <span className="rating">⭐ {rating}</span>
          <span className="year">{year}</span>
          {item.runtimeMinutes && (
            <span className="duration">🕐 {durationLabel}</span>
          )}
        </div>
        {item.genres.length > 0 && (
          <div className="genres">
            {item.genres.slice(0, 2).map((g) => (
              <span key={g} className="genre-tag">
                {g}
              </span>
            ))}
          </div>
        )}
        <p className="media-overview">
          {item.overview?.slice(0, 100)}
          {item.overview?.length > 100 ? "..." : ""}
        </p>
      </div>
    </div>
  );
}

export default function Results({ data }: ResultsProps) {
  const { trip, recommendations, summary } = data;
  const { movies, series } = recommendations;

  const hours = Math.floor(trip.durationMinutes / 60);
  const mins = trip.durationMinutes % 60;

  return (
    <div className="results-container">
      {/* Trip summary */}
      <div className="trip-summary">
        <div className="trip-stat">
          <span className="stat-icon">🗺️</span>
          <div>
            <span className="stat-label">Distancia</span>
            <span className="stat-value">{trip.distanceText}</span>
          </div>
        </div>
        <div className="trip-stat">
          <span className="stat-icon">⏱️</span>
          <div>
            <span className="stat-label">Duración</span>
            <span className="stat-value">
              {hours > 0 ? `${hours}h ${mins}min` : `${mins}min`}
            </span>
          </div>
        </div>
        <div className="trip-stat">
          <span className="stat-icon">🎥</span>
          <div>
            <span className="stat-label">Recomendaciones</span>
            <span className="stat-value">
              {movies.length + series.length} títulos
            </span>
          </div>
        </div>
      </div>

      <p className="trip-description">{summary}</p>

      {/* Movies */}
      {movies.length > 0 && (
        <section className="media-section">
          <h2 className="section-title">
            <span>🎬</span> Películas para el viaje
          </h2>
          <div className="media-grid">
            {movies.map((m) => (
              <MediaCard key={m.id} item={m} />
            ))}
          </div>
        </section>
      )}

      {/* Series */}
      {series.length > 0 && (
        <section className="media-section">
          <h2 className="section-title">
            <span>📺</span> Series para el viaje
          </h2>
          <div className="media-grid">
            {series.map((s) => (
              <MediaCard key={s.id} item={s} />
            ))}
          </div>
        </section>
      )}

      {movies.length === 0 && series.length === 0 && (
        <div className="no-results">
          <span>😔</span>
          <p>No se encontraron recomendaciones para este viaje.</p>
        </div>
      )}
    </div>
  );
}