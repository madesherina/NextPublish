"use client";

import { useState, useEffect } from "react";
import { ArrowLeft, Edit, Mail, Shield, Calendar, Activity, CheckCircle, Lock, Eye, EyeOff, Copy, Check, XCircle } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";

export default function UserDetailPage() {
    const params = useParams();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [copiedPassword, setCopiedPassword] = useState(false);

    const handleCopyPassword = async () => {
        if (!user?.viewable_password) return;
        try {
            await navigator.clipboard.writeText(user.viewable_password);
            setCopiedPassword(true);
            setTimeout(() => setCopiedPassword(false), 2000);
        } catch {
            alert("Gagal menyalin kata sandi.");
        }
    };

    useEffect(() => {
        if (params.id) {
            fetchUser();
        }
    }, [params.id]);

    const fetchUser = async () => {
        const token = localStorage.getItem("token");
        if (!token) return;

        try {
            const res = await fetch(`http://127.0.0.1:8000/api/v1/admin/users/${params.id}`, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            const data = await res.json();
            if (res.ok) {
                setUser(data.data);
            }
        } catch (error) {
            console.error("Failed to fetch user:", error);
        } finally {
            setLoading(false);
        }
    };

    const getRoleColor = (roleName) => {
        switch (roleName?.toLowerCase()) {
            case 'administrator': return { bg: '#fee2e2', text: '#ef4444' };
            case 'creator': return { bg: '#e0e7ff', text: '#6366f1' };
            case 'verifikator': return { bg: '#fef3c7', text: '#f59e0b' };
            case 'publisher': return { bg: '#dcfce7', text: '#22c55e' };
            default: return { bg: 'var(--primary-soft)', text: 'var(--primary)' };
        }
    };

    if (loading) {
        return (
            <div className="content-management-page" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
                <p style={{ color: 'var(--text-muted)' }}>Memuat data pengguna...</p>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="content-management-page" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
                <p style={{ color: '#ef4444' }}>Pengguna tidak ditemukan.</p>
            </div>
        );
    }

    const roleName = user.roles && user.roles.length > 0 ? user.roles[0].name : 'Tanpa Role';
    const roleColors = getRoleColor(roleName);
    const joinDate = new Date(user.created_at).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' });
    const joinTime = new Date(user.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

    return (
        <div className="content-management-page" style={{ display: 'flex', justifyContent: 'center' }}>
            <div style={{ width: '100%', maxWidth: '1100px', display: 'flex', flexDirection: 'column', gap: '24px' }}>

                {/* HEADER */}
                <section className="management-header" style={{ padding: '0 0 24px 0', borderBottom: 'none' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <Link href="/administrator/users" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '40px', height: '40px', borderRadius: '50%', background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text-secondary)', transition: 'all 0.2s', textDecoration: 'none' }} onMouseOver={(e) => { e.currentTarget.style.color = 'var(--primary)'; e.currentTarget.style.borderColor = 'var(--primary)'; }} onMouseOut={(e) => { e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.borderColor = 'var(--border)'; }}>
                            <ArrowLeft size={20} />
                        </Link>
                        <div className="management-heading">
                            <span className="management-eyebrow">DETAIL PENGGUNA</span>
                            <h2>{user.name}</h2>
                        </div>
                    </div>
                    <div className="management-actions">
                        <Link
                            href={`/administrator/users/${user.id}/edit`}
                            className="primary-button"
                            style={{ textDecoration: 'none' }}
                        >
                            <Edit size={16} /> Edit Pengguna
                        </Link>
                    </div>
                </section>

                {/* 2 COLUMN LAYOUT */}
                <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '32px', alignItems: 'start' }}>

                    {/* LEFT COLUMN: PROFILE CARD */}
                    <div style={{ background: 'var(--surface)', borderRadius: '24px', border: '1px solid var(--border)', overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: '0 10px 30px rgba(0,0,0,0.02)' }}>
                        <div style={{ height: '160px', background: `linear-gradient(135deg, ${roleColors.text} 0%, ${roleColors.bg} 100%)`, position: 'relative', overflow: 'hidden' }}>
                            {/* Abstract Shapes inside Cover */}
                            <div style={{ position: 'absolute', top: '-20px', right: '-20px', width: '120px', height: '120px', borderRadius: '50%', background: 'rgba(255,255,255,0.2)', filter: 'blur(10px)' }}></div>
                            <div style={{ position: 'absolute', bottom: '-40px', left: '20px', width: '150px', height: '150px', borderRadius: '50%', background: 'rgba(255,255,255,0.15)', filter: 'blur(20px)' }}></div>
                        </div>
                        <div style={{ padding: '0 32px 32px 32px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', marginTop: '-80px' }}>
                            <div
                                onClick={() => user.avatar && setIsPhotoModalOpen(true)}
                                style={{ width: '150px', height: '150px', borderRadius: '50%', background: 'var(--surface)', border: '6px solid var(--surface)', boxShadow: `0 12px 30px -10px ${roleColors.text}40`, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px', position: 'relative', zIndex: 2, cursor: user.avatar ? 'pointer' : 'default', transition: 'transform 0.2s' }}
                                onMouseOver={(e) => { if (user.avatar) e.currentTarget.style.transform = 'scale(1.05)' }}
                                onMouseOut={(e) => { if (user.avatar) e.currentTarget.style.transform = 'scale(1)' }}
                            >
                                {user.avatar ? (
                                    <img src={`http://127.0.0.1:8000/storage/${user.avatar}`} alt={user.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                ) : (
                                    <div style={{ width: '100%', height: '100%', background: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '48px', fontWeight: 'bold' }}>
                                        {user.name.charAt(0).toUpperCase()}
                                    </div>
                                )}
                            </div>

                            <h3 style={{ margin: '0 0 8px 0', fontSize: '28px', color: 'var(--text-primary)', fontWeight: 800, letterSpacing: '-0.02em' }}>{user.name}</h3>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: roleColors.bg, color: roleColors.text, padding: '6px 14px', borderRadius: '20px', fontSize: '13px', fontWeight: 600 }}>
                                    <Shield size={14} />
                                    {roleName}
                                </span>
                            </div>

                            <p style={{ margin: '0 0 24px 0', fontSize: '14px', color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'var(--background)', padding: '8px 16px', borderRadius: '24px', border: '1px solid var(--border)' }}>
                                <Mail size={16} color="var(--text-muted)" /> {user.email}
                            </p>

                            {user.bio && (
                                <div style={{ background: 'linear-gradient(to right, var(--background), transparent)', padding: '20px', borderRadius: '0 16px 16px 0', borderLeft: `4px solid ${roleColors.text}`, width: '100%', textAlign: 'left', marginTop: '8px' }}>
                                    <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-secondary)', lineHeight: '1.7', fontStyle: 'italic' }}>
                                        "{user.bio}"
                                    </p>
                                </div>
                            )}
                            
                            {user.bio && (
                                <div style={{ background: 'linear-gradient(to right, var(--background), transparent)', padding: '20px', borderRadius: '0 16px 16px 0', borderLeft: `4px solid ${roleColors.text}`, width: '100%', textAlign: 'left', marginTop: '8px' }}>
                                    <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-secondary)', lineHeight: '1.7', fontStyle: 'italic' }}>
                                        "{user.bio}"
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* RIGHT COLUMN: DATA & ACTIVITIES */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

                        {/* BASIC INFO */}
                        <div style={{ background: 'var(--surface)', borderRadius: '16px', border: '1px solid var(--border)', padding: '24px' }}>
                            <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', color: 'var(--text-primary)' }}>Informasi Akun</h3>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px', background: 'var(--background)', borderRadius: '12px', border: '1px solid var(--border)' }}>
                                    <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'var(--primary-soft)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <Calendar size={20} />
                                    </div>
                                    <div>
                                        <p style={{ margin: '0 0 2px 0', fontSize: '12px', color: 'var(--text-muted)' }}>Bergabung Sejak</p>
                                        <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-primary)', fontWeight: 600 }}>{joinDate}</p>
                                        <p style={{ margin: 0, fontSize: '11px', color: 'var(--text-muted)' }}>{joinTime} WITA</p>
                                    </div>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px', background: 'var(--background)', borderRadius: '12px', border: '1px solid var(--border)' }}>
                                    <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: (user.is_active === 0 || user.is_active === false) ? '#fee2e2' : '#dcfce7', color: (user.is_active === 0 || user.is_active === false) ? '#ef4444' : '#22c55e', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        {(user.is_active === 0 || user.is_active === false) ? <XCircle size={20} /> : <CheckCircle size={20} />}
                                    </div>
                                    <div>
                                        <p style={{ margin: '0 0 2px 0', fontSize: '12px', color: 'var(--text-muted)' }}>Status Akun</p>
                                        <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-primary)', fontWeight: 600 }}>
                                            {(user.is_active === 0 || user.is_active === false) ? 'Nonaktif' : 'Aktif'}
                                        </p>
                                        <p style={{ margin: 0, fontSize: '11px', color: 'var(--text-muted)' }}>
                                            {(user.is_active === 0 || user.is_active === false) ? 'Akun sedang ditangguhkan' : 'Telah Terverifikasi'}
                                        </p>
                                    </div>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px', background: 'var(--background)', borderRadius: '12px', border: '1px solid var(--border)' }}>
                                    <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: roleColors.bg, color: roleColors.text, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <Shield size={20} />
                                    </div>
                                    <div>
                                        <p style={{ margin: '0 0 2px 0', fontSize: '12px', color: 'var(--text-muted)' }}>Role Pengguna</p>
                                        <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-primary)', fontWeight: 600 }}>{roleName}</p>
                                        <p style={{ margin: 0, fontSize: '11px', color: 'var(--text-muted)' }}>Hak Akses Sistem</p>
                                    </div>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px', background: 'var(--background)', borderRadius: '12px', border: '1px solid var(--border)' }}>
                                    <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: '#f3f4f6', color: '#6b7280', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                        <Lock size={20} />
                                    </div>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <p style={{ margin: '0 0 2px 0', fontSize: '12px', color: 'var(--text-muted)' }}>Kata Sandi (Password)</p>
                                        {user.viewable_password ? (
                                            <>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                                                    <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-primary)', fontWeight: 600, fontFamily: showPassword ? 'monospace' : 'inherit', wordBreak: 'break-all' }}>
                                                        {showPassword ? user.viewable_password : '••••••••'}
                                                    </p>
                                                    <button
                                                        type="button"
                                                        onClick={() => setShowPassword((v) => !v)}
                                                        title={showPassword ? "Sembunyikan sandi" : "Lihat sandi"}
                                                        style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '6px', padding: '3px 6px', cursor: 'pointer', color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '11px' }}
                                                    >
                                                        {showPassword ? <EyeOff size={12} /> : <Eye size={12} />}
                                                        {showPassword ? 'Tutup' : 'Lihat'}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={handleCopyPassword}
                                                        title="Salin sandi"
                                                        style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '6px', padding: '3px 6px', cursor: 'pointer', color: copiedPassword ? 'var(--primary)' : 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '11px' }}
                                                    >
                                                        {copiedPassword ? <Check size={12} /> : <Copy size={12} />}
                                                        {copiedPassword ? 'Tersalin' : 'Salin'}
                                                    </button>
                                                </div>
                                                <p style={{ margin: '2px 0 0 0', fontSize: '11px', color: 'var(--text-muted)' }}>Akses khusus Administrator</p>
                                            </>
                                        ) : (
                                            <>
                                                <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 600 }}>Belum tercatat</p>
                                                <p style={{ margin: 0, fontSize: '11px', color: 'var(--text-muted)' }}>Muncul setelah user login ulang / ubah sandi</p>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* ACTIVITIES */}
                        <div style={{ background: 'var(--surface)', borderRadius: '16px', border: '1px solid var(--border)', padding: '24px' }}>
                            <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <Activity size={18} color="var(--primary)" /> Ringkasan Aktivitas Terakhir
                            </h3>
                            <div style={{ padding: '24px', background: 'var(--background)', borderRadius: '12px', border: '1px solid var(--border)' }}>
                                {(!user.activities || user.activities.length === 0) ? (
                                    <p style={{ margin: 0, textAlign: 'center', fontSize: '13px', color: 'var(--text-muted)' }}>Belum ada aktivitas tercatat untuk pengguna ini.</p>
                                ) : (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                        {user.activities.map(activity => (
                                            <div key={activity.id} style={{ display: 'flex', gap: '16px', borderBottom: '1px solid var(--border)', paddingBottom: '16px' }}>
                                                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--primary)', marginTop: '6px' }}></div>
                                                <div style={{ flex: 1 }}>
                                                    <p style={{ margin: '0 0 4px 0', fontSize: '14px', color: 'var(--text-primary)' }}>
                                                        {activity.description}
                                                    </p>
                                                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                                                        {new Date(activity.created_at).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })} WITA
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                    </div>
                </div>

                {/* PHOTO VIEW MODAL */}
                {isPhotoModalOpen && user.avatar && (
                    <div
                        style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 9999, display: 'flex', justifyContent: 'center', alignItems: 'center', backdropFilter: 'blur(5px)', cursor: 'zoom-out' }}
                        onClick={() => setIsPhotoModalOpen(false)}
                    >
                        <div style={{ position: 'relative', maxWidth: '90%', maxHeight: '90%' }}>
                            <img
                                src={`http://127.0.0.1:8000/storage/${user.avatar}`}
                                alt={user.name}
                                style={{ maxWidth: '100%', maxHeight: '90vh', objectFit: 'contain', borderRadius: '8px', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)' }}
                            />
                            <button
                                onClick={(e) => { e.stopPropagation(); setIsPhotoModalOpen(false); }}
                                style={{ position: 'absolute', top: '-40px', right: 0, background: 'none', border: 'none', color: '#fff', fontSize: '16px', cursor: 'pointer', padding: '8px' }}
                            >
                                Tutup (X)
                            </button>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
}
