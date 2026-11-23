/**
 * HALAMAN PENGATURAN SISTEM (/administrator/settings) - Role: ADMINISTRATOR
 * ---------------------------------------------------------------
 * Hanya berisi pengaturan yang BENAR-BENAR berfungsi:
 *   1. Nama Platform   -> judul tab browser
 *   2. Warna Utama     -> CSS variable --primary (tombol, ikon, aksen)
 *   3. Tema            -> terang / gelap (class 'dark-theme' di <html>)
 *   4. Bahasa          -> teks yang memakai fungsi t()
 *
 * Pengaturan disimpan lewat POST /api/v1/admin/settings, lalu
 * berlaku untuk SEMUA role karena dibaca dari GET /api/v1/settings (publik).
 */
"use client";

import { useState, useEffect } from "react";
import { Save, Palette, Layout, Type, Sun, Moon, RotateCcw } from "lucide-react";
import { useSettings } from "@/components/SettingsContext";

// Nilai bawaan, dipakai untuk tombol "Reset ke Default"
const DEFAULTS = {
    site_name: "NexPublish",
    primary_color: "#2f9e65",
    default_theme: "light",
    default_language: "id",
};

// Pilihan warna cepat
const COLOR_PRESETS = ["#2f9e65", "#2563eb", "#7c3aed", "#db2777", "#ea580c", "#0f766e"];

export default function SettingsPage() {
    const { settings: globalSettings, updateLocalSettings, t } = useSettings();

    // Salinan lokal pengaturan yang sedang diedit di form
    const [form, setForm] = useState(DEFAULTS);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState(null); // { type: 'success' | 'error', text }

    // Isi form dengan pengaturan global setelah dimuat dari server
    useEffect(() => {
        if (globalSettings) {
            setForm({
                site_name: globalSettings.site_name ?? DEFAULTS.site_name,
                primary_color: globalSettings.primary_color ?? DEFAULTS.primary_color,
                default_theme: globalSettings.default_theme ?? DEFAULTS.default_theme,
                default_language: globalSettings.default_language ?? DEFAULTS.default_language,
            });
        }
    }, [globalSettings]);

    // Ubah satu field di form
    const setField = (name, value) => setForm(prev => ({ ...prev, [name]: value }));

    // Simpan ke backend, lalu terapkan langsung ke tampilan
    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setMessage(null);
        const token = localStorage.getItem("token");

        try {
            const res = await fetch("http://127.0.0.1:8000/api/v1/admin/settings", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(form)
            });
            const data = await res.json();

            if (res.ok) {
                updateLocalSettings(form); // langsung berubah tanpa reload
                setMessage({ type: "success", text: t("Pengaturan berhasil disimpan!") });
            } else {
                // Tampilkan pesan validasi pertama dari Laravel (jika ada)
                const firstError = data.errors ? Object.values(data.errors)[0][0] : data.message;
                setMessage({ type: "error", text: firstError || "Gagal menyimpan pengaturan." });
            }
        } catch (error) {
            console.error("Failed to update settings:", error);
            setMessage({ type: "error", text: t("Terjadi kesalahan saat menyimpan pengaturan.") });
        } finally {
            setSaving(false);
        }
    };

    // ===== STYLE =====
    const card = { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '16px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' };
    const cardHeader = { display: 'flex', alignItems: 'center', gap: '12px', borderBottom: '1px solid var(--border)', paddingBottom: '16px' };
    const label = { fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' };
    const helper = { fontSize: '12px', color: 'var(--text-muted)', margin: 0 };
    const input = { padding: '12px 16px', borderRadius: '10px', border: '1px solid var(--border)', background: 'var(--surface-soft)', color: 'var(--text-primary)', fontSize: '14px', outline: 'none', width: '100%' };

    // Tombol pilihan (dipakai untuk tema & bahasa)
    const OptionButton = ({ active, onClick, children }) => (
        <button
            type="button"
            onClick={onClick}
            style={{
                flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                padding: '12px', borderRadius: '10px', cursor: 'pointer', fontSize: '14px', fontWeight: 600,
                border: `1px solid ${active ? form.primary_color : 'var(--border)'}`,
                background: active ? `${form.primary_color}1a` : 'var(--surface-soft)',
                color: active ? form.primary_color : 'var(--text-secondary)',
                transition: 'all 0.2s'
            }}
        >
            {children}
        </button>
    );

    return (
        <div className="content-management-page" style={{ display: 'flex', justifyContent: 'center' }}>
            <form onSubmit={handleSubmit} style={{ width: '100%', maxWidth: '1000px', display: 'flex', flexDirection: 'column', gap: '24px' }}>

                {/* HEADER HALAMAN */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px', flexWrap: 'wrap' }}>
                    <div>
                        <span style={{ fontSize: '10px', fontWeight: 700, color: 'var(--primary)', letterSpacing: '1px' }}>{t("PENGATURAN")}</span>
                        <h1 style={{ margin: '4px 0 8px 0', fontSize: '28px', fontWeight: 800, color: 'var(--text-primary)' }}>{t("Pengaturan Sistem")}</h1>
                        <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-secondary)' }}>
                            Atur identitas dan tampilan NexPublish. Berlaku untuk semua pengguna.
                        </p>
                    </div>
                    <div style={{ display: 'flex', gap: '12px' }}>
                        <button type="button" onClick={() => setForm(DEFAULTS)} style={{ ...input, width: 'auto', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 600, background: 'var(--surface)' }}>
                            <RotateCcw size={16} /> Reset ke Default
                        </button>
                        <button type="submit" disabled={saving} style={{ padding: '12px 24px', borderRadius: '10px', border: 'none', background: saving ? 'var(--text-muted)' : 'var(--primary)', color: 'white', fontSize: '14px', fontWeight: 600, cursor: saving ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Save size={18} />
                            {saving ? t("Menyimpan...") : t("Simpan Pengaturan")}
                        </button>
                    </div>
                </div>

                {/* PESAN SUKSES / ERROR */}
                {message && (
                    <div style={{ padding: '12px 16px', borderRadius: '10px', fontSize: '14px', fontWeight: 500, background: message.type === 'success' ? 'rgba(47,158,101,0.1)' : 'rgba(239,68,68,0.08)', color: message.type === 'success' ? 'var(--primary)' : '#ef4444', border: `1px solid ${message.type === 'success' ? 'rgba(47,158,101,0.25)' : 'rgba(239,68,68,0.2)'}` }}>
                        {message.text}
                    </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: '24px', alignItems: 'start' }}>

                    {/* 1. IDENTITAS & WARNA */}
                    <div style={card}>
                        <div style={cardHeader}>
                            <Palette size={20} color="var(--primary)" />
                            <h3 style={{ margin: 0, fontSize: '16px', color: 'var(--text-primary)' }}>Identitas & Warna</h3>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <label style={label}>{t("Nama Platform/Situs")}</label>
                            <input type="text" value={form.site_name} onChange={(e) => setField("site_name", e.target.value)} placeholder="NexPublish" maxLength={100} required style={input} />
                            <p style={helper}>Tampil sebagai judul tab browser.</p>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <label style={label}>{t("Warna Utama (Primary Color)")}</label>
                            <div style={{ display: 'flex', gap: '12px' }}>
                                <input type="color" value={form.primary_color} onChange={(e) => setField("primary_color", e.target.value)} style={{ width: '48px', height: '44px', padding: 0, border: 'none', borderRadius: '8px', cursor: 'pointer' }} />
                                <input type="text" value={form.primary_color} readOnly style={{ ...input, flex: 1 }} />
                            </div>
                            {/* Pilihan warna cepat */}
                            <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                                {COLOR_PRESETS.map(c => (
                                    <button key={c} type="button" title={c} onClick={() => setField("primary_color", c)} style={{ width: '28px', height: '28px', borderRadius: '50%', background: c, cursor: 'pointer', border: form.primary_color.toLowerCase() === c ? '3px solid var(--text-primary)' : '2px solid var(--surface)', boxShadow: '0 0 0 1px var(--border)' }} />
                                ))}
                            </div>
                            <p style={helper}>Dipakai untuk tombol, ikon, dan aksen di seluruh aplikasi.</p>
                        </div>
                    </div>

                    {/* 2. BAHASA & TEMA */}
                    <div style={card}>
                        <div style={cardHeader}>
                            <Layout size={20} color="var(--primary)" />
                            <h3 style={{ margin: 0, fontSize: '16px', color: 'var(--text-primary)' }}>{t("Bahasa & Tampilan")}</h3>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <label style={label}>{t("Tema Default Dasbor")}</label>
                            <div style={{ display: 'flex', gap: '12px' }}>
                                <OptionButton active={form.default_theme === 'light'} onClick={() => setField("default_theme", "light")}><Sun size={16} /> Terang</OptionButton>
                                <OptionButton active={form.default_theme === 'dark'} onClick={() => setField("default_theme", "dark")}><Moon size={16} /> Gelap</OptionButton>
                            </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <label style={label}>{t("Bahasa Default Sistem")}</label>
                            <div style={{ display: 'flex', gap: '12px' }}>
                                <OptionButton active={form.default_language === 'id'} onClick={() => setField("default_language", "id")}><Type size={16} /> Indonesia</OptionButton>
                                <OptionButton active={form.default_language === 'en'} onClick={() => setField("default_language", "en")}><Type size={16} /> English</OptionButton>
                            </div>
                            <p style={helper}>Mengubah teks menu dan label yang sudah memiliki terjemahan.</p>
                        </div>

                        {/* PRATINJAU: gambaran hasil sebelum disimpan */}
                        <div style={{ borderRadius: '12px', border: '1px solid var(--border)', overflow: 'hidden' }}>
                            <div style={{ padding: '10px 14px', fontSize: '11px', fontWeight: 700, letterSpacing: '1px', color: 'var(--text-muted)', borderBottom: '1px solid var(--border)' }}>PRATINJAU</div>
                            <div style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: '12px', background: form.default_theme === 'dark' ? '#111827' : '#ffffff' }}>
                                <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: form.primary_color, color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>
                                    {(form.site_name || "N").charAt(0).toUpperCase()}
                                </div>
                                <div style={{ flex: 1, fontWeight: 700, color: form.default_theme === 'dark' ? '#f9fafb' : '#111827' }}>{form.site_name || "NexPublish"}</div>
                                <span style={{ padding: '6px 14px', borderRadius: '8px', background: form.primary_color, color: 'white', fontSize: '12px', fontWeight: 600 }}>
                                    {form.default_language === 'en' ? 'Save' : 'Simpan'}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    );
}
