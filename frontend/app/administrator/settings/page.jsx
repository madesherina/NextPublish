"use client";

import { useState, useEffect } from "react";
import { Save, Globe, Settings, Bell, Database, Shield, Image as ImageIcon, Briefcase, Layout } from "lucide-react";
import Link from "next/link";
import { useSettings } from "@/components/SettingsContext";

export default function SettingsPage() {
    const { settings: globalSettings, updateLocalSettings, t } = useSettings();
    
    const [settings, setSettings] = useState({
        // Informasi Sistem
        site_name: "",
        site_description: "",
        maintenance_mode: "false",
        
        // Informasi Perusahaan & Branding
        company_name: "",
        company_email: "",
        primary_color: "#2f9e65",
        
        // Bahasa & Tampilan
        default_language: "id",
        default_theme: "light",
        
        // Notifikasi
        email_notifications: "true",
        push_notifications: "true",
        
        // Keamanan Sistem
        min_password_length: "8",
        session_timeout: "120",
        force_2fa: "false"
    });
    
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        // Sync with global settings when they load
        if (globalSettings) {
            setSettings(prev => ({ ...prev, ...globalSettings }));
            setLoading(false);
        }
    }, [globalSettings]);

    const handleChange = (e) => {
        setSettings({
            ...settings,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        const token = localStorage.getItem("token");

        try {
            const res = await fetch("http://127.0.0.1:8000/api/v1/admin/settings", {
                method: "POST", 
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(settings)
            });

            const data = await res.json();
            if (res.ok) {
                // Update global context immediately so layout changes (like color/title) apply instantly
                updateLocalSettings(settings);
                alert(t("Pengaturan berhasil disimpan!"));
            } else {
                alert(data.message || "Gagal menyimpan pengaturan.");
            }
        } catch (error) {
            console.error("Failed to update settings:", error);
            alert(t("Terjadi kesalahan saat menyimpan pengaturan."));
        } finally {
            setSaving(false);
        }
    };

    const CardStyle = {
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: '16px',
        padding: '24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.02)'
    };

    const HeaderStyle = {
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        borderBottom: '1px solid var(--border)',
        paddingBottom: '16px',
        marginBottom: '4px'
    };

    const LabelStyle = {
        fontSize: '13px',
        fontWeight: '700',
        color: 'var(--text-primary)'
    };

    const InputStyle = {
        padding: '12px 16px',
        borderRadius: '10px',
        border: '1px solid var(--border)',
        background: 'var(--surface-soft)',
        color: 'var(--text-primary)',
        fontSize: '14px',
        outline: 'none',
        transition: 'border-color 0.2s',
        width: '100%'
    };

    return (
        <div className="content-management-page" style={{ display: 'flex', justifyContent: 'center' }}>
            <div style={{ width: '100%', maxWidth: '1200px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
                
                {/* PAGE HEADER */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                        <span style={{ fontSize: '10px', fontWeight: '700', color: 'var(--primary)', letterSpacing: '1px' }}>{t("PENGATURAN")}</span>
                        <h1 style={{ margin: '4px 0 8px 0', fontSize: '28px', fontWeight: '800', color: 'var(--text-primary)' }}>{t("Pengaturan Sistem")}</h1>
                        <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-secondary)' }}>{t("Konfigurasi global platform NexPublish.")}</p>
                    </div>
                    <div style={{ display: 'flex', gap: '12px' }}>
                        <Link href="/administrator" style={{ ...InputStyle, textDecoration: 'none', background: 'var(--surface)', fontWeight: '600', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                            {t("Batal")}
                        </Link>
                        <button 
                            onClick={handleSubmit}
                            disabled={saving}
                            style={{ 
                                padding: '12px 24px', borderRadius: '10px', border: 'none', 
                                background: saving ? 'var(--text-muted)' : 'var(--primary)', color: 'white', 
                                fontSize: '14px', fontWeight: '600', cursor: saving ? 'not-allowed' : 'pointer',
                                display: 'flex', alignItems: 'center', gap: '8px'
                            }}
                        >
                            <Save size={18} />
                            {saving ? t("Menyimpan...") : t("Simpan Pengaturan")}
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>{t("Loading...")}</div>
                ) : (
                    <div style={{ paddingBottom: '60px' }}>
                        <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '24px', alignItems: 'start' }}>
                            
                            {/* 1. INFORMASI SISTEM */}
                            <div style={CardStyle}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', borderBottom: '1px solid var(--border)', paddingBottom: '16px', marginBottom: '8px' }}>
                                    <Database size={20} color="var(--primary)" />
                                    <h3 style={{ margin: 0, fontSize: '16px', color: 'var(--text-primary)' }}>{t("Informasi Sistem")}</h3>
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                        <label style={LabelStyle}>{t("Nama Platform/Situs")}</label>
                                        <input 
                                            type="text" name="site_name" value={settings.site_name || ""} onChange={handleChange}
                                            placeholder="Contoh: NexPublish" style={InputStyle}
                                        />
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                        <label style={LabelStyle}>{t("Mode Pemeliharaan (Maintenance)")}</label>
                                        <select name="maintenance_mode" value={settings.maintenance_mode} onChange={handleChange} style={InputStyle}>
                                            <option value="false">Mati (Publik dapat mengakses)</option>
                                            <option value="true">Nyala (Hanya Admin)</option>
                                        </select>
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                        <label style={LabelStyle}>{t("Deskripsi Situs (Meta Description)")}</label>
                                        <textarea 
                                            name="site_description" value={settings.site_description || ""} onChange={handleChange}
                                            placeholder="Penjelasan singkat mengenai platform ini untuk keperluan SEO"
                                            rows={3} style={{ ...InputStyle, resize: 'vertical' }}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* 2. INFORMASI PERUSAHAAN & BRANDING */}
                            <div style={CardStyle}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', borderBottom: '1px solid var(--border)', paddingBottom: '16px', marginBottom: '8px' }}>
                                    <Briefcase size={20} color="var(--primary)" />
                                    <h3 style={{ margin: 0, fontSize: '16px', color: 'var(--text-primary)' }}>{t("Informasi Perusahaan & Branding")}</h3>
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                        <label style={LabelStyle}>{t("Nama Perusahaan")}</label>
                                        <input 
                                            type="text" name="company_name" value={settings.company_name || ""} onChange={handleChange}
                                            placeholder="PT Kreatif Media Digital" style={InputStyle}
                                        />
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                        <label style={LabelStyle}>{t("Email Kontak Utama")}</label>
                                        <input 
                                            type="email" name="company_email" value={settings.company_email || ""} onChange={handleChange}
                                            placeholder="contact@perusahaan.com" style={InputStyle}
                                        />
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                        <label style={LabelStyle}>{t("Warna Utama (Primary Color)")}</label>
                                        <div style={{ display: 'flex', gap: '12px' }}>
                                            <input 
                                                type="color" name="primary_color" value={settings.primary_color || '#2f9e65'} onChange={handleChange}
                                                style={{ width: '48px', height: '44px', padding: '0', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
                                            />
                                            <input 
                                                type="text" value={settings.primary_color || '#2f9e65'} readOnly
                                                style={{ ...InputStyle, flex: 1, background: 'var(--surface)' }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* 3. BAHASA & TAMPILAN */}
                            <div style={CardStyle}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', borderBottom: '1px solid var(--border)', paddingBottom: '16px', marginBottom: '8px' }}>
                                    <Layout size={20} color="var(--primary)" />
                                    <h3 style={{ margin: 0, fontSize: '16px', color: 'var(--text-primary)' }}>{t("Bahasa & Tampilan")}</h3>
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                        <label style={LabelStyle}>{t("Bahasa Default Sistem")}</label>
                                        <select name="default_language" value={settings.default_language} onChange={handleChange} style={InputStyle}>
                                            <option value="id">Bahasa Indonesia</option>
                                            <option value="en">English (US)</option>
                                        </select>
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                        <label style={LabelStyle}>{t("Tema Default Dasbor")}</label>
                                        <select name="default_theme" value={settings.default_theme} onChange={handleChange} style={InputStyle}>
                                            <option value="light">Terang (Light Mode)</option>
                                            <option value="dark">Gelap (Dark Mode)</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            {/* 4. NOTIFIKASI */}
                            <div style={CardStyle}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', borderBottom: '1px solid var(--border)', paddingBottom: '16px', marginBottom: '8px' }}>
                                    <Bell size={20} color="var(--primary)" />
                                    <h3 style={{ margin: 0, fontSize: '16px', color: 'var(--text-primary)' }}>{t("Pengaturan Notifikasi")}</h3>
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                        <label style={LabelStyle}>{t("Notifikasi Email Global")}</label>
                                        <select name="email_notifications" value={settings.email_notifications} onChange={handleChange} style={InputStyle}>
                                            <option value="true">Aktif (Kirim pemberitahuan ke email)</option>
                                            <option value="false">Nonaktif (Matikan semua email)</option>
                                        </select>
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                        <label style={LabelStyle}>{t("Notifikasi In-App / Push")}</label>
                                        <select name="push_notifications" value={settings.push_notifications} onChange={handleChange} style={InputStyle}>
                                            <option value="true">Aktif (Tampilkan pop-up / lonceng)</option>
                                            <option value="false">Nonaktif (Sembunyikan alert)</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            {/* 5. KEAMANAN SISTEM */}
                            <div style={{ ...CardStyle, gridColumn: '1 / -1' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', borderBottom: '1px solid var(--border)', paddingBottom: '16px', marginBottom: '8px' }}>
                                    <Shield size={20} color="var(--primary)" />
                                    <h3 style={{ margin: 0, fontSize: '16px', color: 'var(--text-primary)' }}>{t("Keamanan Sistem")}</h3>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                        <label style={LabelStyle}>{t("Minimal Panjang Password Baru")}</label>
                                        <input 
                                            type="number" name="min_password_length" value={settings.min_password_length || ""} onChange={handleChange}
                                            placeholder="8" style={InputStyle}
                                        />
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                        <label style={LabelStyle}>{t("Batas Waktu Sesi (Menit)")}</label>
                                        <input 
                                            type="number" name="session_timeout" value={settings.session_timeout || ""} onChange={handleChange}
                                            placeholder="120" style={InputStyle}
                                        />
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                        <label style={LabelStyle}>{t("Wajibkan Autentikasi 2 Langkah (2FA)")}</label>
                                        <select name="force_2fa" value={settings.force_2fa} onChange={handleChange} style={InputStyle}>
                                            <option value="false">Tidak Diwajibkan (Opsional)</option>
                                            <option value="true">Wajib untuk Seluruh Pengguna</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                        </form>
                    </div>
                )}
            </div>
        </div>
    );
}

