import { useEffect, useState } from "react";
import type { DisplayCurrency } from "../context/interfaces/Display.Currency.js";
import type { CBRResponse } from "../context/interfaces/CBR.Response.js";

function CurrencyPage(): React.JSX.Element {
    const [currencies, setCurrencies] = useState<DisplayCurrency[]>([]);
    const [date, setDate] = useState<string>("");
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>("");

    useEffect(() => {
        async function getCurrencies(): Promise<void> {
            try {
                const response = await fetch(
                    "https://cbr-xml-daily.ru/daily_json.js"
                );

                if (!response.ok) {
                    throw new Error("Ошибка получения курсов валют");
                }

                const data: CBRResponse = await response.json();
                const codes = ["USD", "EUR", "GBP", "CNY"] as const;
                const result: DisplayCurrency[] = [];

                for (const code of codes) {
                    const currency = data.Valute[code];

                    if (currency) {
                        result.push({
                            code: currency.CharCode,
                            name: currency.Name,
                            value: currency.Value / currency.Nominal,
                            previous: currency.Previous / currency.Nominal,
                        });
                    }
                }

                setCurrencies(result);
                setDate(data.Date);
            } catch (err) {
                setError("Не удалось загрузить курсы валют");
                console.error(err);
            } finally {
                setLoading(false);
            }
        }

        getCurrencies();
    }, []);

    return (
        <section className="currency">
            <h2>Курсы валют ЦБ РФ</h2>

            {loading && <p>Загрузка курсов...</p>}

            {error && <p>{error}</p>}

            {!loading && !error && (
                <>
                    <p>Дата обновления: {new Date(date).toLocaleDateString("ru-RU")}</p>

                    <div className="currency-list">
                        {currencies.map((currency) => {
                            const difference = currency.value - currency.previous;

                            return (
                                <div className="currency-item" key={currency.code}>
                                    <div>
                                        <h3>{currency.code}</h3>
                                        <p>{currency.name}</p>
                                    </div>

                                    <div>
                                        <strong>
                                            {currency.value.toFixed(2)} ₽
                                        </strong>

                                        <p>
                                            {difference > 0 ? "▲" : difference < 0 ? "▼" : "-"}
                                            {" "}
                                            {Math.abs(difference).toFixed(4)} ₽
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </>
            )}
        </section>
    );
}

export default CurrencyPage;