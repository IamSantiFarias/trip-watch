// lib/openroute.ts
// Wrapper para OpenRouteService API (gratuita)
// Documentación: https://openrouteservice.org/dev/#/api-docs

export interface TripInfo {
  origin: string;
  destination: string;
  durationMinutes: number;
  durationText: string;
  distanceText: string;
  distanceMeters: number;
}

const BASE_URL = "https://api.openrouteservice.org";

function getApiKey() {
  const key = process.env.OPENROUTE_API_KEY;
  if (!key) throw new Error("OPENROUTE_API_KEY no está configurada");
  return key;
}

/**
 * Convierte una dirección en coordenadas [lng, lat] usando el geocoder de ORS.
 */
async function geocode(address: string): Promise<[number, number]> {
  const params = new URLSearchParams({
    api_key: getApiKey(),
    text: address,
    size: "1",
  });

  const res = await fetch(`${BASE_URL}/geocode/search?${params}`);
  if (!res.ok) throw new Error(`Error geocodificando "${address}": ${res.statusText}`);

  const data = await res.json();
  const feature = data.features?.[0];

  if (!feature) {
    throw new Error(`No se encontró la dirección: "${address}"`);
  }

  // ORS devuelve [longitude, latitude]
  const [lng, lat] = feature.geometry.coordinates;
  return [lng, lat];
}

/**
 * Formatea segundos a texto legible: "5 horas 30 min"
 */
function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  if (hours > 0 && mins > 0) return `${hours} h ${mins} min`;
  if (hours > 0) return `${hours} h`;
  return `${mins} min`;
}

/**
 * Formatea metros a texto legible: "404 km" o "850 m"
 */
function formatDistance(meters: number): string {
  if (meters >= 1000) return `${(meters / 1000).toFixed(1)} km`;
  return `${meters} m`;
}

/**
 * Calcula la duración y distancia entre dos direcciones usando ORS Directions.
 */
export async function getTripDuration(
  origin: string,
  destination: string
): Promise<TripInfo> {
  // 1. Geocodificar ambas direcciones en paralelo
  const [[originLng, originLat], [destLng, destLat]] = await Promise.all([
    geocode(origin),
    geocode(destination),
  ]);

  // 2. Llamar al endpoint de direcciones (driving-car por defecto)
  const res = await fetch(`${BASE_URL}/v2/directions/driving-car`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: getApiKey(),
    },
    body: JSON.stringify({
      coordinates: [
        [originLng, originLat],
        [destLng, destLat],
      ],
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`OpenRouteService error: ${err}`);
  }

  const data = await res.json();
  const segment = data.routes?.[0]?.summary;

  if (!segment) {
    throw new Error(`No se pudo calcular la ruta entre "${origin}" y "${destination}"`);
  }

  const durationSeconds: number = segment.duration; // en segundos
  const distanceMeters: number = Math.round(segment.distance); // en metros
  const durationMinutes = Math.ceil(durationSeconds / 60);

  return {
    origin,
    destination,
    durationMinutes,
    durationText: formatDuration(durationSeconds),
    distanceText: formatDistance(distanceMeters),
    distanceMeters,
  };
}