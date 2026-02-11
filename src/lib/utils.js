export function cityKey(city) {
  return `${city.name}|${city.state || ""}|${city.country || ""}|${city.lat.toFixed(3)}|${city.lon.toFixed(3)}`;
}

export function formatCityLabel(city) {
  const parts = [city.name];
  if (city.state) parts.push(city.state);
  if (city.country) parts.push(city.country);
  return parts.join(", ");
}

export function weatherIconUrl(iconCode) {
  return `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
}

export function capitalize(text) {
  if (!text) return "";
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function formatTimeWithOffset(unixSeconds, offsetSeconds = 0) {
  if (!unixSeconds) return "--:--";
  const shiftedDate = new Date((unixSeconds + offsetSeconds) * 1000);
  const hh = String(shiftedDate.getUTCHours()).padStart(2, "0");
  const mm = String(shiftedDate.getUTCMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

export function getThemeClass(mainCondition) {
  const condition = String(mainCondition || "").toLowerCase();

  if (condition === "clear") return "theme-clear";
  if (condition === "clouds") return "theme-clouds";
  if (["rain", "drizzle", "thunderstorm"].includes(condition)) return "theme-rain";
  if (condition === "snow") return "theme-snow";

  return "";
}
