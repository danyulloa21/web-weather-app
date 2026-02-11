import { API_BASE } from "./config.js";

export class WeatherAppError extends Error {
  constructor(message) {
    super(message);
    this.name = "WeatherAppError";
  }
}

export async function fetchCitySuggestions(query, limit, apiKey) {
  const endpoint = `${API_BASE}/geo/1.0/direct?q=${encodeURIComponent(query)}&limit=${limit}&appid=${apiKey}`;
  const data = await fetchJSON(endpoint);

  return Array.isArray(data)
    ? data.map((item) => ({
        name: item.name,
        country: item.country,
        state: item.state || "",
        lat: item.lat,
        lon: item.lon,
      }))
    : [];
}

export function fetchCurrentWeather(lat, lon, apiKey) {
  const endpoint = `${API_BASE}/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&lang=es&appid=${apiKey}`;
  return fetchJSON(endpoint);
}

export function fetchForecast(lat, lon, apiKey) {
  const endpoint = `${API_BASE}/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&lang=es&appid=${apiKey}`;
  return fetchJSON(endpoint);
}

export async function fetchCityByCoordinates(lat, lon, apiKey) {
  const endpoint = `${API_BASE}/geo/1.0/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${apiKey}`;
  const data = await fetchJSON(endpoint);
  const hit = Array.isArray(data) ? data[0] : null;

  if (!hit) {
    return {
      name: "Ubicacion actual",
      country: "",
      state: "",
      lat,
      lon,
    };
  }

  return {
    name: hit.name || "Ubicacion actual",
    country: hit.country || "",
    state: hit.state || "",
    lat: hit.lat,
    lon: hit.lon,
  };
}

async function fetchJSON(url) {
  if (!navigator.onLine) {
    throw new WeatherAppError("Sin conexion a internet. Verifica tu red e intenta nuevamente.");
  }

  let response;
  try {
    response = await fetch(url);
  } catch {
    throw new WeatherAppError("No se pudo conectar con el servicio del clima. Intenta de nuevo en unos segundos.");
  }

  const payload = await safeParseJSON(response);
  if (!response.ok) {
    throw buildApiError(response.status, payload);
  }

  return payload;
}

function buildApiError(status, payload) {
  const apiMessage = typeof payload?.message === "string" ? payload.message : "";

  if (status === 401) {
    return new WeatherAppError(
      `Acceso denegado (401). Verifica tu API key en .env, espera unos minutos si la cuenta es nueva y reinicia Vite. ${apiMessage}`.trim(),
    );
  }
  if (status === 404) {
    return new WeatherAppError("No encontramos la ciudad solicitada. Prueba con otro nombre o agrega pais.");
  }
  if (status === 429) {
    return new WeatherAppError("Limite de consultas alcanzado (429). Espera un momento y vuelve a intentar.");
  }
  if (status >= 500) {
    return new WeatherAppError("OpenWeather esta temporalmente indisponible. Intenta nuevamente en unos minutos.");
  }

  return new WeatherAppError(`No se pudo obtener la informacion del clima (${status}). ${apiMessage}`.trim());
}

async function safeParseJSON(response) {
  try {
    return await response.json();
  } catch {
    return {};
  }
}
