import React, {createContext, useEffect, useState} from "react";

export const ThemeContext = createContext({});

const applyTheme = (dark) => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0b0f17' : '#f4f6fb');
};

export const ThemeProvider = (props) => {
    const [isDarkMode, setIsDarkMode] = useState(() => {
        const savedTheme = localStorage.getItem("theme");
        // Na primeira visita segue o tema do sistema operacional
        const dark = savedTheme ? savedTheme === "dark" : (window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? true);
        applyTheme(dark);
        return dark;
    });

    const setTheme = (theme) => {
        const dark = theme === "dark";
        applyTheme(dark);
        setIsDarkMode(dark);
        localStorage.setItem("theme", dark ? "dark" : "light");
    };

    const toggleTheme = () => {
        const newTheme = !isDarkMode;
        applyTheme(newTheme);
        setIsDarkMode(newTheme);
        localStorage.setItem("theme", newTheme ? "dark" : "light");
    };

    useEffect(() => {
        applyTheme(isDarkMode);
    }, [isDarkMode]);

    return (
        <ThemeContext.Provider value={[isDarkMode, toggleTheme, setTheme]}>
            {props.children}
        </ThemeContext.Provider>
    );
};
