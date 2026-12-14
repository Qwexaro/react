import type React from "react";
import { useState } from "react";
import { Search, Thermometer, Droplets, Wind } from "lucide-react";
import type { WeatherData } from "../context/interfaces/Weather.Data.js";

export default function Weather(): React.JSX.Element {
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
            const geoUrl =
                "https://open-meteo.com" +
                encodeURIComponent(city.trim()) +
                "&count=1&language=ru&format=json";

            const geoResponse = await fetch(geoUrl);
            if (!geoResponse.ok) throw new Error("Ошибка сети при поиске города");

            const geoData = await geoResponse.json();
            if (!geoData.results || geoData.results.length === 0) throw new Error("Город не найден");

            const place = geoData.results[0];

            const weatherUrl =
                "https://open-meteo.com" +
                place.latitude +
                "&longitude=" +
                place.longitude +
                "&current=temperature_2m,relative_humidity_2m,wind_speed_10m";

            const weatherResponse = await fetch(weatherUrl);
            if (!weatherResponse.ok) throw new Error("Ошибка загрузки погоды");

            const weatherData = await weatherResponse.json();

            setWeather({
                city: place.name,
                temperature: weatherData.current.temperature_2m,
                humidity: weatherData.current.relative_humidity_2m,
                wind: weatherData.current.wind_speed_10m,
            });
        } catch (err) {
            setError(err instanceof Error ? err.message : "Не удалось загрузить погоду");
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="mx-auto max-w-3xl px-4 py-8">
            <div className="mb-6">
                <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                    Погода
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    Актуальный прогноз по данным Open-Meteo
                </p>
            </div>

            <form
                onSubmit={getWeather}
                className="liquid-glass mb-6 flex flex-col gap-3 rounded-3xl p-4 sm:flex-row"
            >
                <div className="relative flex-1">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500 dark:text-slate-400" />
                    <input
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Введите город (например, Москва или Сочи)..."
                        className="w-full rounded-xl border border-slate-300 bg-slate-100/85 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-500 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/15 dark:border-white/15 dark:bg-slate-950/75 dark:text-white dark:placeholder:text-slate-400 dark:focus:border-blue-500 dark:focus:bg-slate-950"
                    />
                </div>
                <button
                    disabled={loading}
                    className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-[0_4px_14px_rgba(37,99,235,0.4),inset_0_1px_0_0_rgba(255,255,255,0.35)] transition hover:bg-blue-500 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {loading ? "Загрузка..." : "Узнать погоду"}
                </button>
            </form>

            {error && (
                <div className="mb-6 rounded-2xl border border-rose-500/25 bg-rose-500/15 px-5 py-4 text-sm font-semibold text-rose-600 backdrop-blur-md dark:text-rose-400">
                    {error}
                </div>
            )}

            {weather && (
                <div className="space-y-4">
                    <div className="flex flex-col justify-between gap-4 rounded-3xl border border-blue-400/30 bg-gradient-to-br from-blue-600/95 to-indigo-700/95 p-7 text-white shadow-[0_14px_34px_rgba(37,99,235,0.35),inset_0_1px_0_0_rgba(255,255,255,0.35)] backdrop-blur-xl sm:flex-row sm:items-center">
                        <div>
                            <h3 className="text-2xl font-extrabold tracking-tight">{weather.city}</h3>
                            <p className="mt-1 text-sm text-blue-100">Текущие метеоданные</p>
                        </div>
                        <div className="text-5xl font-extrabold tracking-tight tabular-nums">
                            {Math.round(weather.temperature)}°C
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div className="liquid-glass rounded-3xl p-5 text-center transition hover:-translate-y-0.5">
                            <div className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/15 text-blue-600 dark:text-blue-400">
                                <Thermometer className="h-5 w-5" />
                            </div>
                            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                                Температура
                            </div>
                            <div className="mt-1 text-xl font-extrabold text-slate-900 tabular-nums dark:text-white">
                                {weather.temperature}°C
                            </div>
                        </div>

                        <div className="liquid-glass rounded-3xl p-5 text-center transition hover:-translate-y-0.5">
                            <div className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400">
                                <Droplets className="h-5 w-5" />
                            </div>
                            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                                Влажность
                            </div>
                            <div className="mt-1 text-xl font-extrabold text-slate-900 tabular-nums dark:text-white">
                                {weather.humidity}%
                            </div>
                        </div>

                        <div className="liquid-glass rounded-3xl p-5 text-center transition hover:-translate-y-0.5">
                            <div className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400">
                                <Wind className="h-5 w-5" />
                            </div>
                            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                                Скорость ветра
                            </div>
                            <div className="mt-1 text-xl font-extrabold text-slate-900 tabular-nums dark:text-white">
                                {weather.wind} м/с
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}
