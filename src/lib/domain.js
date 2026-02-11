export function pickFiveDaysForecast(entries) {
  const selectedByDay = new Map();

  for (const item of entries) {
    const date = new Date(item.dt * 1000);
    const dayKey = date.toISOString().slice(0, 10);
    const hour = date.getHours();
    const distanceToNoon = Math.abs(hour - 12);

    if (!selectedByDay.has(dayKey)) {
      selectedByDay.set(dayKey, { item, distanceToNoon });
      continue;
    }

    const currentPick = selectedByDay.get(dayKey);
    if (distanceToNoon < currentPick.distanceToNoon) {
      selectedByDay.set(dayKey, { item, distanceToNoon });
    }
  }

  return Array.from(selectedByDay.values())
    .slice(0, 5)
    .map((entry) => entry.item);
}

export function buildRecommendations({ weatherMain, temp, humidity, wind }) {
  const tips = [];

  if (weatherMain === "Clear" && temp >= 24) {
    tips.push("Ideal para playa, caminatas panorámicas y actividades al aire libre.");
  }
  if (weatherMain === "Clouds") {
    tips.push("Buen clima para recorridos urbanos, parques y fotografia de ciudad.");
  }
  if (["Rain", "Drizzle", "Thunderstorm"].includes(weatherMain)) {
    tips.push("Mejor opcion: museos, cafeterias, galerias o tours gastronomicos bajo techo.");
  }
  if (weatherMain === "Snow") {
    tips.push("Perfecto para actividades de invierno y rutas cortas en interiores.");
  }
  if (temp < 10) {
    tips.push("Lleva ropa termica y prioriza actividades en espacios cerrados.");
  } else if (temp > 32) {
    tips.push("Evita horas de mayor radiacion; hidratate y busca sombra.");
  }
  if (humidity > 80) {
    tips.push("La humedad es alta: programa descansos y actividades menos exigentes.");
  }
  if (wind > 10) {
    tips.push("Hay viento fuerte: evita miradores expuestos o actividades nauticas.");
  }
  if (!tips.length) {
    tips.push("Condiciones equilibradas para turismo general y paseos al aire libre.");
  }

  tips.push("Revisa el pronostico diario antes de salir para ajustar tu itinerario.");

  return tips;
}
