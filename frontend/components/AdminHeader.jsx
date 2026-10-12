"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import {
    Bell,
    ChevronDown,
    LogOut,
    Search,
    User,
    Settings,
    CheckCircle
} from "lucide-react";
import Link from "next/link";

export default function AdminHeader() {
    const router = useRouter();
    const [user, setUser] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    
    // Dropdown states
    const [isNotifOpen, setIsNotifOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    
    const headerRef = useRef(null);

    const loadUser = () => {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
            try {
                setUser(JSON.parse(storedUser));
            } catch (e) {
                console.error("Failed to parse user data", e);
            }
        }
    };

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        loadUser();
        window.addEventListener("storage", loadUser);

        // Click outside to close dropdowns
        const handleClickOutside = (event) => {
            if (headerRef.current && !headerRef.current.contains(event.target)) {
                setIsNotifOpen(false);
                setIsProfileOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);

        // Fetch notifications (pending appeals)
        const fetchNotifications = async () => {
            const token = localStorage.getItem("token");
            if (!token) return;
            
            try {
                const res = await fetch("http://127.0.0.1:8000/api/v1/admin/appeals", {
                    headers: { "Authorization": `Bearer ${token}` }
                });
                const data = await res.json();
                if (res.ok && data.data) {
                    const pending = data.data.filter(appeal => appeal.status === 'pending');
                    setNotifications(pending);
                }
            } catch (error) {
                console.error("Failed to fetch admin notifications:", error);
            }
        };

        const userData = localStorage.getItem("user");
        if (userData) {
            const parsed = JSON.parse(userData);
            if (parsed.roles?.[0] === 'Administrator') {
                fetchNotifications();
            }
        }

        return () => {
            window.removeEventListener("storage", loadUser);
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        router.push("/login");
    };

    const handleSearch = (e) => {
        if (e.key === "Enter" && searchQuery.trim() !== "") {
            router.push(`/administrator/users?q=${encodeURIComponent(searchQuery)}`);
        }
    };

    const getInitial = (name) => {
        return name ? name.charAt(0).toUpperCase() : "U";
    };

    return (
        <header ref={headerRef} className="header" style={{ alignItems: 'center', padding: '16px 32px', borderBottom: '1px solid var(--border)', background: 'var(--background)', position: 'relative', zIndex: 50 }}>

            {/* LEFT AREA: SEARCH BAR */}
            <div style={{ flex: 1, display: 'flex', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '24px', padding: '8px 16px', width: '300px' }}>
                    <Search size={16} color="var(--text-muted)" style={{ marginRight: '8px' }} />
                    <input 
                        type="text" 
                        placeholder="Cari pengguna (Tekan Enter)..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={handleSearch}
                        style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '13px', color: 'var(--text-primary)' }}
                    />
                </div>
            </div>

            {/* HEADER ACTIONS */}
            <div className="header-actions" style={{ gap: '24px', position: 'relative' }}>

                {/* NOTIFICATION */}
                <div style={{ position: 'relative' }}>
                    <button
                        type="button"
                        onClick={() => { setIsNotifOpen(!isNotifOpen); setIsProfileOpen(false); }}
                        className="header-icon-button"
                        style={{ position: 'relative', background: isNotifOpen ? 'var(--surface-hover)' : 'transparent', border: 'none', cursor: 'pointer', padding: '8px', borderRadius: '50%' }}
                    >
                        <Bell size={20} strokeWidth={1.8} color="var(--text-secondary)" />
                        {notifications.length > 0 && (
                            <span className="notification-dot" style={{ position: 'absolute', top: '6px', right: '8px', width: '8px', height: '8px', background: '#ef4444', borderRadius: '50%', border: '2px solid var(--background)' }}></span>
                        )}
                    </button>

                    {/* NOTIFICATION DROPDOWN */}
                    {isNotifOpen && (
                        <div style={{ position: 'absolute', top: '48px', right: '-80px', width: '320px', background: 'var(--background)', border: '1px solid var(--border)', borderRadius: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
                            <div style={{ padding: '16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <strong style={{ fontSize: '14px', color: 'var(--text-primary)' }}>Notifikasi</strong>
                                {notifications.length > 0 && (
                                    <span style={{ fontSize: '12px', background: '#fee2e2', color: '#ef4444', padding: '2px 8px', borderRadius: '12px', fontWeight: 600 }}>
                                        {notifications.length} Baru
                                    </span>
                                )}
                            </div>
                            <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                                {notifications.length === 0 ? (
                                    <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
                                        <CheckCircle size={32} style={{ opacity: 0.2, margin: '0 auto 12px auto' }} />
                                        <p style={{ fontSize: '13px', margin: 0 }}>Belum ada notifikasi baru.</p>
                                    </div>
                                ) : (
                                    notifications.map(notif => (
                                        <Link key={notif.id} href="/administrator/appeals" style={{ display: 'flex', gap: '12px', padding: '16px', borderBottom: '1px solid var(--border)', textDecoration: 'none', background: 'var(--background)' }} onMouseOver={(e)=>e.currentTarget.style.background='var(--surface-hover)'} onMouseOut={(e)=>e.currentTarget.style.background='var(--background)'}>
                                            <div style={{ width: '8px', height: '8px', background: '#f59e0b', borderRadius: '50%', marginTop: '6px' }}></div>
                                            <div>
                                                <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>Pengajuan Pertinjauan Baru</div>
                                                <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Pengguna <strong>{notif.user?.name}</strong> mengajukan pemulihan akun.</div>
                                                <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                                                    {new Date(notif.created_at).toLocaleDateString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                                                </div>
                                            </div>
                                        </Link>
                                    ))
                                )}
                            </div>
                            <div style={{ padding: '12px', borderTop: '1px solid var(--border)', textAlign: 'center' }}>
                                <Link href="/administrator/appeals" style={{ fontSize: '12px', color: 'var(--primary)', textDecoration: 'none', fontWeight: 600 }}>Lihat Semua Pertinjauan</Link>
                            </div>
                        </div>
                    )}
                </div>

                <div className="header-divider" style={{ width: '1px', height: '24px', background: 'var(--border)' }}></div>

                {/* USER PROFILE */}
                <div style={{ position: 'relative' }}>
                    <div 
                        className="header-profile" 
                        onClick={() => { setIsProfileOpen(!isProfileOpen); setIsNotifOpen(false); }}
                        style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', padding: '4px 8px', borderRadius: '8px', background: isProfileOpen ? 'var(--surface-hover)' : 'transparent' }}
                    >
                        <div className="header-avatar" style={{ width: '36px', height: '36px', borderRadius: '50%', background: user?.avatar ? `url(http://127.0.0.1:8000/storage/${user.avatar.replace(/\\/g, '/')}) center/cover` : 'linear-gradient(135deg, #56a878, #2f7d57)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '14px' }}>
                            {!user?.avatar && getInitial(user?.name || "User")}
                        </div>
                        <div className="header-user-info" style={{ display: 'flex', flexDirection: 'column' }}>
                            <strong style={{ fontSize: '13px', color: 'var(--text-primary)' }}>
                                {user?.name || "Memuat..."}
                            </strong>
                            <span style={{ fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
                                {user?.roles?.[0] || "Member"}
                            </span>
                        </div>
                        <ChevronDown size={16} strokeWidth={1.8} color="var(--text-secondary)" style={{ transform: isProfileOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }} />
                    </div>

                    {/* PROFILE DROPDOWN */}
                    {isProfileOpen && (
                        <div style={{ position: 'absolute', top: '56px', right: '0', width: '220px', background: 'var(--background)', border: '1px solid var(--border)', borderRadius: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.05)', padding: '8px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <Link href="/administrator/settings" style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 12px', borderRadius: '8px', color: 'var(--text-primary)', textDecoration: 'none', fontSize: '13px', fontWeight: 500 }} onMouseOver={(e) => e.currentTarget.style.background = 'var(--surface-hover)'} onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}>
                                <User size={16} color="var(--text-secondary)" /> Profil Saya
                            </Link>
                            <Link href="/administrator/settings" style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 12px', borderRadius: '8px', color: 'var(--text-primary)', textDecoration: 'none', fontSize: '13px', fontWeight: 500 }} onMouseOver={(e) => e.currentTarget.style.background = 'var(--surface-hover)'} onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}>
                                <Settings size={16} color="var(--text-secondary)" /> Pengaturan Akun
                            </Link>
                            
                            <div style={{ height: '1px', background: 'var(--border)', margin: '4px 0' }}></div>
                            
                            <button 
                                onClick={handleLogout}
                                style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 12px', borderRadius: '8px', color: '#ef4444', background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: 500, textAlign: 'left' }}
                                onMouseOver={(e) => e.currentTarget.style.background = '#fef2f2'} 
                                onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                            >
                                <LogOut size={16} /> Keluar
                            </button>
                        </div>
                    )}
                </div>

            </div>
        </header>
    );
}