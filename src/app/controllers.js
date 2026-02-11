import {
  WeatherAppError,
  fetchCityByCoordinates,
  fetchCitySuggestions,
  fetchCurrentWeather,
  fetchForecast,
} from "../lib/api.js";
import { API_KEY, AUTOCOMPLETE_LIMIT, AUTOCOMPLETE_MIN_LENGTH, STORAGE_KEYS } from "../lib/config.js";
import { readStorage, writeStorage } from "../lib/storage.js";
import { cityKey, formatCityLabel } from "../lib/utils.js";
import { getDOM } from "./dom.js";
import { createState } from "./state.js";
import {
  clearFormError,
  hideAutocomplete,
  hideEmptyState,
  renderAutocomplete,
  renderCurrentWeather,
  renderFavoriteCities,
  renderForecast,
  renderRecommendations,
  renderRecentCities,
  setBusyState,
  showFormError,
  showStatus,
  updateAutocompleteHighlight,
  updateFavoriteButton,
} from "./ui.js";

export function initializeApp() {
  const dom = getDOM();
  const state = createState();

  if (!API_KEY) {
    showStatus(dom, state, "Falta la API key. Crea un archivo .env con VITE_OPENWEATHER_API_KEY=tu_clave.", "error");
  }

  bindEvents(dom, state);
  refreshRecentCities(dom);
  refreshFavoriteCities(dom);
}

function bindEvents(dom, state) {
  dom.form.addEventListener("submit", (event) => onSearchSubmit(event, dom, state));
  dom.cityInput.addEventListener("input", () => onCityInput(dom, state));
  dom.cityInput.addEventListener("keydown", (event) => onAutocompleteKeyboardNavigation(event, dom, state));

  dom.autocompleteList.addEventListener("click", (event) => {
    const optionButton = event.target.closest("button[data-index]");
    if (!optionButton) return;

    const index = Number(optionButton.dataset.index);
    const selectedCity = state.autocompleteResults[index];
    if (!selectedCity) return;

    dom.cityInput.value = formatCityLabel(selectedCity);
    hideAutocomplete(dom, state);
    loadWeatherForCity(selectedCity, dom, state);
  });

  dom.recentList.addEventListener("click", (event) => onListInteraction(event, "recent", dom, state));
  dom.favoritesList.addEventListener("click", (event) => onListInteraction(event, "favorites", dom, state));
  dom.favoriteToggle.addEventListener("click", () => onFavoriteToggle(dom, state));
  dom.locationButton.addEventListener("click", () => onUseLocation(dom, state));

  document.addEventListener("click", (event) => {
    const clickedInsideAutocomplete = dom.autocompleteList.contains(event.target);
    const clickedInput = event.target === dom.cityInput;
    if (!clickedInsideAutocomplete && !clickedInput) {
      hideAutocomplete(dom, state);
    }
  });
}

async function onSearchSubmit(event, dom, state) {
  event.preventDefault();
  clearFormError(dom);

  const query = dom.cityInput.value.trim();
  if (query.length < AUTOCOMPLETE_MIN_LENGTH) {
    showFormError(dom, "Escribe al menos 2 caracteres para buscar una ciudad.");
    return;
  }

  if (!API_KEY) {
    showStatus(dom, state, "No se puede consultar el clima porque no hay API key configurada.", "error");
    return;
  }

  try {
    setBusyState(dom, true);
    showStatus(dom, state, "Buscando ciudad y validando resultados...", "loading");

    const results = await fetchCitySuggestions(query, 1, API_KEY);
    const city = results[0];

    if (!city) {
      throw new WeatherAppError("No encontramos esa ciudad. Prueba con nombre + pais (ejemplo: Lima, PE).");
    }

    hideAutocomplete(dom, state);
    await loadWeatherForCity(city, dom, state, { manageBusy: false });
  } catch (error) {
    handleRequestError(error, dom, state);
  } finally {
    setBusyState(dom, false);
  }
}

function onCityInput(dom, state) {
  clearFormError(dom);
  state.selectedAutocompleteIndex = -1;

  const query = dom.cityInput.value.trim();
  if (query.length < AUTOCOMPLETE_MIN_LENGTH) {
    hideAutocomplete(dom, state);
    return;
  }

  if (state.autocompleteTimeoutId) {
    clearTimeout(state.autocompleteTimeoutId);
  }

  state.autocompleteTimeoutId = setTimeout(async () => {
    try {
      const results = await fetchCitySuggestions(query, AUTOCOMPLETE_LIMIT, API_KEY);
      renderAutocomplete(dom, state, results);
    } catch {
      hideAutocomplete(dom, state);
    }
  }, 280);
}

function onAutocompleteKeyboardNavigation(event, dom, state) {
  if (!state.autocompleteResults.length || dom.autocompleteList.hidden) return;

  if (event.key === "ArrowDown") {
    event.preventDefault();
    state.selectedAutocompleteIndex = (state.selectedAutocompleteIndex + 1) % state.autocompleteResults.length;
    updateAutocompleteHighlight(dom, state);
  } else if (event.key === "ArrowUp") {
    event.preventDefault();
    state.selectedAutocompleteIndex =
      (state.selectedAutocompleteIndex - 1 + state.autocompleteResults.length) % state.autocompleteResults.length;
    updateAutocompleteHighlight(dom, state);
  } else if (event.key === "Enter" && state.selectedAutocompleteIndex >= 0) {
    event.preventDefault();

    const selectedCity = state.autocompleteResults[state.selectedAutocompleteIndex];
    dom.cityInput.value = formatCityLabel(selectedCity);
    hideAutocomplete(dom, state);
    loadWeatherForCity(selectedCity, dom, state);
  } else if (event.key === "Escape") {
    hideAutocomplete(dom, state);
  }
}

async function onUseLocation(dom, state) {
  clearFormError(dom);

  if (!navigator.geolocation) {
    showStatus(dom, state, "Tu navegador no soporta geolocalizacion.", "error");
    return;
  }

  if (!API_KEY) {
    showStatus(dom, state, "No se puede consultar el clima porque no hay API key configurada.", "error");
    return;
  }

  setBusyState(dom, true);
  showStatus(dom, state, "Obteniendo tu ubicacion...", "loading");

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const { latitude, longitude } = position.coords;
      try {
        const city = await fetchCityByCoordinates(latitude, longitude, API_KEY);
        dom.cityInput.value = formatCityLabel(city);
        await loadWeatherForCity(city, dom, state, { manageBusy: false });
      } catch (error) {
        handleRequestError(error, dom, state);
      } finally {
        setBusyState(dom, false);
      }
    },
    (error) => {
      setBusyState(dom, false);
      if (error.code === error.PERMISSION_DENIED) {
        showStatus(dom, state, "No tenemos permiso de ubicacion. Activalo en tu navegador e intenta otra vez.", "error");
        return;
      }
      if (error.code === error.TIMEOUT) {
        showStatus(dom, state, "La ubicacion tardo demasiado. Intenta de nuevo.", "error");
        return;
      }
      showStatus(dom, state, "No se pudo obtener tu ubicacion actual.", "error");
    },
    { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
  );
}

async function loadWeatherForCity(city, dom, state, { manageBusy = true } = {}) {
  if (!city || !Number.isFinite(city.lat) || !Number.isFinite(city.lon)) {
    showStatus(dom, state, "La ciudad seleccionada no es valida.", "error");
    return;
  }

  try {
    if (manageBusy) setBusyState(dom, true);
    showStatus(dom, state, "Consultando clima actual y pronostico...", "loading");

    const [currentData, forecastData] = await Promise.all([
      fetchCurrentWeather(city.lat, city.lon, API_KEY),
      fetchForecast(city.lat, city.lon, API_KEY),
    ]);

    state.currentSelectedCity = city;

    renderCurrentWeather(dom, city, currentData);
    renderForecast(dom, forecastData);
    renderRecommendations(dom, currentData);

    updateRecentCities(city);
    refreshRecentCities(dom);
    refreshFavoriteButton(dom, state);

    hideEmptyState(dom);
    showStatus(dom, state, `Listo. Datos actualizados para ${formatCityLabel(city)}.`, "success", {
      autoHideMs: 3200,
    });
  } catch (error) {
    handleRequestError(error, dom, state);
  } finally {
    if (manageBusy) setBusyState(dom, false);
  }
}

function onFavoriteToggle(dom, state) {
  if (!state.currentSelectedCity) return;

  const favorites = readStorage(STORAGE_KEYS.favorites, []);
  const key = cityKey(state.currentSelectedCity);
  const exists = favorites.some((city) => cityKey(city) === key);

  let updated;
  if (exists) {
    updated = favorites.filter((city) => cityKey(city) !== key);
    showStatus(dom, state, `${formatCityLabel(state.currentSelectedCity)} eliminada de favoritas.`, "success");
  } else {
    updated = [state.currentSelectedCity, ...favorites].slice(0, 20);
    showStatus(dom, state, `${formatCityLabel(state.currentSelectedCity)} agregada a favoritas.`, "success");
  }

  writeStorage(STORAGE_KEYS.favorites, updated);
  refreshFavoriteCities(dom);
  refreshFavoriteButton(dom, state);
}

function onListInteraction(event, type, dom, state) {
  const button = event.target.closest("button[data-city-key]");
  if (!button) return;

  const cityKeyValue = button.dataset.cityKey;
  if (!cityKeyValue) return;

  const sourceList = readStorage(type === "recent" ? STORAGE_KEYS.recent : STORAGE_KEYS.favorites, []);
  const targetCity = sourceList.find((city) => cityKey(city) === cityKeyValue);
  if (!targetCity) return;

  const action = button.dataset.action;
  if (action === "remove" && type === "favorites") {
    const updated = sourceList.filter((city) => cityKey(city) !== cityKeyValue);
    writeStorage(STORAGE_KEYS.favorites, updated);
    refreshFavoriteCities(dom);
    refreshFavoriteButton(dom, state);
    return;
  }

  dom.cityInput.value = formatCityLabel(targetCity);
  loadWeatherForCity(targetCity, dom, state);
}

function updateRecentCities(city) {
  const recent = readStorage(STORAGE_KEYS.recent, []);
  const unique = [city, ...recent.filter((item) => cityKey(item) !== cityKey(city))].slice(0, 8);
  writeStorage(STORAGE_KEYS.recent, unique);
}

function refreshRecentCities(dom) {
  const recent = readStorage(STORAGE_KEYS.recent, []);
  renderRecentCities(dom, recent);
}

function refreshFavoriteCities(dom) {
  const favorites = readStorage(STORAGE_KEYS.favorites, []);
  renderFavoriteCities(dom, favorites);
}

function refreshFavoriteButton(dom, state) {
  const favorites = readStorage(STORAGE_KEYS.favorites, []);
  updateFavoriteButton(dom, state.currentSelectedCity, favorites);
}

function handleRequestError(error, dom, state) {
  if (!navigator.onLine) {
    showStatus(dom, state, "Sin conexion a internet. Verifica tu red e intenta nuevamente.", "error");
    return;
  }

  const message = error instanceof Error ? error.message : "Ocurrio un error inesperado al consultar el clima.";
  showStatus(dom, state, message, "error");
}
