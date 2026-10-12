"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, LogOut, UploadCloud, CheckCircle, XCircle } from "lucide-react";

export default function SuspendedPage() {
    const router = useRouter();
    const [user, setUser] = useState(null);
    const [appeal, setAppeal] = useState(null);
    const [loading, setLoading] = useState(true);
    
    // Form state
    const [appealReason, setAppealReason] = useState("");
    const [proofFile, setProofFile] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState("");

    useEffect(() => {
        const checkUserAndFetchAppeal = async () => {
            const token = localStorage.getItem("token");
            const userData = localStorage.getItem("user");

            if (!token || !userData) {
                router.push("/login");
                return;
            }

            const parsedUser = JSON.parse(userData);
            
            // If user is actually active, redirect them away
            if (parsedUser.is_active === 1 || parsedUser.is_active === true) {
                const role = parsedUser.roles?.[0]?.toLowerCase() || "";
                router.push(`/${role}`);
                return;
            }

            setUser(parsedUser);

            // Fetch appeal status
            try {
                const res = await fetch("http://127.0.0.1:8000/api/v1/appeals/my-appeal", {
                    headers: { "Authorization": `Bearer ${token}` }
                });
                const data = await res.json();
                if (res.ok && data.data) {
                    setAppeal(data.data);
                }
            } catch (error) {
                console.error("Failed to fetch appeal:", error);
            } finally {
                setLoading(false);
            }
        };

        checkUserAndFetchAppeal();
    }, [router]);

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        router.push("/login");
    };

    const handleSubmitAppeal = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setMessage("");

        const token = localStorage.getItem("token");
        const formData = new FormData();
        formData.append("appeal_reason", appealReason);
        if (proofFile) {
            formData.append("proof_file", proofFile);
        }

        try {
            const res = await fetch("http://127.0.0.1:8000/api/v1/appeals", {
                method: "POST",
                headers: { "Authorization": `Bearer ${token}` },
                body: formData
            });
            const data = await res.json();

            if (res.ok) {
                setMessage({ type: 'success', text: 'Pertinjauan berhasil diajukan.' });
                setAppeal(data.data);
            } else {
                setMessage({ type: 'error', text: data.message || 'Gagal mengajukan pertinjauan.' });
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'Terjadi kesalahan jaringan.' });
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8faf7' }}>
                Memuat data...
            </div>
        );
    }

    return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8faf7', padding: '24px' }}>
            <div style={{ background: '#fff', borderRadius: '24px', padding: '40px', maxWidth: '600px', width: '100%', boxShadow: '0 24px 48px rgba(0,0,0,0.04)', border: '1px solid var(--border)' }}>
                
                <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                    <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: '#fee2e2', color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px auto' }}>
                        <AlertTriangle size={32} />
                    </div>
                    <h1 style={{ fontSize: '24px', fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 8px 0' }}>Akun Anda Dinonaktifkan</h1>
                    <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '15px' }}>
                        Akses ke akun Anda telah dibatasi oleh Administrator.
                    </p>
                </div>

                <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '12px', padding: '16px', marginBottom: '24px' }}>
                    <h3 style={{ margin: '0 0 8px 0', fontSize: '14px', color: '#991b1b', fontWeight: 700 }}>Alasan Penonaktifan:</h3>
                    <p style={{ margin: 0, fontSize: '14px', color: '#b91c1c', lineHeight: 1.5 }}>
                        {user?.deactivation_reason || "Tidak ada alasan spesifik yang diberikan."}
                    </p>
                </div>

                {/* Appeal State Rendering */}
                {appeal?.status === 'pending' && (
                    <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '12px', padding: '24px', textAlign: 'center' }}>
                        <CheckCircle size={32} color="#d97706" style={{ margin: '0 auto 12px auto' }} />
                        <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', color: '#92400e' }}>Pertinjauan Sedang Diproses</h3>
                        <p style={{ margin: 0, fontSize: '14px', color: '#b45309' }}>
                            Anda sudah mengajukan pertinjauan kembali. Harap tunggu hingga Administrator selesai meninjau pengajuan Anda.
                        </p>
                    </div>
                )}

                {appeal?.status === 'rejected' && (
                    <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '12px', padding: '24px' }}>
                        <div style={{ textAlign: 'center', marginBottom: '16px' }}>
                            <XCircle size={32} color="#ef4444" style={{ margin: '0 auto 12px auto' }} />
                            <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', color: '#991b1b' }}>Pertinjauan Ditolak</h3>
                            <p style={{ margin: 0, fontSize: '14px', color: '#b91c1c' }}>
                                Pertinjauan Anda telah ditolak oleh Administrator. Silakan datang langsung ke kantor untuk melakukan penyelesaian lebih lanjut.
                            </p>
                        </div>
                        <div style={{ background: '#fff', padding: '12px', borderRadius: '8px', border: '1px solid #fecaca' }}>
                            <h4 style={{ margin: '0 0 4px 0', fontSize: '12px', color: '#991b1b', fontWeight: 700 }}>Balasan Administrator:</h4>
                            <p style={{ margin: 0, fontSize: '13px', color: '#7f1d1d' }}>{appeal.admin_reply}</p>
                        </div>
                    </div>
                )}

                {(!appeal || appeal.status === 'accepted') && (
                    <form onSubmit={handleSubmitAppeal} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <h3 style={{ fontSize: '16px', margin: '0 0 8px 0', color: 'var(--text-primary)', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>Ajukan Pertinjauan Kembali</h3>
                        
                        {message && (
                            <div style={{ padding: '12px', borderRadius: '8px', fontSize: '13px', background: message.type === 'success' ? '#dcfce7' : '#fee2e2', color: message.type === 'success' ? '#166534' : '#991b1b' }}>
                                {message.text}
                            </div>
                        )}

                        <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>Alasan Pemulihan Akun</label>
                            <textarea 
                                value={appealReason}
                                onChange={(e) => setAppealReason(e.target.value)}
                                placeholder="Jelaskan mengapa akun Anda harus diaktifkan kembali..."
                                required
                                rows={4}
                                style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--border)', outline: 'none', fontSize: '14px', resize: 'vertical' }}
                            ></textarea>
                        </div>
                        
                        <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>Lampirkan Bukti (Foto/Dokumen)</label>
                            <div style={{ position: 'relative', border: '1px dashed var(--border)', borderRadius: '8px', padding: '16px', textAlign: 'center', background: '#fafafa', cursor: 'pointer' }}>
                                <input 
                                    type="file" 
                                    onChange={(e) => setProofFile(e.target.files[0])}
                                    style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' }}
                                    accept=".jpg,.jpeg,.png,.pdf"
                                />
                                <UploadCloud size={24} color="var(--text-muted)" style={{ margin: '0 auto 8px auto' }} />
                                <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                                    {proofFile ? proofFile.name : "Klik atau seret file ke sini untuk mengunggah (Max: 5MB)"}
                                </div>
                            </div>
                        </div>

                        <button 
                            type="submit" 
                            disabled={submitting}
                            style={{ padding: '12px', borderRadius: '8px', background: 'var(--primary)', color: 'white', border: 'none', fontWeight: 600, cursor: submitting ? 'not-allowed' : 'pointer', opacity: submitting ? 0.7 : 1 }}
                        >
                            {submitting ? 'Mengirim...' : 'Kirim Pengajuan'}
                        </button>
                    </form>
                )}

                <div style={{ marginTop: '32px', textAlign: 'center' }}>
                    <button onClick={handleLogout} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontWeight: 600, fontSize: '14px' }}>
                        <LogOut size={16} /> Keluar dari Akun
                    </button>
                </div>
            </div>
        </div>
    );
}
