/**
 * SETTINGS CONTEXT (Pengaturan Global Aplikasi)
 * ---------------------------------------------------------------
 * File ini memakai React Context agar data pengaturan situs
 * (nama situs, warna utama, tema, bahasa) bisa diakses oleh
 * SEMUA komponen tanpa harus dikirim lewat props satu per satu.
 *
 * Cara pakai di komponen lain:
 *   const { settings, t } = useSettings();
 *   t("dashboard")  -> mengambil teks terjemahan sesuai bahasa aktif.
 *
 * Data diambil dari backend: GET /api/v1/settings (publik, tanpa token)
 * sehingga berlaku untuk SEMUA role, bukan hanya Administrator.
 */
"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { translations } from "./translations"; // kamus teks Indonesia / Inggris

// Membuat "wadah" context (awalnya kosong / null)
const SettingsContext = createContext(null);

// Custom hook: jalan pintas untuk membaca isi SettingsContext
export const useSettings = () => useContext(SettingsContext);

/**
 * Provider = komponen pembungkus yang menyediakan data settings.
 * Dipasang di layout agar seluruh halaman di dalamnya bisa memakai useSettings().
 */
export const SettingsProvider = ({ children }) => {
    // Nilai default dipakai sebelum data dari server selesai dimuat
    const [settings, setSettings] = useState({
        site_name: "NexPublish",
        primary_color: "#2f9e65",
        default_theme: "light",
        default_language: "id"
    });

    /**
     * Mengambil pengaturan dari backend (endpoint publik, tidak perlu token).
     */
    const fetchSettings = async () => {
        try {
            const res = await fetch("http://127.0.0.1:8000/api/v1/settings", {
                headers: { "Accept": "application/json" }
            });
            const data = await res.json();
            if (res.ok && data.data) {
                applySettings(data.data);
            }
        } catch (error) {
            console.error("Failed to fetch settings:", error);
        }
    };

    /**
     * Menyimpan settings baru ke state DAN langsung menerapkannya ke tampilan:
     * judul tab browser, warna utama (CSS variable --primary), dan tema gelap/terang.
     */
    const applySettings = (newSettings) => {
        // Gabungkan settings lama dengan yang baru
        setSettings(prev => ({ ...prev, ...newSettings }));
        
        // Ubah judul tab browser
        if (newSettings.site_name) {
            document.title = newSettings.site_name;
        }

        // Ubah warna utama aplikasi lewat CSS variable
        if (newSettings.primary_color) {
            document.documentElement.style.setProperty('--primary', newSettings.primary_color);
        }

        // Terapkan tema: tambah/hapus class 'dark-theme' pada tag <html>
        if (newSettings.default_theme === 'dark') {
            document.documentElement.classList.add('dark-theme'); 
        } else {
            document.documentElement.classList.remove('dark-theme');
        }
    };

    // Ambil settings satu kali saat aplikasi pertama kali dibuka
    useEffect(() => {
        fetchSettings();
    }, []);

    // Dipakai halaman Settings admin agar perubahan langsung terlihat tanpa reload
    const updateLocalSettings = (newSettings) => {
        applySettings(newSettings);
    };

    /**
     * Fungsi terjemahan sederhana.
     * Mencari teks berdasarkan key di file translations sesuai bahasa aktif.
     * Jika tidak ditemukan, key-nya sendiri yang ditampilkan.
     */
    const t = (key) => {
        const lang = settings.default_language || "id";
        return translations[lang]?.[key] || key;
    };

    // Semua nilai di `value` bisa diakses lewat useSettings()
    return (
        <SettingsContext.Provider value={{ settings, updateLocalSettings, fetchSettings, t }}>
            {children}
        </SettingsContext.Provider>
    );
};
