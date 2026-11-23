/**
 * HALAMAN LOGIN (/login)
 * ---------------------------------------------------------------
 * Halaman pertama yang dibuka user untuk masuk ke NexPublish.
 * Alur singkat:
 *   1. User mengisi email & kata sandi.
 *   2. Data dikirim ke API Laravel: POST /api/v1/auth/login.
 *   3. Jika berhasil, token (Sanctum) & data user disimpan di localStorage.
 *   4. User diarahkan ke dashboard sesuai ROLE-nya
 *      (Administrator / Creator / Verifikator / Publisher),
 *      atau ke /suspended jika akunnya dinonaktifkan.
 */

// "use client" = komponen ini dijalankan di browser (bukan di server),
// karena memakai state (useState), event klik, dan localStorage.
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation"; // untuk pindah halaman secara programatik
import { Mail, Lock, ArrowRight } from "lucide-react"; // ikon

export default function LoginPage() {
    const router = useRouter();

    // ===== STATE =====
    const [email, setEmail] = useState("");          // isi input email
    const [password, setPassword] = useState("");    // isi input kata sandi
    const [message, setMessage] = useState("");      // pesan sukses / error yang tampil di form
    const [loading, setLoading] = useState(false);   // true saat menunggu respon server (tombol dinonaktifkan)

    /**
     * Dipanggil saat form login di-submit.
     * Mengirim email & password ke backend lalu memproses hasilnya.
     */
    const handleLogin = async (event) => {
        event.preventDefault(); // cegah reload halaman bawaan form HTML

        setLoading(true);
        setMessage("");

        try {
            // Kirim permintaan login ke API Laravel
            const response = await fetch(
                "http://127.0.0.1:8000/api/v1/auth/login",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Accept": "application/json",
                    },
                    body: JSON.stringify({
                        email,
                        password,
                    }),
                }
            );

            const data = await response.json();

            // Jika status HTTP bukan 2xx (misal 401 / 422) -> login gagal
            if (!response.ok) {
                setMessage(data.message || "Login gagal. Periksa kembali email dan kata sandi Anda.");
                setLoading(false);
                return;
            }

            // Simpan token dan data user
            localStorage.setItem("token", data.token);
            localStorage.setItem("user", JSON.stringify(data.user));

            setMessage("Login berhasil! Mengalihkan...");

            // Ambil role user
            const role = data.user.roles[0];

            // Redirect berdasarkan role atau status aktif
            setTimeout(() => {
                if (data.user.is_active === 0 || data.user.is_active === false) {
                    router.push("/suspended");
                } else if (role === "Administrator") {
                    router.push("/administrator");
                } else if (role === "Creator") {
                    router.push("/creator");
                } else if (role === "Verifikator") {
                    router.push("/verifikator");
                } else if (role === "Publisher") {
                    router.push("/publisher");
                } else {
                    setMessage("Role user tidak dikenali.");
                    setLoading(false);
                }
            }, 600); // jeda 0,6 detik agar pesan "berhasil" sempat terlihat

        } catch (error) {
            // Masuk ke sini jika server mati / tidak bisa dihubungi
            console.error(error);
            setMessage("Tidak dapat terhubung ke server.");
            setLoading(false);
        }
    };

    // ===== TAMPILAN (JSX) =====
    return (
        <main style={{ 
            minHeight: '100vh', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            background: '#f8faf7', // Sangat subtle green-gray
            backgroundImage: 'radial-gradient(at 0% 0%, rgba(47, 125, 87, 0.1) 0px, transparent 50%), radial-gradient(at 100% 100%, rgba(24, 59, 42, 0.08) 0px, transparent 50%)',
            position: 'relative',
            padding: '24px',
            fontFamily: 'system-ui, -apple-system, sans-serif'
        }}>
            {/* Ambient Background Glows */}
            <div style={{ position: 'absolute', top: '10%', left: '15%', width: '300px', height: '300px', background: 'var(--primary)', filter: 'blur(120px)', opacity: 0.15, borderRadius: '50%', zIndex: 0, pointerEvents: 'none' }}></div>
            <div style={{ position: 'absolute', bottom: '10%', right: '15%', width: '400px', height: '400px', background: 'var(--sidebar)', filter: 'blur(150px)', opacity: 0.1, borderRadius: '50%', zIndex: 0, pointerEvents: 'none' }}></div>

            <div style={{
                background: 'rgba(255, 255, 255, 0.85)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.6)',
                borderRadius: '24px',
                padding: '48px 40px',
                width: '100%',
                maxWidth: '420px',
                boxShadow: '0 24px 48px rgba(0, 0, 0, 0.04), 0 4px 12px rgba(0, 0, 0, 0.02)',
                position: 'relative',
                zIndex: 10
            }}>
                {/* Logo & Header */}
                <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                    <div style={{ 
                        width: '56px', height: '56px', 
                        background: 'linear-gradient(135deg, var(--sidebar) 0%, var(--primary) 100%)', 
                        color: 'white', borderRadius: '16px', 
                        display: 'flex', alignItems: 'center', justifyContent: 'center', 
                        fontSize: '28px', fontWeight: 'bold', 
                        margin: '0 auto 24px auto',
                        boxShadow: '0 12px 24px rgba(47, 125, 87, 0.25)'
                    }}>
                        N
                    </div>
                    <h1 style={{ fontSize: '26px', color: 'var(--text-primary)', margin: '0 0 8px 0', fontWeight: 800, letterSpacing: '-0.5px' }}>
                        Masuk ke NexPublish
                    </h1>
                    <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '15px' }}>
                        Portal manajemen konten & kolaborasi Anda.
                    </p>
                </div>

                {/* Form login: saat tombol submit ditekan -> handleLogin() */}
                <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    
                    {/* Kotak pesan: hijau jika berisi kata "berhasil", merah jika error */}
                    {message && (
                        <div style={{ 
                            padding: '12px 16px', 
                            borderRadius: '12px', 
                            background: message.includes("berhasil") ? 'rgba(47, 158, 101, 0.1)' : 'rgba(239, 68, 68, 0.08)', 
                            color: message.includes("berhasil") ? 'var(--primary)' : '#ef4444', 
                            border: `1px solid ${message.includes("berhasil") ? 'rgba(47, 158, 101, 0.2)' : 'rgba(239, 68, 68, 0.15)'}`,
                            fontSize: '14px',
                            fontWeight: 500,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            textAlign: 'center'
                        }}>
                            {message}
                        </div>
                    )}

                    {/* Input Email (controlled input: nilainya diambil dari state `email`) */}
                    <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <label style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', marginLeft: '4px' }}>Alamat Email</label>
                        <div style={{ position: 'relative' }}>
                            <Mail size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', zIndex: 2 }} />
                            <input
                                type="email"
                                value={email}
                                onChange={(event) => setEmail(event.target.value)}
                                placeholder="nama@email.com"
                                required
                                style={{ 
                                    width: '100%', 
                                    padding: '14px 16px 14px 44px', 
                                    borderRadius: '12px', 
                                    border: '1px solid var(--border)', 
                                    background: '#ffffff',
                                    fontSize: '15px',
                                    color: 'var(--text-primary)',
                                    outline: 'none',
                                    transition: 'all 0.2s ease',
                                    boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.01)'
                                }}
                                onFocus={(e) => { e.target.style.borderColor = 'var(--primary)'; e.target.style.boxShadow = '0 0 0 3px rgba(47, 125, 87, 0.15)'; }}
                                onBlur={(e) => { e.target.style.borderColor = 'var(--border)'; e.target.style.boxShadow = 'inset 0 2px 4px rgba(0,0,0,0.01)'; }}
                            />
                        </div>
                    </div>

                    {/* Input Kata Sandi */}
                    <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginLeft: '4px', marginRight: '4px' }}>
                            <label style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>Kata Sandi</label>
                            <a href="#" style={{ fontSize: '13px', color: 'var(--primary)', textDecoration: 'none', fontWeight: 600 }} onMouseOver={(e) => e.target.style.textDecoration='underline'} onMouseOut={(e) => e.target.style.textDecoration='none'}>Lupa sandi?</a>
                        </div>
                        <div style={{ position: 'relative' }}>
                            <Lock size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', zIndex: 2 }} />
                            <input
                                type="password"
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                placeholder="••••••••••••"
                                required
                                style={{ 
                                    width: '100%', 
                                    padding: '14px 16px 14px 44px', 
                                    borderRadius: '12px', 
                                    border: '1px solid var(--border)', 
                                    background: '#ffffff',
                                    fontSize: '15px',
                                    color: 'var(--text-primary)',
                                    outline: 'none',
                                    transition: 'all 0.2s ease',
                                    boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.01)'
                                }}
                                onFocus={(e) => { e.target.style.borderColor = 'var(--primary)'; e.target.style.boxShadow = '0 0 0 3px rgba(47, 125, 87, 0.15)'; }}
                                onBlur={(e) => { e.target.style.borderColor = 'var(--border)'; e.target.style.boxShadow = 'inset 0 2px 4px rgba(0,0,0,0.01)'; }}
                            />
                        </div>
                    </div>

                    {/* Tombol Masuk: nonaktif & berubah teks saat loading */}
                    <button 
                        type="submit" 
                        disabled={loading}
                        style={{ 
                            marginTop: '16px',
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'center', 
                            gap: '10px', 
                            background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-hover) 100%)', 
                            color: 'white', 
                            border: 'none', 
                            borderRadius: '12px', 
                            padding: '16px', 
                            fontSize: '16px', 
                            fontWeight: 600, 
                            cursor: loading ? 'not-allowed' : 'pointer',
                            opacity: loading ? 0.8 : 1,
                            transition: 'all 0.2s ease',
                            boxShadow: '0 8px 20px rgba(47, 125, 87, 0.3)'
                        }}
                        onMouseOver={(e) => { if(!loading) { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 24px rgba(47, 125, 87, 0.4)'; } }}
                        onMouseOut={(e) => { if(!loading) { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 8px 20px rgba(47, 125, 87, 0.3)'; } }}
                        onMouseDown={(e) => { if(!loading) { e.currentTarget.style.transform = 'translateY(1px)'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(47, 125, 87, 0.2)'; } }}
                        onMouseUp={(e) => { if(!loading) { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 24px rgba(47, 125, 87, 0.4)'; } }}
                    >
                        {loading ? "Memverifikasi..." : (
                            <>
                                Masuk Sekarang
                                <ArrowRight size={18} />
                            </>
                        )}
                    </button>
                </form>
                
                <div style={{ marginTop: '32px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
                    &copy; 2026 NexPublish. All rights reserved.
                </div>
            </div>
        </main>
    );
}