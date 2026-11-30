"use client";

import { useState, useEffect } from "react";
import { ArrowLeft, Save, User, Mail, Lock, Shield, Eye, EyeOff, Copy, Check, AlertCircle } from "lucide-react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";

export default function EditUserPage() {
    const router = useRouter();
    const params = useParams();
    const userId = Array.isArray(params?.id) ? params.id[0] : params?.id;

    const [roles, setRoles] = useState([]);
    const [targetUser, setTargetUser] = useState(null);
    const [loading, setLoading] = useState(false);
    const [loadingData, setLoadingData] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [copied, setCopied] = useState(false);

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        role: ""
    });

    useEffect(() => {
        if (!userId) return;

        let active = true;
        const loadAll = async () => {
            setLoadingData(true);
            setLoadError("");
            const token = localStorage.getItem("token");
            if (!token) {
                setLoadError("Sesi login tidak ditemukan.");
                setLoadingData(false);
                return;
            }

            try {
                const [rolesRes, userRes] = await Promise.all([
                    fetch("http://127.0.0.1:8000/api/v1/admin/roles", {
                        headers: {
                            "Accept": "application/json",
                            "Authorization": `Bearer ${token}`
                        }
                    }),
                    fetch(`http://127.0.0.1:8000/api/v1/admin/users/${userId}`, {
                        headers: {
                            "Accept": "application/json",
                            "Authorization": `Bearer ${token}`
                        }
                    })
                ]);

                const [rolesData, userData] = await Promise.all([rolesRes.json(), userRes.json()]);

                if (!active) return;

                if (rolesRes.ok && Array.isArray(rolesData.data)) {
                    setRoles(rolesData.data);
                }

                if (userRes.ok && userData.data) {
                    const u = userData.data;
                    setTargetUser(u);
                    setFormData({
                        name: u.name || "",
                        email: u.email || "",
                        password: u.viewable_password || "",
                        role: u.roles && u.roles.length > 0 ? u.roles[0].name : "Creator"
                    });
                } else {
                    setLoadError(userData.message || "Gagal memuat data pengguna.");
                }
            } catch (error) {
                console.error("Failed to fetch user:", error);
                if (active) setLoadError("Terjadi kesalahan saat memuat data pengguna.");
            } finally {
                if (active) setLoadingData(false);
            }
        };

        loadAll();
        return () => {
            active = false;
        };
    }, [userId]);

    const handleFieldChange = (field, value) => {
        setFormData((prev) => ({
            ...prev,
            [field]: value
        }));
    };

    const handleCopyPassword = async () => {
        const valueToCopy = formData.password || targetUser?.viewable_password;
        if (!valueToCopy) return;
        try {
            await navigator.clipboard.writeText(valueToCopy);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            alert("Gagal menyalin kata sandi.");
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!targetUser || !userId) return;

        const passwordChanged = Boolean(formData.password) && formData.password !== (targetUser.viewable_password || "");
        if (passwordChanged && formData.password.length < 8) {
            alert("Password baru minimal 8 karakter.");
            return;
        }

        setLoading(true);
        const token = localStorage.getItem("token");

        const sendData = {
            name: formData.name.trim(),
            email: formData.email.trim(),
            role: formData.role
        };

        if (passwordChanged) {
            sendData.password = formData.password;
        }

        try {
            const res = await fetch(`http://127.0.0.1:8000/api/v1/admin/users/${targetUser.id}`, {
                method: "PUT",
                headers: {
                    "Accept": "application/json",
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(sendData)
            });

            const data = await res.json();

            if (res.ok) {
                // Hanya sinkronkan localStorage jika admin sedang mengedit akunnya sendiri
                try {
                    const currentUserStr = localStorage.getItem("user");
                    if (currentUserStr) {
                        const currentUser = JSON.parse(currentUserStr);
                        if (Number(currentUser.id) === Number(targetUser.id)) {
                            const updatedSelf = {
                                ...currentUser,
                                name: data.data.name,
                                email: data.data.email,
                                roles: data.data.roles ? data.data.roles.map(r => r.name) : currentUser.roles
                            };
                            localStorage.setItem("user", JSON.stringify(updatedSelf));
                            window.dispatchEvent(new Event("storage"));
                        }
                    }
                } catch {}

                router.push("/administrator/users");
            } else {
                const firstError = data.errors ? Object.values(data.errors)[0]?.[0] : null;
                alert(firstError || data.message || "Gagal mengedit pengguna.");
            }
        } catch (error) {
            console.error("Failed to update user:", error);
            alert("Terjadi kesalahan.");
        } finally {
            setLoading(false);
        }
    };

    const targetRoleName = targetUser?.roles?.[0]?.name || "Tanpa Role";

    return (
        <div className="content-management-page" style={{ display: 'flex', justifyContent: 'center' }}>
            <div style={{ width: '100%', maxWidth: '800px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
                <section className="management-header" style={{ padding: '0 0 24px 0', borderBottom: 'none' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <Link href="/administrator/users" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '40px', height: '40px', borderRadius: '50%', background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text-secondary)', transition: 'all 0.2s', textDecoration: 'none' }} onMouseOver={(e) => {e.currentTarget.style.color = 'var(--primary)'; e.currentTarget.style.borderColor = 'var(--primary)';}} onMouseOut={(e) => {e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.borderColor = 'var(--border)';}}>
                            <ArrowLeft size={20} />
                        </Link>
                        <div className="management-heading">
                            <span className="management-eyebrow">EDIT PENGGUNA</span>
                            <h2>Ubah Data Pengguna</h2>
                        </div>
                    </div>
                    <div className="management-actions">
                        <button
                            type="submit"
                            form="edit-user-form"
                            className="primary-button"
                            disabled={loading || loadingData || !targetUser}
                        >
                            <Save size={16} /> {loading ? "Menyimpan..." : "Simpan Perubahan"}
                        </button>
                    </div>
                </section>

                {loadingData ? (
                    <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Memuat data pengguna...</div>
                ) : loadError ? (
                    <div style={{ padding: '24px', borderRadius: '16px', background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#dc2626', display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <AlertCircle size={20} />
                        <span>{loadError}</span>
                    </div>
                ) : (
                    <>
                        {/* BANNER AKUN YANG SEDANG DIEDIT */}
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            flexWrap: 'wrap',
                            gap: '12px',
                            padding: '16px 20px',
                            borderRadius: '14px',
                            background: 'var(--surface)',
                            border: '1px solid var(--border)'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--primary-soft)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '16px' }}>
                                    {targetUser?.name ? targetUser.name.charAt(0).toUpperCase() : 'U'}
                                </div>
                                <div>
                                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Sedang mengedit akun pengguna (ID #{targetUser?.id})</div>
                                    <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)' }}>
                                        {targetUser?.name} <span style={{ fontWeight: 500, color: 'var(--text-secondary)' }}>({targetUser?.email})</span>
                                    </div>
                                </div>
                            </div>
                            <span style={{ fontSize: '12px', fontWeight: 600, padding: '5px 12px', borderRadius: '999px', background: 'var(--primary-soft)', color: 'var(--primary)' }}>
                                Role: {targetRoleName}
                            </span>
                        </div>

                        <form id="edit-user-form" onSubmit={handleSubmit} autoComplete="off" style={{ background: 'var(--surface)', borderRadius: '16px', border: '1px solid var(--border)', padding: '32px', display: 'flex', flexDirection: 'column', gap: '24px' }}>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <label style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>Nama Lengkap</label>
                                <div style={{ position: 'relative' }}>
                                    <User size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
                                    <input
                                        type="text"
                                        name="edit_target_name"
                                        autoComplete="off"
                                        value={formData.name}
                                        onChange={(e) => handleFieldChange("name", e.target.value)}
                                        placeholder="Masukkan nama lengkap"
                                        required
                                        style={{ width: '100%', padding: '12px 16px 12px 48px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--background)', color: 'var(--text-primary)', fontSize: '14px', outline: 'none' }}
                                        onFocus={(e) => e.target.style.borderColor = 'var(--primary)'}
                                        onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
                                    />
                                </div>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <label style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>Alamat Email</label>
                                <div style={{ position: 'relative' }}>
                                    <Mail size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
                                    <input
                                        type="email"
                                        name="edit_target_email"
                                        autoComplete="off"
                                        value={formData.email}
                                        onChange={(e) => handleFieldChange("email", e.target.value)}
                                        placeholder="nama@email.com"
                                        required
                                        style={{ width: '100%', padding: '12px 16px 12px 48px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--background)', color: 'var(--text-primary)', fontSize: '14px', outline: 'none' }}
                                        onFocus={(e) => e.target.style.borderColor = 'var(--primary)'}
                                        onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
                                    />
                                </div>
                            </div>

                            {/* KATA SANDI (BISA DILIHAT, DISALIN, DAN LANGSUNG DIUBAH) */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <label style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>Kata Sandi (Password)</label>
                                <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <div style={{ position: 'relative', flex: 1 }}>
                                        <Lock size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            name="edit_target_new_password"
                                            autoComplete="new-password"
                                            value={formData.password}
                                            onChange={(e) => handleFieldChange("password", e.target.value)}
                                            placeholder={targetUser?.viewable_password ? "Masukkan kata sandi baru (min. 8 karakter)" : "Belum tercatat — ketik kata sandi baru di sini (min. 8 karakter)"}
                                            minLength={8}
                                            style={{ width: '100%', padding: '12px 48px 12px 48px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--background)', color: 'var(--text-primary)', fontSize: '14px', fontFamily: showPassword ? 'monospace' : 'inherit', outline: 'none' }}
                                            onFocus={(e) => e.target.style.borderColor = 'var(--primary)'}
                                            onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword((v) => !v)}
                                            style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' }}
                                            title={showPassword ? "Sembunyikan sandi" : "Lihat sandi"}
                                        >
                                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>
                                    {formData.password && (
                                        <button
                                            type="button"
                                            onClick={handleCopyPassword}
                                            title="Salin sandi"
                                            style={{ padding: '12px 14px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--background)', color: copied ? 'var(--primary)' : 'var(--text-secondary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: 600, flexShrink: 0 }}
                                        >
                                            {copied ? <Check size={16} /> : <Copy size={16} />}
                                            {copied ? "Tersalin" : "Salin"}
                                        </button>
                                    )}
                                </div>
                                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                                    {targetUser?.viewable_password
                                        ? "Klik ikon mata untuk melihat sandi saat ini, atau ketik langsung untuk menggantinya."
                                        : "Sandi akun lama belum tercatat. Ketik sandi baru (min. 8 karakter) lalu simpan, atau kosongkan jika tidak ingin mengubah sandi."}
                                </span>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <label style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>Role / Hak Akses</label>
                                <div style={{ position: 'relative' }}>
                                    <Shield size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
                                    <select
                                        name="edit_target_role"
                                        value={formData.role}
                                        onChange={(e) => handleFieldChange("role", e.target.value)}
                                        required
                                        style={{ width: '100%', padding: '12px 16px 12px 48px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--background)', color: 'var(--text-primary)', fontSize: '14px', outline: 'none', appearance: 'none' }}
                                        onFocus={(e) => e.target.style.borderColor = 'var(--primary)'}
                                        onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
                                    >
                                        {roles.map(role => (
                                            <option key={role.id} value={role.name}>{role.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                        </form>
                    </>
                )}
            </div>
        </div>
    );
}
