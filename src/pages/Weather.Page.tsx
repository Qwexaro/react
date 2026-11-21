import React, { useState } from "react";

interface WeatherData {
  city: string;
  country?: string | undefined;
  temperature: number;
  humidity: number;
  wind: number;
}

interface GeocodingResult {
  name: string;
  country?: string | undefined;
  latitude: number;
  longitude: number;
}

export default function WeatherPage(): React.JSX.Element {
    const [city, setCity] = useState<string>("");
    const [weather, setWeather] = useState<WeatherData | null>(null);
    const [error, setError] = useState<string>("");
    const [loading, setLoading] = useState<boolean>(false);

    async function getWeather(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!city.trim()) return;

        setLoading(true);
        setError("");
        setWeather(null);

        try {
            const response = await fetch(
                `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=10&language=ru&format=json`
            );
            const data: { results?: GeocodingResult[] } = await response.json();

            const place = data.results?.[0];
            if (!place) {
                throw new Error("Город не найден");
            }

            const responseWeather = await fetch(
                `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m`
            );

            if (!responseWeather.ok) {
                throw new Error("Ошибка загрузки погоды");
            }

            const result = await responseWeather.json();

            setWeather({
                city: place.name,
                country: place.country,
                temperature: result.current.temperature_2m,
                humidity: result.current.relative_humidity_2m,
                wind: result.current.wind_speed_10m,
            });
        } catch (err) {
            setError(err instanceof Error ? err.message : "Не удалось загрузить погоду");
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className="weather-page">
            <div className="widget-header">
                <div>
                    <h2 className="widget-title">Погода</h2>
                    <p className="widget-subtitle">Введите любой город для просмотра актуальной погоды</p>
                </div>
            </div>

            <form className="weather-form" onSubmit={getWeather}>
                <input
                    className="weather-input"
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Введите город (например, Сочи)"
                />
                <button className="btn-primary" type="submit" disabled={loading}>
                    {loading ? "Загрузка..." : "Узнать погоду"}
                </button>
            </form>

            {error && <div className="widget-error">{error}</div>}

            {weather && (
                <>
                    <div className="weather-hero">
                        <div>
                            <h3 className="weather-city">
                                {weather.city}
                                {weather.country ? `, ${weather.country}` : ""}
                            </h3>
                            <div className="weather-desc">Актуальные данные Open-Meteo</div>
                        </div>
                        <div className="weather-temp">{Math.round(weather.temperature)}°C</div>
                    </div>

                    <div className="weather-metrics">
                        <div className="weather-metric-card">
                            <div className="weather-metric-label">Температура</div>
                            <div className="weather-metric-val">{weather.temperature} °C</div>
                        </div>

                        <div className="weather-metric-card">
                            <div className="weather-metric-label">Влажность</div>
                            <div className="weather-metric-val">{weather.humidity}%</div>
                        </div>

                        <div className="weather-metric-card">
                            <div className="weather-metric-label">Ветер</div>
                            <div className="weather-metric-val">{weather.wind} км/ч</div>
                        </div>
                    </div>
                </>
            )}
        </section>
    );
}
