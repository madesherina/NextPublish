"use client";

import { useState, useEffect } from "react";
import { Settings, Lock, AlertCircle, CheckCircle } from "lucide-react";
import { useSettings } from "@/components/SettingsContext";

export default function SettingsPage() {
    const { settings } = useSettings();
    const [password, setPassword] = useState({ current: "", new: "", confirm: "" });
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState(null);

    useEffect(() => {
        document.title = "Pengaturan Akun - " + (settings?.site_name || "NexPublish");
    }, [settings]);

    const handleSavePassword = async (e) => {
        e.preventDefault();
        setMessage(null);

        if (password.new !== password.confirm) {
            setMessage({ type: "error", text: "Konfirmasi kata sandi baru tidak cocok!" });
            return;
        }

        setSaving(true);
        const token = localStorage.getItem("token");

        try {
            const res = await fetch("http://127.0.0.1:8000/api/v1/auth/user/password", {
                method: "PUT",
                headers: { 
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}` 
                },
                body: JSON.stringify({
                    current_password: password.current,
                    new_password: password.new
                })
            });
            const data = await res.json();
            
            if (res.ok) {
                setMessage({ type: "success", text: "Kata sandi berhasil diperbarui!" });
                setPassword({ current: "", new: "", confirm: "" });
            } else {
                setMessage({ type: "error", text: data.message || "Gagal memperbarui kata sandi." });
            }
        } catch (error) {
            setMessage({ type: "error", text: "Terjadi kesalahan sistem." });
        } finally {
            setSaving(false);
        }
    };

    const InputStyle = {
        width: '100%', padding: '12px 16px', borderRadius: '8px', 
        border: '1px solid var(--border)', background: 'var(--surface-soft)', 
        color: 'var(--text-primary)', fontSize: '14px', outline: 'none'
    };
    
    const LabelStyle = {
        display: 'block', fontSize: '13px', fontWeight: '600', 
        color: 'var(--text-primary)', marginBottom: '8px'
    };

    return (
        <div className="dashboard-container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'var(--primary-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Settings size={24} color="var(--primary)" />
                    </div>
                    <div>
                        <h1 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--text-primary)', margin: '0 0 4px 0' }}>Pengaturan Akun</h1>
                        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '14px' }}>Kelola kata sandi dan pengaturan keamanan Anda.</p>
                    </div>
                </div>
            </div>

            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '16px', padding: '32px', maxWidth: '600px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px', paddingBottom: '16px', borderBottom: '1px solid var(--border)' }}>
                    <Lock size={20} color="var(--text-primary)" />
                    <h2 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--text-primary)', margin: 0 }}>Ubah Kata Sandi</h2>
                </div>

                {message && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px', borderRadius: '12px', marginBottom: '24px', background: message.type === 'success' ? 'var(--success-light)' : 'var(--danger-light)', color: message.type === 'success' ? 'var(--success)' : 'var(--danger)', border: `1px solid ${message.type === 'success' ? 'var(--success)' : 'var(--danger)'}` }}>
                        {message.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
                        <span style={{ fontSize: '14px', fontWeight: '500' }}>{message.text}</span>
                    </div>
                )}

                <form onSubmit={handleSavePassword} style={{ display: 'grid', gap: '20px' }}>
                    <div>
                        <label style={LabelStyle}>Kata Sandi Saat Ini</label>
                        <input 
                            type="password" 
                            value={password.current} 
                            onChange={(e) => setPassword({...password, current: e.target.value})} 
                            style={InputStyle} 
                            required
                        />
                    </div>
                    <div>
                        <label style={LabelStyle}>Kata Sandi Baru</label>
                        <input 
                            type="password" 
                            value={password.new} 
                            onChange={(e) => setPassword({...password, new: e.target.value})} 
                            style={InputStyle} 
                            required
                        />
                        <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '6px 0 0 0' }}>Gunakan kombinasi huruf dan angka, minimal 8 karakter.</p>
                    </div>
                    <div>
                        <label style={LabelStyle}>Konfirmasi Kata Sandi Baru</label>
                        <input 
                            type="password" 
                            value={password.confirm} 
                            onChange={(e) => setPassword({...password, confirm: e.target.value})} 
                            style={InputStyle} 
                            required
                        />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '12px' }}>
                        <button type="submit" disabled={saving || !password.current || !password.new || !password.confirm} style={{ padding: '12px 24px', borderRadius: '8px', border: 'none', background: 'var(--primary)', color: 'white', fontWeight: '600', fontSize: '14px', cursor: (saving || !password.current || !password.new || !password.confirm) ? 'not-allowed' : 'pointer', opacity: (saving || !password.current || !password.new || !password.confirm) ? 0.7 : 1 }}>
                            {saving ? "Menyimpan..." : "Perbarui Kata Sandi"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
