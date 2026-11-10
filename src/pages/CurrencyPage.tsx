import { useEffect, useState } from "react";
import type { DisplayCurrency } from "../context/interfaces/Display.Currency.js";
import type { CBRResponse } from "../context/interfaces/CBR.Response.js";

declare global {
    interface Window {
        CBR_XML_Daily_Ru?: (data: CBRResponse) => void;
    }
}

function CurrencyPage(): React.JSX.Element {
    const [currencies, setCurrencies] = useState<DisplayCurrency[]>([]);
    const [date, setDate] = useState<string>("");
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>("");

    useEffect(() => {
        window.CBR_XML_Daily_Ru = (data: CBRResponse) => {
            try {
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
                setError("");
            } catch (err) {
                setError("Ошибка при обработке данных валют");
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        const script = document.createElement("script");
        script.src = "https://cbr-xml-daily.ru/daily_json.js";
        script.async = true;

        script.onerror = () => {
            setError("Не удалось загрузить курсы валют (ошибка сети)");
            setLoading(false);
        };

        document.body.appendChild(script);

        return () => {
            document.body.removeChild(script);
            delete window.CBR_XML_Daily_Ru;
        };
    }, []);

    return (
        <section className="currency">
            <h2>Курсы валют ЦБ РФ</h2>

            {loading && <p>Загрузка курсов...</p>}

            {error && <p style={{ color: "red" }}>{error}</p>}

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