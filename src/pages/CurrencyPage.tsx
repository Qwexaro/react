import React, { useEffect, useState } from "react";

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
    <section className="currency-page">
      <div className="widget-header">
        <div>
          <h2 className="widget-title">Курсы валют ЦБ РФ</h2>
          {date && (
            <p className="widget-subtitle">
              Дата обновления: {new Date(date).toLocaleDateString("ru-RU")}
            </p>
          )}
        </div>
        <button className="btn-primary" onClick={getCurrencies} disabled={loading}>
          {loading ? "Обновление..." : "Обновить"}
        </button>
      </div>

      {loading && <div className="widget-status">Загрузка курсов...</div>}

      {error && <div className="widget-error">{error}</div>}

      {!loading && !error && (
        <div className="currency-grid">
          {currencies.map((currency) => {
            const difference = currency.value - currency.previous;
            const diffClass =
              difference > 0 ? "diff-up" : difference < 0 ? "diff-down" : "";

            return (
              <div className="currency-card" key={currency.code}>
                <div className="currency-card-top">
                  <span className="currency-code">{currency.code}</span>
                  <span className="currency-nominal">за 1 ед.</span>
                </div>

                <div className="currency-name">{currency.name}</div>

                <div className="currency-value">{currency.value.toFixed(2)} ₽</div>

                <div className={`currency-diff ${diffClass}`}>
                  {difference > 0 ? "▲" : difference < 0 ? "▼" : "-"}{" "}
                  {Math.abs(difference).toFixed(4)} ₽
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
