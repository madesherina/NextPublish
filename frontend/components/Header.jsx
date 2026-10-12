"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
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

export default function Header() {
    const router = useRouter();
    const [user, setUser] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    
    // Dropdown states
    const [isNotifOpen, setIsNotifOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    
    // Notifications
    const [notifications, setNotifications] = useState([]);
    
    const headerRef = useRef(null);
    const pathname = usePathname();
    const basePath = pathname.startsWith('/administrator') ? '/administrator' : (pathname.startsWith('/verifikator') ? '/verifikator' : (pathname.startsWith('/publisher') ? '/publisher' : '/creator'));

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
        return () => {
            window.removeEventListener("storage", loadUser);
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    // Effect to load notifications
    useEffect(() => {
        const fetchNotifications = async () => {
            const token = localStorage.getItem("token");
            if (!token || !user) return;

            const role = user.roles?.[0];

            if (role === 'Creator') {
                try {
                    const res = await fetch('http://127.0.0.1:8000/api/v1/contents', {
                        headers: {
                            Accept: 'application/json',
                            Authorization: `Bearer ${token}`
                        }
                    });
                    const data = await res.json();
                    if (res.ok && data.data) {
                        const readApprovedStr = localStorage.getItem('read_approved_contents') || '[]';
                        let readApprovedIds = [];
                        try { readApprovedIds = JSON.parse(readApprovedStr); } catch(e){}

                        const notifs = data.data.filter(c => {
                            if (!['revision', 'rejected', 'approved'].includes(c.status)) return false;
                            if (c.status === 'approved' && readApprovedIds.includes(c.id)) return false;
                            return true;
                        }).map(c => ({
                            id: c.id,
                            title: `Konten "${c.title}"`,
                            message: c.status === 'revision' ? 'Menunggu revisi dari Anda.' : c.status === 'rejected' ? 'Ditolak oleh verifikator.' : 'Telah disetujui.',
                            status: c.status,
                            date: c.updated_at
                        })).sort((a, b) => new Date(b.date) - new Date(a.date));
                        setNotifications(notifs);
                    }
                } catch (e) {
                    console.error('Failed to fetch notifications', e);
                }
            } else if (role === 'Verifikator') {
                try {
                    const res = await fetch('http://127.0.0.1:8000/api/v1/verifikator/dashboard/queue', {
                        headers: {
                            Accept: 'application/json',
                            Authorization: `Bearer ${token}`
                        }
                    });
                    const data = await res.json();
                    if (res.ok && data.data) {
                        const readQueueStr = localStorage.getItem('read_verifikator_queue') || '[]';
                        let readQueueIds = [];
                        try { readQueueIds = JSON.parse(readQueueStr); } catch(e){}

                        const notifs = data.data.filter(c => !readQueueIds.includes(c.id)).map(c => ({
                            id: c.id,
                            title: `Konten Baru: "${c.title}"`,
                            message: 'Menunggu untuk diverifikasi.',
                            status: 'review',
                            date: c.created_at
                        }));
                        setNotifications(notifs);
                    }
                } catch (e) {
                    console.error('Failed to fetch notifications', e);
                }
            } else if (role === 'Publisher') {
                try {
                    const res = await fetch('http://127.0.0.1:8000/api/v1/publisher/contents/queue', {
                        headers: {
                            Accept: 'application/json',
                            Authorization: `Bearer ${token}`
                        }
                    });
                    const data = await res.json();
                    if (res.ok && data.data) {
                        const readQueueStr = localStorage.getItem('read_publisher_queue') || '[]';
                        let readQueueIds = [];
                        try { readQueueIds = JSON.parse(readQueueStr); } catch(e){}

                        const notifs = data.data.filter(c => !readQueueIds.includes(c.id)).map(c => ({
                            id: c.id,
                            title: `Konten Disetujui: "${c.title}"`,
                            message: 'Menunggu untuk dipublikasikan atau dijadwalkan.',
                            status: 'approved',
                            date: c.updated_at || c.created_at
                        }));
                        setNotifications(notifs);
                    }
                } catch (e) {
                    console.error('Failed to fetch notifications', e);
                }
            }
        };

        if (user) {
            fetchNotifications();
        }
    }, [user, pathname]);

    const handleMarkAsRead = () => {
        const role = user?.roles?.[0];
        if (role === 'Creator') {
            const approvedIds = notifications.filter(n => n.status === 'approved').map(n => n.id);
            if (approvedIds.length > 0) {
                const readApprovedStr = localStorage.getItem('read_approved_contents') || '[]';
                let readApprovedIds = [];
                try { readApprovedIds = JSON.parse(readApprovedStr); } catch(e){}
                
                const newReadIds = [...new Set([...readApprovedIds, ...approvedIds])];
                localStorage.setItem('read_approved_contents', JSON.stringify(newReadIds));
                
                setNotifications(notifications.filter(n => n.status !== 'approved'));
            }
        } else if (role === 'Verifikator') {
            const queueIds = notifications.map(n => n.id);
            if (queueIds.length > 0) {
                const readQueueStr = localStorage.getItem('read_verifikator_queue') || '[]';
                let readQueueIds = [];
                try { readQueueIds = JSON.parse(readQueueStr); } catch(e){}
                
                const newReadIds = [...new Set([...readQueueIds, ...queueIds])];
                localStorage.setItem('read_verifikator_queue', JSON.stringify(newReadIds));
                
                setNotifications([]);
            }
        } else if (role === 'Publisher') {
            const queueIds = notifications.map(n => n.id);
            if (queueIds.length > 0) {
                const readQueueStr = localStorage.getItem('read_publisher_queue') || '[]';
                let readQueueIds = [];
                try { readQueueIds = JSON.parse(readQueueStr); } catch(e){}
                
                const newReadIds = [...new Set([...readQueueIds, ...queueIds])];
                localStorage.setItem('read_publisher_queue', JSON.stringify(newReadIds));
                
                setNotifications([]);
            }
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        router.push("/login");
    };

    const handleSearch = (e) => {
        if (e.key === "Enter" && searchQuery.trim() !== "") {
            router.push(`/creator/contents?q=${encodeURIComponent(searchQuery)}`);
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
                        placeholder="Cari konten (Tekan Enter)..." 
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
                            <span className="notification-badge" style={{ 
                                position: 'absolute', 
                                top: '-2px', 
                                right: '-4px', 
                                background: '#ef4444', 
                                color: 'white',
                                fontSize: '10px',
                                fontWeight: 'bold',
                                padding: '2px 6px',
                                borderRadius: '10px',
                                border: '2px solid var(--background)',
                                minWidth: '18px',
                                textAlign: 'center'
                            }}>
                                {notifications.length > 99 ? '99+' : notifications.length}
                            </span>
                        )}
                    </button>

                    {/* NOTIFICATION DROPDOWN */}
                    {isNotifOpen && (
                        <div style={{ position: 'absolute', top: '48px', right: '-80px', width: '320px', background: 'var(--background)', border: '1px solid var(--border)', borderRadius: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
                            <div style={{ padding: '16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <strong style={{ fontSize: '14px', color: 'var(--text-primary)' }}>Notifikasi</strong>
                                {notifications.length > 0 && (
                                    <button onClick={handleMarkAsRead} style={{ border: 'none', background: 'transparent', fontSize: '12px', color: 'var(--primary)', cursor: 'pointer', fontWeight: 600 }}>Tandai sudah dibaca</button>
                                )}
                            </div>
                            <div style={{ maxHeight: '350px', overflowY: 'auto' }}>
                                {notifications.length > 0 ? (
                                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                                        {notifications.map(notif => {
                                            const notifPath = user?.roles?.[0] === 'Verifikator' ? `${basePath}/review/${notif.id}` : (user?.roles?.[0] === 'Publisher' ? `${basePath}/queue/${notif.id}` : `${basePath}/contents/${notif.id}`);
                                            return (
                                                <Link 
                                                    key={notif.id} 
                                                    href={notifPath} 
                                                    onClick={() => setIsNotifOpen(false)}
                                                    style={{ padding: '16px', borderBottom: '1px solid var(--border)', textDecoration: 'none', display: 'flex', gap: '12px', alignItems: 'flex-start' }}
                                                    onMouseOver={(e) => e.currentTarget.style.background = 'var(--surface-hover)'}
                                                    onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                                                >
                                                    <div style={{ padding: '8px', borderRadius: '50%', background: notif.status === 'approved' ? 'rgba(16, 185, 129, 0.1)' : notif.status === 'rejected' ? 'rgba(239, 68, 68, 0.1)' : notif.status === 'revision' ? 'rgba(245, 158, 11, 0.1)' : 'rgba(59, 130, 246, 0.1)' }}>
                                                        <Bell size={16} color={notif.status === 'approved' ? '#10b981' : notif.status === 'rejected' ? '#ef4444' : notif.status === 'revision' ? '#f59e0b' : '#3b82f6'} />
                                                    </div>
                                                    <div>
                                                        <p style={{ margin: '0 0 4px 0', fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>{notif.title}</p>
                                                        <p style={{ margin: '0 0 4px 0', fontSize: '12px', color: 'var(--text-secondary)' }}>{notif.message}</p>
                                                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{new Date(notif.date).toLocaleDateString()}</span>
                                                    </div>
                                                </Link>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
                                        <CheckCircle size={32} style={{ opacity: 0.2, margin: '0 auto 12px auto' }} />
                                        <p style={{ fontSize: '13px', margin: 0 }}>Belum ada notifikasi baru.</p>
                                    </div>
                                )}
                            </div>
                            <div style={{ padding: '12px', borderTop: '1px solid var(--border)', textAlign: 'center' }}>
                                <Link href={`${basePath}/settings`} style={{ fontSize: '12px', color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 500 }}>Pengaturan Notifikasi</Link>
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
                            <Link href={`${basePath}/profile`} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 12px', borderRadius: '8px', color: 'var(--text-primary)', textDecoration: 'none', fontSize: '13px', fontWeight: 500 }} onMouseOver={(e) => e.currentTarget.style.background = 'var(--surface-hover)'} onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}>
                                <User size={16} color="var(--text-secondary)" /> Profil Saya
                            </Link>
                            <Link href={`${basePath}/settings`} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 12px', borderRadius: '8px', color: 'var(--text-primary)', textDecoration: 'none', fontSize: '13px', fontWeight: 500 }} onMouseOver={(e) => e.currentTarget.style.background = 'var(--surface-hover)'} onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}>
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