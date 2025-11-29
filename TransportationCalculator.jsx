import { useState } from "react";
import "./Calculator.css";

const currency = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
});

function TransportationCalculator() {
    const [transportMode, setTransportMode] = useState("public");
    const [publicTransport, setPublicTransport] = useState({
        dailyPass: "",
        monthlyPass: "",
        daysPerWeek: 5,
    });
    const [ownVehicle, setOwnVehicle] = useState({
        fuel: "",
        maintenance: "",
        insurance: "",
        parking: "",
        emi: "",
        distancePerDay: 20,
    });
    const [rideshare, setRideshare] = useState({
        averageCostPerRide: "",
        ridesPerDay: 2,
        daysPerWeek: 5,
    });

    const calculatePublicTransport = () => {
        const useMonthly = Number(publicTransport.monthlyPass) > 0;
        const monthly = useMonthly
            ? Number(publicTransport.monthlyPass)
            : (Number(publicTransport.dailyPass) || 0) * publicTransport.daysPerWeek * 4.33;
        return { monthly, yearly: monthly * 12 };
    };

    const calculateOwnVehicle = () => {
        const monthlyFuel = Number(ownVehicle.fuel) || 0;
        const monthlyMaintenance = Number(ownVehicle.maintenance) || 0;
        const monthlyInsurance = (Number(ownVehicle.insurance) || 0) / 12;
        const monthlyParking = Number(ownVehicle.parking) || 0;
        const monthlyEMI = Number(ownVehicle.emi) || 0;

        const monthly = monthlyFuel + monthlyMaintenance + monthlyInsurance + monthlyParking + monthlyEMI;
        return { monthly, yearly: monthly * 12 };
    };

    const calculateRideshare = () => {
        const monthly =
            (Number(rideshare.averageCostPerRide) || 0) *
            rideshare.ridesPerDay *
            rideshare.daysPerWeek *
            4.33;
        return { monthly, yearly: monthly * 12 };
    };

    const getTotals = () => {
        switch (transportMode) {
            case "public":
                return calculatePublicTransport();
            case "own":
                return calculateOwnVehicle();
            case "rideshare":
                return calculateRideshare();
            default:
                return { monthly: 0, yearly: 0 };
        }
    };

    const totals = getTotals();

    return (
        <div className="calculator">
            <div className="calculator__header">
                <h2 className="calculator__title">
                    <span className="calculator__icon">🚗</span>
                    Transportation Calculator
                </h2>
                <p className="calculator__subtitle">
                    Calculate your commute and travel expenses
                </p>
            </div>

            <div className="calculator__mode-selector">
                <button
                    className={`mode-btn ${transportMode === "public" ? "mode-btn--active" : ""}`}
                    onClick={() => setTransportMode("public")}
                >
                    <span className="mode-icon">🚌</span>
                    Public Transport
                </button>
                <button
                    className={`mode-btn ${transportMode === "own" ? "mode-btn--active" : ""}`}
                    onClick={() => setTransportMode("own")}
                >
                    <span className="mode-icon">🏍️</span>
                    Own Vehicle
                </button>
                <button
                    className={`mode-btn ${transportMode === "rideshare" ? "mode-btn--active" : ""}`}
                    onClick={() => setTransportMode("rideshare")}
                >
                    <span className="mode-icon">🚕</span>
                    Cab/Rideshare
                </button>
            </div>

            <div className="calculator__grid">
                <div className="calculator__inputs">
                    {transportMode === "public" && (
                        <>
                            <div className="input-group">
                                <label className="input-label">
                                    <span className="input-icon">🎫</span>
                                    Daily Pass Cost
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={publicTransport.dailyPass}
                                    onChange={(e) =>
                                        setPublicTransport({ ...publicTransport, dailyPass: e.target.value })
                                    }
                                    placeholder="₹0.00"
                                    className="input-field"
                                />
                            </div>
                            <div className="input-group">
                                <label className="input-label">
                                    <span className="input-icon">📅</span>
                                    Monthly Pass Cost (Optional)
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={publicTransport.monthlyPass}
                                    onChange={(e) =>
                                        setPublicTransport({ ...publicTransport, monthlyPass: e.target.value })
                                    }
                                    placeholder="₹0.00"
                                    className="input-field"
                                />
                            </div>
                            <div className="input-group">
                                <label className="input-label">
                                    <span className="input-icon">📊</span>
                                    Days per Week
                                </label>
                                <select
                                    value={publicTransport.daysPerWeek}
                                    onChange={(e) =>
                                        setPublicTransport({ ...publicTransport, daysPerWeek: Number(e.target.value) })
                                    }
                                    className="input-field"
                                >
                                    {[...Array(8)].map((_, i) => (
                                        <option key={i} value={i}>
                                            {i} days
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </>
                    )}

                    {transportMode === "own" && (
                        <>
                            <div className="input-group">
                                <label className="input-label">
                                    <span className="input-icon">⛽</span>
                                    Monthly Fuel Cost
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={ownVehicle.fuel}
                                    onChange={(e) => setOwnVehicle({ ...ownVehicle, fuel: e.target.value })}
                                    placeholder="₹0.00"
                                    className="input-field"
                                />
                            </div>
                            <div className="input-group">
                                <label className="input-label">
                                    <span className="input-icon">🔧</span>
                                    Monthly Maintenance
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={ownVehicle.maintenance}
                                    onChange={(e) => setOwnVehicle({ ...ownVehicle, maintenance: e.target.value })}
                                    placeholder="₹0.00"
                                    className="input-field"
                                />
                            </div>
                            <div className="input-group">
                                <label className="input-label">
                                    <span className="input-icon">🛡️</span>
                                    Yearly Insurance
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={ownVehicle.insurance}
                                    onChange={(e) => setOwnVehicle({ ...ownVehicle, insurance: e.target.value })}
                                    placeholder="₹0.00"
                                    className="input-field"
                                />
                            </div>
                            <div className="input-group">
                                <label className="input-label">
                                    <span className="input-icon">🅿️</span>
                                    Monthly Parking
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={ownVehicle.parking}
                                    onChange={(e) => setOwnVehicle({ ...ownVehicle, parking: e.target.value })}
                                    placeholder="₹0.00"
                                    className="input-field"
                                />
                            </div>
                            <div className="input-group">
                                <label className="input-label">
                                    <span className="input-icon">💳</span>
                                    Monthly EMI (if applicable)
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={ownVehicle.emi}
                                    onChange={(e) => setOwnVehicle({ ...ownVehicle, emi: e.target.value })}
                                    placeholder="₹0.00"
                                    className="input-field"
                                />
                            </div>
                        </>
                    )}

                    {transportMode === "rideshare" && (
                        <>
                            <div className="input-group">
                                <label className="input-label">
                                    <span className="input-icon">💰</span>
                                    Average Cost per Ride
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={rideshare.averageCostPerRide}
                                    onChange={(e) =>
                                        setRideshare({ ...rideshare, averageCostPerRide: e.target.value })
                                    }
                                    placeholder="₹0.00"
                                    className="input-field"
                                />
                            </div>
                            <div className="input-group">
                                <label className="input-label">
                                    <span className="input-icon">🔄</span>
                                    Rides per Day
                                </label>
                                <select
                                    value={rideshare.ridesPerDay}
                                    onChange={(e) =>
                                        setRideshare({ ...rideshare, ridesPerDay: Number(e.target.value) })
                                    }
                                    className="input-field"
                                >
                                    {[1, 2, 3, 4, 5, 6].map((num) => (
                                        <option key={num} value={num}>
                                            {num} ride{num > 1 ? "s" : ""}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="input-group">
                                <label className="input-label">
                                    <span className="input-icon">📊</span>
                                    Days per Week
                                </label>
                                <select
                                    value={rideshare.daysPerWeek}
                                    onChange={(e) =>
                                        setRideshare({ ...rideshare, daysPerWeek: Number(e.target.value) })
                                    }
                                    className="input-field"
                                >
                                    {[...Array(8)].map((_, i) => (
                                        <option key={i} value={i}>
                                            {i} days
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </>
                    )}
                </div>

                <div className="calculator__results">
                    <h3 className="results__title">Transportation Budget</h3>
                    <div className="results__grid">
                        <div className="result-card result-card--monthly">
                            <p className="result-label">Monthly Cost</p>
                            <p className="result-value">{currency.format(totals.monthly)}</p>
                        </div>
                        <div className="result-card result-card--yearly">
                            <p className="result-label">Yearly Cost</p>
                            <p className="result-value">{currency.format(totals.yearly)}</p>
                        </div>
                        <div className="result-card result-card--daily">
                            <p className="result-label">Daily Average</p>
                            <p className="result-value">{currency.format(totals.monthly / 30)}</p>
                        </div>
                    </div>

                    <div className="results__tips">
                        <h4 className="tips__title">💡 Transportation Tips</h4>
                        <ul className="tips__list">
                            <li>Compare monthly passes vs. daily tickets for public transport</li>
                            <li>Consider carpooling to reduce fuel and parking costs</li>
                            <li>Track actual fuel consumption to optimize driving habits</li>
                            <li>Evaluate work-from-home options to reduce commute expenses</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default TransportationCalculator;
