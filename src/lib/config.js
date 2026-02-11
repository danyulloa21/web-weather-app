export const API_BASE = "https://api.openweathermap.org";
export const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;

export const STORAGE_KEYS = {
  recent: "weather_recent_cities",
  favorites: "weather_favorites",
};

export const AUTOCOMPLETE_MIN_LENGTH = 2;
export const AUTOCOMPLETE_LIMIT = 7;
