import type React from "react";
import { useState } from "react";
import type { WeatherData } from "../context/interfaces/Weather.Data.js";

function Weather(): React.JSX.Element {

    const [city, setCity] = useState<string>("");

    const [weather, setWeather] = useState<WeatherData | null>(null);

    const [error, setError] = useState<string>("");

    const [loading, setLoading] = useState<boolean>(false);

    const getWeather = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {

        e.preventDefault();

        if (!city.trim()) return;

        setLoading(true);

        setError("");

        setWeather(null);

        try {

            const geoResponse = await fetch(
                `https://open-meteo.com{encodeURIComponent(city)}&count=1&language=ru&format=json`
            );

            if (!geoResponse.ok) throw new Error("Ошибка сети при поиске города");

            const geoData = await geoResponse.json();

            if (!geoData.results || geoData.results.length === 0) throw new Error("Город не найден");

            const place = geoData.results[0];

            const weatherResponse = await fetch(
                `https://open-meteo.com{place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m`
            );

            if (!weatherResponse.ok) throw new Error("Ошибка загрузки погоды");

            const weatherData = await weatherResponse.json();

            setWeather({

                city: place.name,

                temperature: weatherData.current.temperature_2m,

                humidity: weatherData.current.relative_humidity_2m,

                wind: weatherData.current.wind_speed_10m,

            });

        } catch (err) {

            if (err instanceof Error) setError(err.message);

            else setError("Не удалось загрузить погоду");

        } finally {

            setLoading(false);

        }

    };

    return (
        <section className="weather">
            <h2>Погода</h2>

            <form onSubmit={getWeather}>
                <input
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Введите город"
                />
                <button disabled={loading}>
                    {loading ? "Загрузка..." : "Узнать погоду"}
                </button>
            </form>

            {error && <p style={{ color: "red" }}>{error}</p>}

            {weather && (
                <div>
                    <h3>{weather.city}</h3>
                    <p>Температура: {weather.temperature}°C</p>
                    <p>Влажность: {weather.humidity}%</p>
                    <p>Ветер: {weather.wind} м/с</p>
                </div>
            )}
        </section>
    );
}

export default Weather;