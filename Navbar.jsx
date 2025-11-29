import { useState } from "react";
import "./Navbar.css";

function Navbar({ currentView, onNavigate, theme, onThemeToggle }) {
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const navItems = [
        { id: "food", label: "Food Calculator", icon: "🍔" },
        { id: "rent", label: "Rent Calculator", icon: "🏠" },
        { id: "transportation", label: "Transportation", icon: "🚗" },
        { id: "taxes", label: "Taxes Calculator", icon: "💰" },
    ];

    return (
        <nav className="navbar">
            <div className="navbar__container">
                <button
                    className="navbar__brand"
                    onClick={() => {
                        onNavigate("dashboard");
                        setIsMenuOpen(false);
                    }}
                    aria-label="Go to Dashboard"
                >
                    <span className="navbar__logo">💼</span>
                    <h1 className="navbar__title">Pocket Planner</h1>
                </button>

                <button
                    className="navbar__toggle"
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                    aria-label="Toggle menu"
                >
                    <span className="navbar__toggle-icon">{isMenuOpen ? "✕" : "☰"}</span>
                </button>

                <div className="navbar__right">
                    <ul className={`navbar__menu ${isMenuOpen ? "navbar__menu--open" : ""}`}>
                        {navItems.map((item) => (
                            <li key={item.id} className="navbar__item">
                                <button
                                    className={`navbar__link ${currentView === item.id ? "navbar__link--active" : ""}`}
                                    onClick={() => {
                                        onNavigate(item.id);
                                        setIsMenuOpen(false);
                                    }}
                                >
                                    <span className="navbar__icon">{item.icon}</span>
                                    <span className="navbar__label">{item.label}</span>
                                </button>
                            </li>
                        ))}
                    </ul>

                    <button
                        className="navbar__theme-toggle"
                        onClick={onThemeToggle}
                        aria-label="Toggle theme"
                        title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
                    >
                        <span className="theme-icon">{theme === "light" ? "🌙" : "☀️"}</span>
                    </button>
                </div>
            </div>
        </nav>
    );
}

export default Navbar;
