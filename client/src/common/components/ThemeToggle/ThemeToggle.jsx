import {useContext} from "react";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {faMoon, faSun} from "@fortawesome/free-solid-svg-icons";
import {t} from "i18next";
import {ThemeContext} from "@/common/contexts/Theme";
import "./styles.sass";

const ThemeToggle = () => {
    const [isDarkMode, , setTheme] = useContext(ThemeContext);

    return (
        <div className="theme-toggle" role="group" aria-label={t("shell.theme")}>
            <button className={!isDarkMode ? "on" : ""} onClick={() => setTheme("light")} aria-pressed={!isDarkMode}>
                <FontAwesomeIcon icon={faSun}/><span>{t("shell.light")}</span>
            </button>
            <button className={isDarkMode ? "on" : ""} onClick={() => setTheme("dark")} aria-pressed={isDarkMode}>
                <FontAwesomeIcon icon={faMoon}/><span>{t("shell.dark")}</span>
            </button>
        </div>
    );
};

export default ThemeToggle;
