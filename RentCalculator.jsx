import { useState } from "react";
import "./Calculator.css";

const currency = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
});

function RentCalculator() {
    const [rentDetails, setRentDetails] = useState({
        monthlyRent: "",
        maintenance: "",
        electricity: "",
        water: "",
        internet: "",
        parking: "",
        other: "",
    });

    const calculateTotal = () => {
        const monthly = Object.values(rentDetails).reduce(
            (sum, val) => sum + (Number(val) || 0),
            0
        );
        const yearly = monthly * 12;
        const perDay = monthly / 30;

        return { monthly, yearly, perDay };
    };

    const totals = calculateTotal();

    const rentBreakdown = [
        { key: "monthlyRent", label: "Base Rent", icon: "🏠" },
        { key: "maintenance", label: "Maintenance", icon: "🔧" },
        { key: "electricity", label: "Electricity", icon: "⚡" },
        { key: "water", label: "Water", icon: "💧" },
        { key: "internet", label: "Internet/WiFi", icon: "📡" },
        { key: "parking", label: "Parking", icon: "🚗" },
        { key: "other", label: "Other Charges", icon: "📋" },
    ];

    return (
        <div className="calculator">
            <div className="calculator__header">
                <h2 className="calculator__title">
                    <span className="calculator__icon">🏠</span>
                    Rent & Housing Calculator
                </h2>
                <p className="calculator__subtitle">
                    Calculate your total housing costs including utilities and maintenance
                </p>
            </div>

            <div className="calculator__grid">
                <div className="calculator__inputs">
                    {rentBreakdown.map(({ key, label, icon }) => (
                        <div key={key} className="input-group">
                            <label className="input-label">
                                <span className="input-icon">{icon}</span>
                                {label}
                            </label>
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={rentDetails[key]}
                                onChange={(e) =>
                                    setRentDetails({ ...rentDetails, [key]: e.target.value })
                                }
                                placeholder="₹0.00"
                                className="input-field"
                            />
                        </div>
                    ))}
                </div>

                <div className="calculator__results">
                    <h3 className="results__title">Housing Budget Summary</h3>
                    <div className="results__grid">
                        <div className="result-card result-card--daily">
                            <p className="result-label">Per Day</p>
                            <p className="result-value">{currency.format(totals.perDay)}</p>
                        </div>
                        <div className="result-card result-card--monthly">
                            <p className="result-label">Monthly Total</p>
                            <p className="result-value">{currency.format(totals.monthly)}</p>
                        </div>
                        <div className="result-card result-card--yearly">
                            <p className="result-label">Yearly Total</p>
                            <p className="result-value">{currency.format(totals.yearly)}</p>
                        </div>
                    </div>

                    <div className="results__breakdown">
                        <h4 className="breakdown__title">Cost Breakdown</h4>
                        <div className="breakdown__items">
                            {rentBreakdown.map(({ key, label, icon }) => {
                                const amount = Number(rentDetails[key]) || 0;
                                const percentage = totals.monthly > 0 ? (amount / totals.monthly) * 100 : 0;
                                return (
                                    <div key={key} className="breakdown__item">
                                        <div className="breakdown__header">
                                            <span className="breakdown__name">
                                                {icon} {label}
                                            </span>
                                            <span className="breakdown__amount">{currency.format(amount)}</span>
                                        </div>
                                        <div className="breakdown__bar">
                                            <div
                                                className="breakdown__fill"
                                                style={{ width: `${percentage}%` }}
                                            />
                                        </div>
                                        <span className="breakdown__percentage">{percentage.toFixed(1)}%</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="results__tips">
                        <h4 className="tips__title">💡 Housing Budget Tips</h4>
                        <ul className="tips__list">
                            <li>Rent should ideally be 30% or less of your monthly income</li>
                            <li>Consider location vs. commute cost trade-offs</li>
                            <li>Factor in one-time costs like security deposit and brokerage</li>
                            <li>Review utility bills regularly to identify savings opportunities</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default RentCalculator;
