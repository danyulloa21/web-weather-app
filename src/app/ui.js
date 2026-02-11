import { buildRecommendations, pickFiveDaysForecast } from "../lib/domain.js";
import {
  capitalize,
  cityKey,
  formatCityLabel,
  formatTimeWithOffset,
  getThemeClass,
  weatherIconUrl,
} from "../lib/utils.js";

export function showFormError(dom, message) {
  dom.formError.textContent = message;
  dom.formError.hidden = false;
}

export function clearFormError(dom) {
  dom.formError.textContent = "";
  dom.formError.hidden = true;
}

export function showStatus(dom, state, message, type = "info", options = {}) {
  clearStatusTimer(state);

  dom.statusMessage.hidden = false;
  dom.statusMessage.className = `message ${type}`;
  dom.statusMessage.textContent = message;

  if (options.autoHideMs) {
    state.statusTimeoutId = setTimeout(() => {
      dom.statusMessage.hidden = true;
      dom.statusMessage.textContent = "";
      dom.statusMessage.className = "message";
      state.statusTimeoutId = null;
    }, options.autoHideMs);
  }
}

export function clearStatusTimer(state) {
  if (state.statusTimeoutId) {
    clearTimeout(state.statusTimeoutId);
    state.statusTimeoutId = null;
  }
}

export function setBusyState(dom, isBusy) {
  dom.cityInput.disabled = isBusy;
  dom.searchButton.disabled = isBusy;
  dom.locationButton.disabled = isBusy;
  dom.searchButton.textContent = isBusy ? "Consultando..." : "Consultar";
  dom.locationButton.textContent = isBusy ? "Procesando..." : "Usar mi ubicacion";
}

export function renderCurrentWeather(dom, city, data) {
  const weather = data.weather?.[0];
  const temp = Math.round(data.main?.temp ?? 0);
  const feelsLike = Math.round(data.main?.feels_like ?? 0);
  const humidity = data.main?.humidity ?? 0;
  const wind = data.wind?.speed ?? 0;

  dom.currentCity.textContent = formatCityLabel(city);
  dom.currentDescription.textContent = capitalize(weather?.description || "Sin datos");
  dom.currentIcon.src = weather?.icon ? weatherIconUrl(weather.icon) : "";
  dom.currentIcon.alt = weather?.description || "Estado del clima";
  dom.currentTemp.textContent = `${temp}°C`;
  dom.currentFeels.textContent = `${feelsLike}°C`;
  dom.currentHumidity.textContent = `${humidity}%`;
  dom.currentWind.textContent = `${wind.toFixed(1)} m/s`;

  dom.currentSunrise.textContent = formatTimeWithOffset(data.sys?.sunrise, data.timezone);
  dom.currentSunset.textContent = formatTimeWithOffset(data.sys?.sunset, data.timezone);
  dom.currentUpdated.textContent = formatTimeWithOffset(data.dt, data.timezone);

  dom.currentWeatherCard.hidden = false;
  updateWeatherTheme(weather?.main || "");
}

export function renderForecast(dom, forecastData) {
  const list = forecastData.list || [];
  const daily = pickFiveDaysForecast(list);

  dom.forecastGrid.innerHTML = "";

  daily.forEach((item) => {
    const date = new Date(item.dt * 1000);
    const dayName = new Intl.DateTimeFormat("es-ES", { weekday: "short" }).format(date);
    const dayNumber = new Intl.DateTimeFormat("es-ES", { day: "2-digit", month: "short" }).format(date);
    const description = capitalize(item.weather?.[0]?.description || "Sin datos");
    const icon = item.weather?.[0]?.icon;
    const temp = Math.round(item.main?.temp ?? 0);

    const card = document.createElement("article");
    card.className = "forecast-item";
    card.innerHTML = `
      <p class="forecast-day">${dayName}</p>
      <p class="forecast-date">${dayNumber}</p>
      <img src="${icon ? weatherIconUrl(icon) : ""}" alt="${description}" />
      <p class="forecast-temp">${temp}°C</p>
      <p class="forecast-desc">${description}</p>
    `;

    dom.forecastGrid.appendChild(card);
  });

  dom.forecastCard.hidden = false;
}

export function renderRecommendations(dom, currentData) {
  const weatherMain = currentData.weather?.[0]?.main || "";
  const temp = currentData.main?.temp ?? 0;
  const humidity = currentData.main?.humidity ?? 0;
  const wind = currentData.wind?.speed ?? 0;

  const recommendations = buildRecommendations({ weatherMain, temp, humidity, wind });
  dom.recommendationsList.innerHTML = "";

  recommendations.forEach((text) => {
    const item = document.createElement("li");
    item.textContent = text;
    dom.recommendationsList.appendChild(item);
  });

  dom.recommendationsCard.hidden = false;
}

export function renderRecentCities(dom, recent) {
  renderCityList(dom.recentList, recent, { showRemove: false, emptyMessage: "Sin busquedas todavia." });
}

export function renderFavoriteCities(dom, favorites) {
  renderCityList(dom.favoritesList, favorites, {
    showRemove: true,
    emptyMessage: "Aun no agregaste favoritas.",
  });
}

export function renderCityList(container, cities, { showRemove, emptyMessage }) {
  container.innerHTML = "";

  if (!cities.length) {
    const item = document.createElement("li");
    item.className = "empty-item";
    item.textContent = emptyMessage;
    container.appendChild(item);
    return;
  }

  cities.forEach((city) => {
    const li = document.createElement("li");
    li.className = "city-item";
    li.innerHTML = `
      <button type="button" data-city-key="${cityKey(city)}" data-action="open">
        ${formatCityLabel(city)}
      </button>
      ${
        showRemove
          ? `<button type="button" class="remove-btn" data-city-key="${cityKey(city)}" data-action="remove" aria-label="Quitar ${formatCityLabel(city)} de favoritas">x</button>`
          : ""
      }
    `;

    container.appendChild(li);
  });
}

export function updateFavoriteButton(dom, currentSelectedCity, favorites) {
  if (!currentSelectedCity) {
    dom.favoriteToggle.textContent = "Agregar a favoritas";
    return;
  }

  const isFavorite = favorites.some((city) => cityKey(city) === cityKey(currentSelectedCity));
  dom.favoriteToggle.textContent = isFavorite ? "Quitar de favoritas" : "Agregar a favoritas";
}

export function renderAutocomplete(dom, state, results) {
  dom.autocompleteList.innerHTML = "";
  state.autocompleteResults = results;

  if (!results.length) {
    hideAutocomplete(dom, state);
    return;
  }

  results.forEach((city, index) => {
    const item = document.createElement("li");
    item.innerHTML = `<button type="button" data-index="${index}" role="option">${formatCityLabel(city)}</button>`;
    dom.autocompleteList.appendChild(item);
  });

  dom.autocompleteList.hidden = false;
}

export function updateAutocompleteHighlight(dom, state) {
  const options = dom.autocompleteList.querySelectorAll("button[data-index]");

  options.forEach((button, index) => {
    if (index === state.selectedAutocompleteIndex) {
      button.classList.add("is-active");
      button.scrollIntoView({ block: "nearest" });
    } else {
      button.classList.remove("is-active");
    }
  });
}

export function hideAutocomplete(dom, state) {
  dom.autocompleteList.hidden = true;
  dom.autocompleteList.innerHTML = "";
  state.autocompleteResults = [];
  state.selectedAutocompleteIndex = -1;
}

export function updateWeatherTheme(mainCondition) {
  document.body.classList.remove("theme-clear", "theme-clouds", "theme-rain", "theme-snow");

  const themeClass = getThemeClass(mainCondition);
  if (themeClass) {
    document.body.classList.add(themeClass);
  }
}

export function hideEmptyState(dom) {
  dom.emptyState.hidden = true;
}
