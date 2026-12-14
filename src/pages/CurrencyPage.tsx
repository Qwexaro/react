import React, { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";

interface CBRValuteItem {
  ID: string;
  NumCode: string;
  CharCode: string;
  Nominal: number;
  Name: string;
  Value: number;
  Previous: number;
}

interface CBRResponse {
  Date: string;
  PreviousDate: string;
  PreviousURL: string;
  Timestamp: string;
  Valute: Record<string, CBRValuteItem>;
}

interface CurrencyCardData {
  code: string;
  name: string;
  value: number;
  previous: number;
}

const TARGET_CODES = ["USD", "EUR", "GBP", "CNY"];

export default function CurrencyPage(): React.JSX.Element {
  const [currencies, setCurrencies] = useState<CurrencyCardData[]>([]);
  const [date, setDate] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  async function getCurrencies() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("https://www.cbr-xml-daily.ru/daily_json.js");

      if (!response.ok) {
        throw new Error("Ошибка получения курсов валют");
      }

      const data: CBRResponse = await response.json();

      const result: CurrencyCardData[] = TARGET_CODES.reduce<CurrencyCardData[]>(
        (acc, code) => {
          const currency = data.Valute[code];
          if (currency) {
            acc.push({
              code: currency.CharCode,
              name: currency.Name,
              value: currency.Value / currency.Nominal,
              previous: currency.Previous / currency.Nominal,
            });
          }
          return acc;
        },
        []
      );

      setCurrencies(result);
      setDate(data.Date);
    } catch (err) {
      setError("Не удалось загрузить курсы валют");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    getCurrencies();
  }, []);

  return (
    <section className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Курсы валют ЦБ РФ
          </h2>
          {date && (
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Дата обновления: {new Date(date).toLocaleDateString("ru-RU")}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={getCurrencies}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_4px_14px_rgba(37,99,235,0.4),inset_0_1px_0_0_rgba(255,255,255,0.35)] transition hover:bg-blue-500 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          <span>{loading ? "Обновление..." : "Обновить"}</span>
        </button>
      </div>

      {loading && (
        <div className="liquid-glass rounded-3xl p-12 text-center text-sm font-semibold text-slate-600 dark:text-slate-400">
          Загрузка курсов...
        </div>
      )}

      {error && (
        <div className="mb-6 rounded-2xl border border-rose-500/25 bg-rose-500/15 px-5 py-4 text-sm font-semibold text-rose-600 backdrop-blur-md dark:text-rose-400">
          {error}
        </div>
      )}

      {!loading && !error && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {currencies.map((currency) => {
            const difference = currency.value - currency.previous;
            const isUp = difference > 0;
            const isDown = difference < 0;

            return (
              <div
                key={currency.code}
                className="liquid-glass rounded-3xl p-6 transition hover:-translate-y-0.5 hover:shadow-[0_14px_40px_rgba(15,23,42,0.12)] dark:hover:shadow-[0_14px_40px_rgba(0,0,0,0.65)]"
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-lg font-extrabold tracking-wide text-blue-600 dark:text-blue-400">
                    {currency.code}
                  </span>
                  <span className="rounded-lg border border-slate-300/80 bg-slate-100/85 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:border-white/10 dark:bg-white/10 dark:text-slate-300">
                    за 1 ед.
                  </span>
                </div>

                <div className="mb-4 text-sm font-medium text-slate-600 dark:text-slate-400">
                  {currency.name}
                </div>

                <div className="text-2xl font-extrabold tracking-tight text-slate-900 tabular-nums dark:text-white">
                  {currency.value.toFixed(2)} ₽
                </div>

                <div
                  className={`mt-3 inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold tabular-nums ${isUp
                      ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                      : isDown
                        ? "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                        : "bg-slate-200/75 text-slate-600 dark:bg-white/10 dark:text-slate-400"
                    }`}
                >
                  {isUp ? "▲" : isDown ? "▼" : "-"} {Math.abs(difference).toFixed(4)} ₽
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
