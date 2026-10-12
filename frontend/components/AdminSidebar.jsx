"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSettings } from "@/components/SettingsContext";

import {
    LayoutDashboard,
    Users,
    Settings,
    ChevronRight,
    User as UserIcon,
} from "lucide-react";

export default function AdminSidebar() {
    const pathname = usePathname();
    const [user, setUser] = useState(null);
    const { settings, t } = useSettings();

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
            name: "Dashboard",
            href: "/administrator",
            icon: LayoutDashboard,
        },
        {
            name: "Kelola Pengguna",
            href: "/administrator/users",
            icon: Users,
        },
        {
            name: "Pertinjauan Akun",
            href: "/administrator/appeals",
            icon: UserIcon, // Or a shield icon, UserIcon is available
        },
        {
            name: "Pengaturan Sistem",
            href: "/administrator/settings",
            icon: Settings,
        },
    ];

    return (
        <aside className="sidebar">

            {/* BRAND */}

            <div className="sidebar-brand">

                <div className="brand-mark" style={{ background: 'linear-gradient(135deg, var(--primary-light), var(--primary))', color: 'white' }}>
                    {settings?.site_name ? settings.site_name.charAt(0).toUpperCase() : 'N'}
                </div>

                <div className="brand-text">
                    <h1>{settings?.site_name || "NexPublish"}</h1>
                    <span>{t("CONTENT WORKSPACE")}</span>
                </div>

            </div>


            {/* WORKSPACE LABEL */}

            <div className="workspace-label">
                <span>{t("WORKSPACE")}</span>
            </div>


            {/* MENU */}

            <nav className="sidebar-menu">

                {menuItems.map((item) => {

                    const Icon = item.icon;

                    const isActive =
                        pathname === item.href ||
                        (
                            item.href !== "/administrator" &&
                            pathname.startsWith(item.href)
                        );

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`sidebar-link ${isActive ? "active" : ""}`}
                        >

                            <div className="sidebar-link-left">

                                <Icon
                                    size={18}
                                    strokeWidth={1.8}
                                />

                                <span>
                                    {t(item.name)}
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
                    href="/administrator/profile"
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
                                {user?.roles?.[0] || "Member"}
                            </span>
                        </div>

                        <UserIcon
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