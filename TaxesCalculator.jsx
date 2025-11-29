import { useState } from "react";
import "./Calculator.css";

const currency = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
});

function TaxesCalculator() {
    const [income, setIncome] = useState({
        salary: "",
        bonus: "",
        otherIncome: "",
    });
    const [deductions, setDeductions] = useState({
        section80C: "",
        section80D: "",
        homeLoanInterest: "",
        nps: "",
        other: "",
    });
    const [regime, setRegime] = useState("old"); // old or new

    const calculateTax = () => {
        const totalIncome =
            (Number(income.salary) || 0) +
            (Number(income.bonus) || 0) +
            (Number(income.otherIncome) || 0);

        const totalDeductions =
            regime === "old"
                ? Math.min(
                    (Number(deductions.section80C) || 0) +
                    (Number(deductions.section80D) || 0) +
                    (Number(deductions.homeLoanInterest) || 0) +
                    (Number(deductions.nps) || 0) +
                    (Number(deductions.other) || 0),
                    250000
                )
                : 0;

        const taxableIncome = Math.max(totalIncome - totalDeductions, 0);

        let tax = 0;

        if (regime === "old") {
            // Old tax regime slabs (FY 2024-25)
            if (taxableIncome <= 250000) tax = 0;
            else if (taxableIncome <= 500000) tax = (taxableIncome - 250000) * 0.05;
            else if (taxableIncome <= 1000000) {
                tax = 12500 + (taxableIncome - 500000) * 0.2;
            } else {
                tax = 12500 + 100000 + (taxableIncome - 1000000) * 0.3;
            }
        } else {
            // New tax regime slabs (FY 2024-25)
            if (taxableIncome <= 300000) tax = 0;
            else if (taxableIncome <= 600000) tax = (taxableIncome - 300000) * 0.05;
            else if (taxableIncome <= 900000) {
                tax = 15000 + (taxableIncome - 600000) * 0.1;
            } else if (taxableIncome <= 1200000) {
                tax = 15000 + 30000 + (taxableIncome - 900000) * 0.15;
            } else if (taxableIncome <= 1500000) {
                tax = 15000 + 30000 + 45000 + (taxableIncome - 1200000) * 0.2;
            } else {
                tax = 15000 + 30000 + 45000 + 60000 + (taxableIncome - 1500000) * 0.3;
            }
        }

        // Add 4% cess
        const cess = tax * 0.04;
        const totalTax = tax + cess;

        const effectiveRate = totalIncome > 0 ? (totalTax / totalIncome) * 100 : 0;
        const monthlyTax = totalTax / 12;
        const takeHome = totalIncome - totalTax;

        return {
            totalIncome,
            taxableIncome,
            totalDeductions,
            tax,
            cess,
            totalTax,
            effectiveRate,
            monthlyTax,
            takeHome,
        };
    };

    const results = calculateTax();

    return (
        <div className="calculator">
            <div className="calculator__header">
                <h2 className="calculator__title">
                    <span className="calculator__icon">💰</span>
                    Income Tax Calculator
                </h2>
                <p className="calculator__subtitle">
                    Calculate your income tax liability for FY 2024-25
                </p>
            </div>

            <div className="calculator__mode-selector">
                <button
                    className={`mode-btn ${regime === "old" ? "mode-btn--active" : ""}`}
                    onClick={() => setRegime("old")}
                >
                    <span className="mode-icon">📊</span>
                    Old Tax Regime
                </button>
                <button
                    className={`mode-btn ${regime === "new" ? "mode-btn--active" : ""}`}
                    onClick={() => setRegime("new")}
                >
                    <span className="mode-icon">✨</span>
                    New Tax Regime
                </button>
            </div>

            <div className="calculator__grid">
                <div className="calculator__inputs">
                    <h3 className="input-section-title">Annual Income</h3>
                    <div className="input-group">
                        <label className="input-label">
                            <span className="input-icon">💼</span>
                            Annual Salary
                        </label>
                        <input
                            type="number"
                            min="0"
                            step="1000"
                            value={income.salary}
                            onChange={(e) => setIncome({ ...income, salary: e.target.value })}
                            placeholder="₹0"
                            className="input-field"
                        />
                    </div>
                    <div className="input-group">
                        <label className="input-label">
                            <span className="input-icon">🎁</span>
                            Annual Bonus
                        </label>
                        <input
                            type="number"
                            min="0"
                            step="1000"
                            value={income.bonus}
                            onChange={(e) => setIncome({ ...income, bonus: e.target.value })}
                            placeholder="₹0"
                            className="input-field"
                        />
                    </div>
                    <div className="input-group">
                        <label className="input-label">
                            <span className="input-icon">💵</span>
                            Other Income
                        </label>
                        <input
                            type="number"
                            min="0"
                            step="1000"
                            value={income.otherIncome}
                            onChange={(e) => setIncome({ ...income, otherIncome: e.target.value })}
                            placeholder="₹0"
                            className="input-field"
                        />
                    </div>

                    {regime === "old" && (
                        <>
                            <h3 className="input-section-title">Deductions</h3>
                            <div className="input-group">
                                <label className="input-label">
                                    <span className="input-icon">🏦</span>
                                    Section 80C (Max ₹1.5L)
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    max="150000"
                                    step="1000"
                                    value={deductions.section80C}
                                    onChange={(e) =>
                                        setDeductions({ ...deductions, section80C: e.target.value })
                                    }
                                    placeholder="₹0"
                                    className="input-field"
                                />
                            </div>
                            <div className="input-group">
                                <label className="input-label">
                                    <span className="input-icon">🏥</span>
                                    Section 80D - Health Insurance
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    step="1000"
                                    value={deductions.section80D}
                                    onChange={(e) =>
                                        setDeductions({ ...deductions, section80D: e.target.value })
                                    }
                                    placeholder="₹0"
                                    className="input-field"
                                />
                            </div>
                            <div className="input-group">
                                <label className="input-label">
                                    <span className="input-icon">🏠</span>
                                    Home Loan Interest
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    step="1000"
                                    value={deductions.homeLoanInterest}
                                    onChange={(e) =>
                                        setDeductions({ ...deductions, homeLoanInterest: e.target.value })
                                    }
                                    placeholder="₹0"
                                    className="input-field"
                                />
                            </div>
                            <div className="input-group">
                                <label className="input-label">
                                    <span className="input-icon">🎯</span>
                                    NPS (Max ₹50K)
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    max="50000"
                                    step="1000"
                                    value={deductions.nps}
                                    onChange={(e) => setDeductions({ ...deductions, nps: e.target.value })}
                                    placeholder="₹0"
                                    className="input-field"
                                />
                            </div>
                            <div className="input-group">
                                <label className="input-label">
                                    <span className="input-icon">📋</span>
                                    Other Deductions
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    step="1000"
                                    value={deductions.other}
                                    onChange={(e) => setDeductions({ ...deductions, other: e.target.value })}
                                    placeholder="₹0"
                                    className="input-field"
                                />
                            </div>
                        </>
                    )}
                </div>

                <div className="calculator__results">
                    <h3 className="results__title">Tax Summary</h3>
                    <div className="results__grid">
                        <div className="result-card result-card--income">
                            <p className="result-label">Total Income</p>
                            <p className="result-value">{currency.format(results.totalIncome)}</p>
                        </div>
                        <div className="result-card result-card--deduction">
                            <p className="result-label">Total Deductions</p>
                            <p className="result-value">{currency.format(results.totalDeductions)}</p>
                        </div>
                        <div className="result-card result-card--taxable">
                            <p className="result-label">Taxable Income</p>
                            <p className="result-value">{currency.format(results.taxableIncome)}</p>
                        </div>
                        <div className="result-card result-card--tax">
                            <p className="result-label">Total Tax (incl. cess)</p>
                            <p className="result-value">{currency.format(results.totalTax)}</p>
                        </div>
                    </div>

                    <div className="tax-breakdown">
                        <div className="tax-breakdown__item">
                            <span className="tax-breakdown__label">Base Tax:</span>
                            <span className="tax-breakdown__value">{currency.format(results.tax)}</span>
                        </div>
                        <div className="tax-breakdown__item">
                            <span className="tax-breakdown__label">Health & Education Cess (4%):</span>
                            <span className="tax-breakdown__value">{currency.format(results.cess)}</span>
                        </div>
                        <div className="tax-breakdown__item tax-breakdown__item--total">
                            <span className="tax-breakdown__label">Total Tax Liability:</span>
                            <span className="tax-breakdown__value">{currency.format(results.totalTax)}</span>
                        </div>
                        <div className="tax-breakdown__item">
                            <span className="tax-breakdown__label">Effective Tax Rate:</span>
                            <span className="tax-breakdown__value">{results.effectiveRate.toFixed(2)}%</span>
                        </div>
                        <div className="tax-breakdown__item">
                            <span className="tax-breakdown__label">Monthly Tax (TDS):</span>
                            <span className="tax-breakdown__value">{currency.format(results.monthlyTax)}</span>
                        </div>
                        <div className="tax-breakdown__item tax-breakdown__item--highlight">
                            <span className="tax-breakdown__label">Annual Take-Home:</span>
                            <span className="tax-breakdown__value">{currency.format(results.takeHome)}</span>
                        </div>
                    </div>

                    <div className="results__tips">
                        <h4 className="tips__title">💡 Tax Saving Tips</h4>
                        <ul className="tips__list">
                            <li>Maximize Section 80C deductions (PPF, ELSS, Life Insurance)</li>
                            <li>Claim HRA if you're living in rented accommodation</li>
                            <li>Invest in health insurance for Section 80D benefits</li>
                            <li>Consider NPS for additional ₹50,000 deduction under 80CCD(1B)</li>
                            <li>Compare old vs new regime to choose the better option</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default TaxesCalculator;
