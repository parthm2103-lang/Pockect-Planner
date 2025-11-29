import { useState } from "react";
import "./Calculator.css";

const currency = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
});

function FoodCalculator() {
    const [meals, setMeals] = useState({
        breakfast: "",
        lunch: "",
        dinner: "",
        snacks: "",
    });
    const [daysPerWeek, setDaysPerWeek] = useState({
        breakfast: 7,
        lunch: 7,
        dinner: 7,
        snacks: 7,
    });

    const calculateTotal = () => {
        const daily =
            (Number(meals.breakfast) || 0) +
            (Number(meals.lunch) || 0) +
            (Number(meals.dinner) || 0) +
            (Number(meals.snacks) || 0);

        const weekly =
            (Number(meals.breakfast) || 0) * daysPerWeek.breakfast +
            (Number(meals.lunch) || 0) * daysPerWeek.lunch +
            (Number(meals.dinner) || 0) * daysPerWeek.dinner +
            (Number(meals.snacks) || 0) * daysPerWeek.snacks;

        const monthly = weekly * 4.33;
        const yearly = monthly * 12;

        return { daily, weekly, monthly, yearly };
    };

    const totals = calculateTotal();

    return (
        <div className="calculator">
            <div className="calculator__header">
                <h2 className="calculator__title">
                    <span className="calculator__icon">🍔</span>
                    Food Expenditure Calculator
                </h2>
                <p className="calculator__subtitle">
                    Track your daily meal expenses and get monthly projections
                </p>
            </div>

            <div className="calculator__grid">
                <div className="calculator__inputs">
                    <div className="input-group">
                        <label className="input-label">
                            <span className="input-icon">🌅</span>
                            Breakfast Cost
                        </label>
                        <div className="input-row">
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={meals.breakfast}
                                onChange={(e) => setMeals({ ...meals, breakfast: e.target.value })}
                                placeholder="₹0.00"
                                className="input-field"
                            />
                            <select
                                value={daysPerWeek.breakfast}
                                onChange={(e) =>
                                    setDaysPerWeek({ ...daysPerWeek, breakfast: Number(e.target.value) })
                                }
                                className="input-select"
                            >
                                {[...Array(8)].map((_, i) => (
                                    <option key={i} value={i}>
                                        {i} days/week
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="input-group">
                        <label className="input-label">
                            <span className="input-icon">☀️</span>
                            Lunch Cost
                        </label>
                        <div className="input-row">
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={meals.lunch}
                                onChange={(e) => setMeals({ ...meals, lunch: e.target.value })}
                                placeholder="₹0.00"
                                className="input-field"
                            />
                            <select
                                value={daysPerWeek.lunch}
                                onChange={(e) =>
                                    setDaysPerWeek({ ...daysPerWeek, lunch: Number(e.target.value) })
                                }
                                className="input-select"
                            >
                                {[...Array(8)].map((_, i) => (
                                    <option key={i} value={i}>
                                        {i} days/week
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="input-group">
                        <label className="input-label">
                            <span className="input-icon">🌙</span>
                            Dinner Cost
                        </label>
                        <div className="input-row">
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={meals.dinner}
                                onChange={(e) => setMeals({ ...meals, dinner: e.target.value })}
                                placeholder="₹0.00"
                                className="input-field"
                            />
                            <select
                                value={daysPerWeek.dinner}
                                onChange={(e) =>
                                    setDaysPerWeek({ ...daysPerWeek, dinner: Number(e.target.value) })
                                }
                                className="input-select"
                            >
                                {[...Array(8)].map((_, i) => (
                                    <option key={i} value={i}>
                                        {i} days/week
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="input-group">
                        <label className="input-label">
                            <span className="input-icon">🍿</span>
                            Snacks & Beverages
                        </label>
                        <div className="input-row">
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={meals.snacks}
                                onChange={(e) => setMeals({ ...meals, snacks: e.target.value })}
                                placeholder="₹0.00"
                                className="input-field"
                            />
                            <select
                                value={daysPerWeek.snacks}
                                onChange={(e) =>
                                    setDaysPerWeek({ ...daysPerWeek, snacks: Number(e.target.value) })
                                }
                                className="input-select"
                            >
                                {[...Array(8)].map((_, i) => (
                                    <option key={i} value={i}>
                                        {i} days/week
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                <div className="calculator__results">
                    <h3 className="results__title">Your Food Budget</h3>
                    <div className="results__grid">
                        <div className="result-card result-card--daily">
                            <p className="result-label">Daily Average</p>
                            <p className="result-value">{currency.format(totals.daily)}</p>
                        </div>
                        <div className="result-card result-card--weekly">
                            <p className="result-label">Weekly Total</p>
                            <p className="result-value">{currency.format(totals.weekly)}</p>
                        </div>
                        <div className="result-card result-card--monthly">
                            <p className="result-label">Monthly Projection</p>
                            <p className="result-value">{currency.format(totals.monthly)}</p>
                        </div>
                        <div className="result-card result-card--yearly">
                            <p className="result-label">Yearly Projection</p>
                            <p className="result-value">{currency.format(totals.yearly)}</p>
                        </div>
                    </div>

                    <div className="results__breakdown">
                        <h4 className="breakdown__title">Meal Breakdown</h4>
                        <div className="breakdown__items">
                            {Object.entries(meals).map(([key, value]) => {
                                const weeklyAmount = (Number(value) || 0) * daysPerWeek[key];
                                const percentage = totals.weekly > 0 ? (weeklyAmount / totals.weekly) * 100 : 0;
                                return (
                                    <div key={key} className="breakdown__item">
                                        <div className="breakdown__header">
                                            <span className="breakdown__name">{key.charAt(0).toUpperCase() + key.slice(1)}</span>
                                            <span className="breakdown__amount">{currency.format(weeklyAmount)}/week</span>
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
                </div>
            </div>
        </div>
    );
}

export default FoodCalculator;
