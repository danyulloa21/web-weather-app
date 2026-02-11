# Aplicación de Clima y Recomendaciones para Viajes

Aplicación web interactiva desarrollada con Vite + JavaScript vanilla para consultar clima actual, pronóstico de 5 días y recomendaciones turísticas dinámicas por ciudad.

## Demo funcional

- Enlace publicado: `pendiente`

## Características principales

- Búsqueda de ciudades con autocompletado (`Geocoding API`).
- Consulta de clima actual (`Current Weather API`).
- Pronóstico de 5 días a partir de `5 day / 3 hour forecast`.
- Recomendaciones turísticas dinámicas basadas en clima, temperatura, humedad y viento.
- Geolocalización del usuario con botón `Usar mi ubicación`.
- Persistencia en `localStorage`:
  - últimas búsquedas
  - ciudades favoritas
- Manejo de errores con mensajes UX:
  - API key faltante o inválida (`401`)
  - ciudad no encontrada (`404`)
  - límite de consultas (`429`)
  - sin conexión
  - errores de red/servidor

## UX/UI implementada

- Diseño responsive (mobile-first).
- HTML5 semántico.
- Paleta y tipografía consistentes.
- Animaciones/transiciones en cards y estados.
- Fondo dinámico según condición climática (`clear`, `clouds`, `rain`, `snow`).
- Estados visuales:
  - carga
  - éxito
  - error
  - estado vacío inicial
- Metadatos útiles en clima actual:
  - amanecer
  - atardecer
  - última actualización

## Arquitectura actual

La app fue refactorizada a una arquitectura modular para facilitar mantenimiento y escalabilidad.

```text
src/
  app/
    controllers.js   # orquesta casos de uso y eventos
    dom.js           # referencias al DOM
    state.js         # estado de UI/app
    ui.js            # renderizado y estados visuales
  lib/
    api.js           # integración OpenWeather + mapeo de errores
    config.js        # constantes y configuración
    domain.js        # lógica de dominio (forecast/recomendaciones)
    storage.js       # persistencia localStorage
    utils.js         # utilidades puras
  main.js            # bootstrap de la app
  style.css          # estilos globales
```

## Stack y APIs

- HTML5
- CSS3 (Flexbox, Grid, transiciones, animaciones)
- JavaScript vanilla (ES Modules)
- Vite
- OpenWeatherMap:
  - `geo/1.0/direct`
  - `geo/1.0/reverse`
  - `data/2.5/weather`
  - `data/2.5/forecast`

## Instalación y ejecución

1. Instalar dependencias:

```bash
npm install
```

2. Crear archivo de entorno:

```bash
cp .env.example .env
```

3. Configurar API key en `.env`:

```env
VITE_OPENWEATHER_API_KEY=tu_api_key_real
```

4. Ejecutar en desarrollo:

```bash
npm run dev
```

5. Build de producción:

```bash
npm run build
```

6. Preview local de build:

```bash
npm run preview
```

## Scripts disponibles

- `npm run dev`: levanta entorno de desarrollo.
- `npm run build`: compila para producción.
- `npm run preview`: sirve localmente la build.

## Troubleshooting rápido

- `401 Unauthorized`:
  - confirma que la variable sea `VITE_OPENWEATHER_API_KEY`.
  - reinicia Vite después de modificar `.env`.
  - espera unos minutos si la cuenta/API key es nueva.
- Sin resultados:
  - prueba `Ciudad, País` (ej: `Lima, PE`).
- Geolocalización no funciona:
  - habilita permisos de ubicación en el navegador.

## Capturas sugeridas para entrega

- Pantalla principal (estado vacío).
- Búsqueda con autocompletado.
- Resultado con clima actual y pronóstico.
- Recomendaciones + favoritas/últimas búsquedas.
