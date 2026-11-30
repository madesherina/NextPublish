"use client";

import { useState, useEffect } from "react";
import { Plus, Edit, Search, Shield, AlertCircle, Eye, EyeOff, Power, Lock, Copy, Check } from "lucide-react";
import Link from "next/link";

export default function UsersManagementPage() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [visiblePasswords, setVisiblePasswords] = useState({});
    const [copiedUserId, setCopiedUserId] = useState(null);

    const togglePasswordVisibility = (id) => {
        setVisiblePasswords((prev) => ({ ...prev, [id]: !prev[id] }));
    };

    const handleCopyPassword = async (id, password) => {
        if (!password) return;
        try {
            await navigator.clipboard.writeText(password);
            setCopiedUserId(id);
            setTimeout(() => setCopiedUserId(null), 2000);
        } catch {
            alert("Gagal menyalin sandi.");
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        const token = localStorage.getItem("token");
        if (!token) return;

        try {
            const res = await fetch("http://127.0.0.1:8000/api/v1/admin/users", {
                headers: { "Authorization": `Bearer ${token}` }
            });
            const data = await res.json();
            if (res.ok) {
                setUsers(data.data);
            }
        } catch (error) {
            console.error("Failed to fetch users:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleToggleStatus = async (id, currentStatus) => {
        let reason = "";
        
        if (currentStatus) {
            // We are deactivating, require reason
            reason = prompt("Silakan masukkan alasan mengapa Anda menonaktifkan pengguna ini:");
            if (reason === null) return; // User cancelled prompt
            if (!reason.trim()) {
                alert("Alasan penonaktifan wajib diisi.");
                return;
            }
        } else {
            // We are activating
            if (!confirm("Apakah Anda yakin ingin mengaktifkan kembali pengguna ini?")) return;
        }

        const action = currentStatus ? 'menonaktifkan' : 'mengaktifkan';

        const token = localStorage.getItem("token");
        try {
            const res = await fetch(`http://127.0.0.1:8000/api/v1/admin/users/${id}/toggle-status`, {
                method: "PATCH",
                headers: { 
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ reason })
            });

            if (res.ok) {
                const data = await res.json();
                setUsers(users.map(u => u.id === id ? { ...u, is_active: data.data.is_active } : u));
            } else {
                alert(`Gagal ${action} pengguna.`);
            }
        } catch (error) {
            console.error(`Error ${action} user:`, error);
        }
    };

    const filteredUsers = users.filter(user => 
        user.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        user.email.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const getRoleColor = (roleName) => {
        switch (roleName?.toLowerCase()) {
            case 'administrator': return { bg: '#fee2e2', text: '#ef4444' };
            case 'creator': return { bg: '#e0e7ff', text: '#6366f1' };
            case 'verifikator': return { bg: '#fef3c7', text: '#f59e0b' };
            case 'publisher': return { bg: '#dcfce7', text: '#22c55e' };
            default: return { bg: 'var(--primary-soft)', text: 'var(--primary)' };
        }
    };

    return (
        <div className="content-management-page">
            <section className="management-header">
                <div className="management-heading">
                    <span className="management-eyebrow">ADMINISTRATOR</span>
                    <h2>Kelola Pengguna</h2>
                    <p>Atur akun pengguna, role, dan hak akses ke dalam sistem.</p>
                </div>
                <div className="management-actions">
                    <Link href="/administrator/users/create" className="management-create-button" style={{ textDecoration: 'none' }}>
                        <Plus size={16} /> Tambah Pengguna
                    </Link>
                </div>
            </section>

            <div style={{ background: 'var(--surface)', borderRadius: '16px', border: '1px solid var(--border)', overflow: 'hidden' }}>
                
                {/* TOOLBAR */}
                <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', background: 'var(--background)', border: '1px solid var(--border)', borderRadius: '12px', padding: '8px 16px', width: '300px' }}>
                        <Search size={16} color="var(--text-muted)" style={{ marginRight: '8px' }} />
                        <input 
                            type="text" 
                            placeholder="Cari nama atau email..." 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '13px', color: 'var(--text-primary)' }}
                        />
                    </div>
                </div>

                {/* CARDS GRID */}
                <div style={{ padding: '24px' }}>
                    <div style={{ 
                        display: 'grid', 
                        gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', 
                        gap: '24px' 
                    }}>
                        {loading ? (
                            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)', gridColumn: '1 / -1' }}>Memuat data...</div>
                        ) : filteredUsers.length === 0 ? (
                            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)', gridColumn: '1 / -1' }}>
                                <AlertCircle size={32} style={{ opacity: 0.2, margin: '0 auto 12px auto' }} />
                                Belum ada pengguna ditemukan.
                            </div>
                        ) : (
                            filteredUsers.map((user) => {
                                const roleName = user.roles && user.roles.length > 0 ? user.roles[0].name : 'Tanpa Role';
                                const roleColors = getRoleColor(roleName);
                                
                                return (
                                <div key={user.id} style={{ 
                                    background: 'var(--background)', 
                                    border: '1px solid var(--border)', 
                                    borderRadius: '16px', 
                                    padding: '24px', 
                                    display: 'flex', 
                                    flexDirection: 'column', 
                                    gap: '16px',
                                    transition: 'all 0.2s',
                                    boxShadow: '0 2px 8px rgba(0,0,0,0.02)'
                                }} onMouseOver={(e) => {e.currentTarget.style.borderColor = 'var(--primary)'; e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.05)';}} onMouseOut={(e) => {e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.02)';}}>
                                    
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: user.avatar ? `url(http://127.0.0.1:8000/storage/${user.avatar}) center/cover` : 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '18px' }}>
                                                {!user.avatar && user.name.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <p style={{ margin: '0 0 4px 0', fontSize: '15px', color: 'var(--text-primary)', fontWeight: 700 }}>{user.name}</p>
                                                <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-secondary)' }}>{user.email}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: roleColors.bg, color: roleColors.text, padding: '6px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 600 }}>
                                                <Shield size={14} />
                                                {roleName}
                                            </span>
                                            {(user.is_active === 0 || user.is_active === false) ? (
                                                <span style={{ display: 'inline-flex', alignItems: 'center', background: '#fee2e2', color: '#ef4444', padding: '6px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 600 }}>
                                                    Nonaktif
                                                </span>
                                            ) : null}
                                        </div>
                                        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                                            Join: {new Date(user.created_at).toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric' })}
                                        </div>
                                    </div>

                                    {/* PASSWORD INFO (KHUSUS ADMIN) */}
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', padding: '8px 12px', borderRadius: '10px', background: 'var(--surface)', border: '1px solid var(--border)', fontSize: '12px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0, flex: 1 }}>
                                            <Lock size={13} color="var(--text-muted)" style={{ flexShrink: 0 }} />
                                            <span style={{ color: 'var(--text-muted)', flexShrink: 0 }}>Sandi:</span>
                                            <span style={{
                                                color: user.viewable_password ? 'var(--text-primary)' : 'var(--text-muted)',
                                                fontWeight: 600,
                                                fontFamily: user.viewable_password && visiblePasswords[user.id] ? 'monospace' : 'inherit',
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis',
                                                whiteSpace: 'nowrap'
                                            }}>
                                                {user.viewable_password
                                                    ? (visiblePasswords[user.id] ? user.viewable_password : '••••••••')
                                                    : 'Belum tercatat'}
                                            </span>
                                        </div>
                                        {user.viewable_password && (
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                                                <button
                                                    type="button"
                                                    onClick={() => togglePasswordVisibility(user.id)}
                                                    title={visiblePasswords[user.id] ? "Sembunyikan sandi" : "Lihat sandi"}
                                                    style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' }}
                                                >
                                                    {visiblePasswords[user.id] ? <EyeOff size={14} /> : <Eye size={14} />}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleCopyPassword(user.id, user.viewable_password)}
                                                    title="Salin sandi"
                                                    style={{ background: 'transparent', border: 'none', color: copiedUserId === user.id ? 'var(--primary)' : 'var(--text-secondary)', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' }}
                                                >
                                                    {copiedUserId === user.id ? <Check size={14} /> : <Copy size={14} />}
                                                </button>
                                            </div>
                                        )}
                                    </div>

                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        <Link href={`/administrator/users/${user.id}`} style={{ flex: 1, padding: '10px', borderRadius: '10px', background: 'var(--surface)', color: 'var(--text-secondary)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontSize: '13px', fontWeight: 600, transition: 'all 0.2s', textDecoration: 'none' }} onMouseOver={(e) => {e.currentTarget.style.color = '#3b82f6'; e.currentTarget.style.borderColor = '#3b82f6'; e.currentTarget.style.background = '#eff6ff';}} onMouseOut={(e) => {e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--surface)';}}>
                                            <Eye size={16} /> Detail
                                        </Link>
                                        <Link href={`/administrator/users/${user.id}/edit`} style={{ flex: 1, padding: '10px', borderRadius: '10px', background: 'var(--surface)', color: 'var(--text-secondary)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontSize: '13px', fontWeight: 600, transition: 'all 0.2s', textDecoration: 'none' }} onMouseOver={(e) => {e.currentTarget.style.color = 'var(--primary)'; e.currentTarget.style.borderColor = 'var(--primary)'; e.currentTarget.style.background = 'var(--primary-light)';}} onMouseOut={(e) => {e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--surface)';}}>
                                            <Edit size={16} /> Edit
                                        </Link>
                                        <button onClick={() => handleToggleStatus(user.id, user.is_active)} title={user.is_active ? "Nonaktifkan Pengguna" : "Aktifkan Pengguna"} style={{ padding: '10px', borderRadius: '10px', background: 'var(--surface)', color: user.is_active ? 'var(--text-secondary)' : '#f59e0b', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s', cursor: 'pointer' }} onMouseOver={(e) => {e.currentTarget.style.color = user.is_active ? '#ef4444' : '#d97706'; e.currentTarget.style.borderColor = user.is_active ? '#ef4444' : '#d97706'; e.currentTarget.style.background = user.is_active ? '#fef2f2' : '#fffbeb';}} onMouseOut={(e) => {e.currentTarget.style.color = user.is_active ? 'var(--text-secondary)' : '#f59e0b'; e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--surface)';}}>
                                            <Power size={16} />
                                        </button>
                                    </div>
                                </div>
                            )})
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
