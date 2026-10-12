"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
    LayoutDashboard,
    FileText,
    RotateCcw,
    Settings,
    ChevronRight,
} from "lucide-react";

export default function Sidebar() {
    const pathname = usePathname();
    const [user, setUser] = useState(null);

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
        return () => window.removeEventListener("storage", loadUser);
    }, []);

    const getInitial = (name) => {
        return name ? name.charAt(0).toUpperCase() : "U";
    };

    const menuItems = [
        {
            name: "Ikhtisar",
            href: "/creator",
            icon: LayoutDashboard,
        },
        {
            name: "Konten Saya",
            href: "/creator/contents",
            icon: FileText,
        },
        {
            name: "Revisi",
            href: "/creator/revisions",
            icon: RotateCcw,
        },
    ];

    return (
        <aside className="sidebar">

            {/* BRAND */}

            <div className="sidebar-brand">

                <div className="brand-mark">
                    N
                </div>

                <div className="brand-text">
                    <h1>NexPublish</h1>
                    <span>RUANG KERJA KONTEN</span>
                </div>

            </div>


            {/* WORKSPACE LABEL */}

            <div className="workspace-label">
                <span>RUANG KERJA</span>
            </div>


            {/* MENU */}

            <nav className="sidebar-menu">

                {menuItems.map((item) => {

                    const Icon = item.icon;

                    const isActive =
                        pathname === item.href ||
                        (
                            item.href !== "/creator" &&
                            pathname.startsWith(item.href)
                        );

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`sidebar-link ${isActive ? "active" : ""
                                }`}
                        >

                            <div className="sidebar-link-left">

                                <Icon
                                    size={18}
                                    strokeWidth={1.8}
                                />

                                <span>
                                    {item.name}
                                </span>

                            </div>

                            {isActive && (
                                <ChevronRight
                                    size={16}
                                    strokeWidth={1.8}
                                />
                            )}

                        </Link>
                    );
                })}

            </nav>


            {/* FOOTER */}

            <div className="sidebar-footer">

                <div className="sidebar-divider"></div>

                <Link
                    href="/creator/settings"
                    style={{ textDecoration: 'none' }}
                >
                    <div className="creator-profile" style={{ cursor: 'pointer', transition: 'background 0.2s ease' }} onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)'} onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)'}>

                        <div className="creator-avatar" style={{ background: user?.avatar ? `url(http://127.0.0.1:8000/storage/${user.avatar}) center/cover` : 'var(--primary)' }}>
                            {!user?.avatar && getInitial(user?.name || "User")}
                        </div>

                        <div className="creator-details" style={{ flex: 1 }}>
                            <strong>
                                {user?.name || "Memuat..."}
                            </strong>
                            <span style={{ textTransform: 'capitalize' }}>
                                {user?.role || "Member"}
                            </span>
                        </div>

                        <Settings
                            size={16}
                            color="var(--sidebar-muted)"
                            style={{ marginLeft: 'auto' }}
                        />

                    </div>
                </Link>

            </div>

        </aside>
    );
}