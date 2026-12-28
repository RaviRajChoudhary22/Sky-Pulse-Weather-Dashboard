# SkyPulse — Live Weather & 7-Day Forecast Dashboard

A responsive real-time weather dashboard built with **HTML5**, **CSS3**, and **Vanilla JavaScript (ES6+)** using the free Open-Meteo Geocoding and Weather Forecast REST APIs.

## Live Demo
`https://RaviRajChoudhary22.github.io/skypulse-weather-dashboard/`

## Key Features
- **Global City Search**: Converts city names to coordinates using the Open-Meteo Geocoding API and fetches live meteorological data.
- **Current Weather Metrics**: Displays live temperature, feels-like temperature, humidity, wind speed, and precipitation probability.
- **7-Day Forecast**: Interactive daily forecast cards showing daily highs, lows, conditions, and rain probabilities.
- **Browser Geolocation**: One-click detection of the user's current coordinates.
- **Unit Switching (°C / °F)**: Instant client-side temperature conversion without redundant network calls.
- **Recent Searches**: Persists the last 5 searched cities via `localStorage`.
- **Error & Loading Handling**: Graceful feedback for invalid city names, network failures, or denied location permissions.

## Tech Stack & APIs
- **HTML5 / CSS3** — Glassmorphism UI, CSS Grid, Flexbox, Responsive Design
- **JavaScript (ES6+)** — `async/await`, `fetch()`, Geolocation API, `localStorage`
- **APIs** — [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api) & [Open-Meteo Weather Forecast API](https://open-meteo.com/en/docs) (CC BY 4.0)

## Project Structure
```text
skypulse-weather-dashboard/
├── index.html   # Dashboard layout and semantic sections
├── style.css    # Responsive glassmorphism styles
├── script.js    # API calls, WMO weather code mapping, and state logic
└── README.md    # Project documentation
