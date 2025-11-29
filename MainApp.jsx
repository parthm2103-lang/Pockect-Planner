import { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import App from "./App";
import FoodCalculator from "./components/FoodCalculator";
import RentCalculator from "./components/RentCalculator";
import TransportationCalculator from "./components/TransportationCalculator";
import TaxesCalculator from "./components/TaxesCalculator";
import "./MainApp.css";

function MainApp() {
    const [currentView, setCurrentView] = useState("dashboard");
    const [theme, setTheme] = useState(() => {
        return localStorage.getItem("theme") || "dark";
    });

    useEffect(() => {
        document.documentElement.setAttribute("data-theme", theme);
        localStorage.setItem("theme", theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme((prevTheme) => (prevTheme === "light" ? "dark" : "light"));
    };

    const renderView = () => {
        switch (currentView) {
            case "dashboard":
                return <App />;
            case "food":
                return <FoodCalculator />;
            case "rent":
                return <RentCalculator />;
            case "transportation":
                return <TransportationCalculator />;
            case "taxes":
                return <TaxesCalculator />;
            default:
                return <App />;
        }
    };

    return (
        <div className="main-app">
            <Navbar
                currentView={currentView}
                onNavigate={setCurrentView}
                theme={theme}
                onThemeToggle={toggleTheme}
            />
            <main className="main-app__content">{renderView()}</main>
        </div>
    );
}

export default MainApp;
