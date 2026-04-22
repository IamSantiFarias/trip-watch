// lib/omdb.ts
// Wrapper para OMDB API (gratuita)
// Documentación: https://www.omdbapi.com/

export type MediaType = "movie" | "tv";

export interface MediaItem {
  id: string;
  title: string;
  overview: string;
  posterPath: string | null;
  voteAverage: number;
  releaseDate: string;
  mediaType: MediaType;
  runtimeMinutes?: number;
  genres: string[];
}

const BASE_URL = "https://www.omdbapi.com";

function getApiKey() {
  const key = process.env.OMDB_API_KEY;
  if (!key) throw new Error("OMDB_API_KEY no está configurada");
  return key;
}

async function omdbFetch(params: Record<string, string>): Promise<any> {
  const query = new URLSearchParams({ apikey: getApiKey(), ...params });
  const res = await fetch(`${BASE_URL}/?${query}`);
  if (!res.ok) throw new Error(`OMDB error: ${res.statusText}`);
  const data = await res.json();
  if (data.Response === "False") throw new Error(data.Error || "OMDB no encontró resultados");
  return data;
}

// Parsea el runtime de OMDB: "120 min" → 120
function parseRuntime(runtime: string): number {
  if (!runtime || runtime === "N/A") return 0;
  const match = runtime.match(/(\d+)/);
  return match ? parseInt(match[1]) : 0;
}

// Parsea el rating: "7.5" → 7.5
function parseRating(rating: string): number {
  const n = parseFloat(rating);
  return isNaN(n) ? 0 : n;
}

// Convierte un resultado de OMDB en MediaItem
function mapToMediaItem(data: any, mediaType: MediaType): MediaItem {
  return {
    id: data.imdbID,
    title: data.Title,
    overview: data.Plot !== "N/A" ? data.Plot : "",
    posterPath: data.Poster !== "N/A" ? data.Poster : null,
    voteAverage: parseRating(data.imdbRating),
    releaseDate: data.Year || "",
    mediaType,
    runtimeMinutes: parseRuntime(data.Runtime),
    genres: data.Genre !== "N/A" ? data.Genre.split(", ") : [],
  };
}

// Lista de películas populares para buscar por título
// OMDB no tiene endpoint de "populares", así que buscamos por términos comunes
const POPULAR_MOVIE_SEARCHES = [
  "Avengers", "Inception", "Interstellar", "The Dark Knight",
  "Parasite", "Joker", "Dune", "Oppenheimer", "Barbie",
  "Top Gun", "Spider-Man", "Thor", "Iron Man", "Batman",
  "Matrix", "Gladiator", "Titanic", "Avatar", "Moana",
];

const POPULAR_SERIES_SEARCHES = [
  "Breaking Bad", "Game of Thrones", "Stranger Things",
  "The Office", "Friends", "Sherlock", "Chernobyl",
  "Narcos", "Peaky Blinders", "Dark", "Squid Game",
  "The Crown", "Ozark", "Mindhunter", "Lost",
];

/**
 * Busca películas que duren <= durationMinutes
 */
export async function getMoviesForDuration(
  durationMinutes: number
): Promise<MediaItem[]> {
  const results: MediaItem[] = [];

  for (const term of POPULAR_MOVIE_SEARCHES) {
    if (results.length >= 6) break;

    try {
      // Búsqueda por título
      const searchData = await omdbFetch({ s: term, type: "movie" });
      const hits = searchData.Search?.slice(0, 3) || [];

      for (const hit of hits) {
        if (results.length >= 6) break;
        if (results.find((r) => r.id === hit.imdbID)) continue;

        try {
          // Obtener detalle con runtime
          const detail = await omdbFetch({ i: hit.imdbID, plot: "short" });
          const runtime = parseRuntime(detail.Runtime);

          if (runtime > 0 && runtime <= durationMinutes) {
            results.push(mapToMediaItem(detail, "movie"));
          }
        } catch {
          continue;
        }
      }
    } catch {
      continue;
    }
  }

  return results.sort((a, b) => b.voteAverage - a.voteAverage);
}

/**
 * Busca series donde al menos 1 episodio cabe en durationMinutes.
 * OMDB devuelve runtime por episodio para series.
 */
export async function getSeriesForDuration(
  durationMinutes: number
): Promise<MediaItem[]> {
  const results: MediaItem[] = [];

  for (const term of POPULAR_SERIES_SEARCHES) {
    if (results.length >= 6) break;

    try {
      const searchData = await omdbFetch({ s: term, type: "series" });
      const hits = searchData.Search?.slice(0, 2) || [];

      for (const hit of hits) {
        if (results.length >= 6) break;
        if (results.find((r) => r.id === hit.imdbID)) continue;

        try {
          const detail = await omdbFetch({ i: hit.imdbID, plot: "short" });
          const episodeRuntime = parseRuntime(detail.Runtime);

          // Si el runtime del episodio cabe en el viaje, la recomendamos
          if (episodeRuntime > 0 && episodeRuntime <= durationMinutes) {
            results.push(mapToMediaItem(detail, "tv"));
          }
        } catch {
          continue;
        }
      }
    } catch {
      continue;
    }
  }

  return results.sort((a, b) => b.voteAverage - a.voteAverage);
}