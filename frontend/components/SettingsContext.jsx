"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { translations } from "./translations";

const SettingsContext = createContext(null);

export const useSettings = () => useContext(SettingsContext);

export const SettingsProvider = ({ children }) => {
    const [settings, setSettings] = useState({
        site_name: "NexPublish",
        site_description: "",
        company_name: "",
        primary_color: "#2f9e65",
        default_theme: "light",
        default_language: "id"
    });

    const fetchSettings = async () => {
        const token = localStorage.getItem("token");
        if (!token) return;

        try {
            const res = await fetch("http://127.0.0.1:8000/api/v1/admin/settings", {
                headers: { "Authorization": `Bearer ${token}` }
            });
            const data = await res.json();
            if (res.ok && data.data) {
                applySettings(data.data);
            }
        } catch (error) {
            console.error("Failed to fetch settings:", error);
        }
    };

    const applySettings = (newSettings) => {
        setSettings(prev => ({ ...prev, ...newSettings }));
        
        // Update document title
        if (newSettings.site_name) {
            document.title = newSettings.site_name + " - Administrator";
        }

        // Apply primary color
        if (newSettings.primary_color) {
            document.documentElement.style.setProperty('--primary', newSettings.primary_color);
        }

        // Apply theme 
        if (newSettings.default_theme === 'dark') {
            document.documentElement.classList.add('dark-theme'); 
        } else {
            document.documentElement.classList.remove('dark-theme');
        }
    };

    useEffect(() => {
        fetchSettings();
    }, []);

    const updateLocalSettings = (newSettings) => {
        applySettings(newSettings);
    };

    // Simple translation helper
    const t = (key) => {
        const lang = settings.default_language || "id";
        return translations[lang]?.[key] || key;
    };

    return (
        <SettingsContext.Provider value={{ settings, updateLocalSettings, fetchSettings, t }}>
            {children}
        </SettingsContext.Provider>
    );
};
