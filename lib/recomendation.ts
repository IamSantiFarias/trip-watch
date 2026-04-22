// lib/recomendation.ts
// Motor de recomendaciones: combina Google Maps + TMDB

import { getTripDuration, TripInfo } from "../lib/openroute";
import {
  getMoviesForDuration,
  getSeriesForDuration,
  MediaItem,
} from "./omdb";

export type ContentType = "all" | "movie" | "tv";

export interface RecommendationRequest {
  origin: string;
  destination: string;
  contentType?: ContentType;
}

export interface RecommendationResponse {
  trip: TripInfo;
  recommendations: {
    movies: MediaItem[];
    series: MediaItem[];
  };
  summary: string;
}

export async function getRecommendations(
  req: RecommendationRequest
): Promise<RecommendationResponse> {
  const { origin, destination, contentType = "all" } = req;

  // 1. Obtener duración del viaje
  const trip = await getTripDuration(origin, destination);
  const { durationMinutes } = trip;

  // 2. Obtener contenido según tipo solicitado
  const [movies, series] = await Promise.all([
    contentType === "tv"
      ? Promise.resolve([])
      : getMoviesForDuration(durationMinutes),
    contentType === "movie"
      ? Promise.resolve([])
      : getSeriesForDuration(durationMinutes),
  ]);

  // 3. Construir resumen legible
  const hours = Math.floor(durationMinutes / 60);
  const mins = durationMinutes % 60;
  const durationLabel =
    hours > 0 ? `${hours}h ${mins > 0 ? `${mins}min` : ""}` : `${mins} minutos`;

  let summary = `Tu viaje de ${trip.origin.split(",")[0]} a ${trip.destination.split(",")[0]} dura aproximadamente ${durationLabel} (${trip.distanceText}). `;

  if (movies.length > 0 && series.length > 0) {
    summary += `Podés ver ${movies.length} película${movies.length > 1 ? "s" : ""} completa${movies.length > 1 ? "s" : ""} o arrancar ${series.length} serie${series.length > 1 ? "s" : ""} durante el trayecto.`;
  } else if (movies.length > 0) {
    summary += `Tenés tiempo para ${movies.length} película${movies.length > 1 ? "s" : ""} completa${movies.length > 1 ? "s" : ""}.`;
  } else if (series.length > 0) {
    summary += `Podés ver episodios de ${series.length} serie${series.length > 1 ? "s" : ""} recomendadas.`;
  } else {
    summary += "El viaje es muy corto para contenido completo, ¡pero aprovechá igual!";
  }

  return {
    trip,
    recommendations: { movies, series },
    summary,
  };
}