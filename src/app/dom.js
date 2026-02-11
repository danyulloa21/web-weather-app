export function getDOM() {
  const dom = {
    form: document.querySelector("#search-form"),
    cityInput: document.querySelector("#city-input"),
    searchButton: document.querySelector('#search-form button[type="submit"]'),
    locationButton: document.querySelector("#location-btn"),
    autocompleteList: document.querySelector("#autocomplete-list"),
    formError: document.querySelector("#form-error"),
    statusMessage: document.querySelector("#status-message"),
    emptyState: document.querySelector("#empty-state"),
    recentList: document.querySelector("#recent-list"),
    favoritesList: document.querySelector("#favorites-list"),
    currentWeatherCard: document.querySelector("#current-weather"),
    forecastCard: document.querySelector("#forecast-weather"),
    recommendationsCard: document.querySelector("#recommendations-card"),
    currentCity: document.querySelector("#current-city"),
    favoriteToggle: document.querySelector("#favorite-toggle"),
    currentIcon: document.querySelector("#current-icon"),
    currentDescription: document.querySelector("#current-description"),
    currentTemp: document.querySelector("#current-temp"),
    currentFeels: document.querySelector("#current-feels"),
    currentHumidity: document.querySelector("#current-humidity"),
    currentWind: document.querySelector("#current-wind"),
    currentSunrise: document.querySelector("#current-sunrise"),
    currentSunset: document.querySelector("#current-sunset"),
    currentUpdated: document.querySelector("#current-updated"),
    forecastGrid: document.querySelector("#forecast-grid"),
    recommendationsList: document.querySelector("#recommendations-list"),
  };

  return dom;
}
