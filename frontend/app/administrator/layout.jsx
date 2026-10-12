"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import AdminSidebar from "@/components/AdminSidebar";
import AdminHeader from "@/components/AdminHeader";
import { SettingsProvider } from "@/components/SettingsContext";
import "@/app/creator/dashboard.css";

export default function AdministratorLayout({ children }) {
    const router = useRouter();

    useEffect(() => {
        const token = localStorage.getItem("token");
        const userStr = localStorage.getItem("user");
        
        if (!token || !userStr) {
            router.push("/login");
            return;
        }

        try {
            const user = JSON.parse(userStr);
            // Check if user is actually Administrator
            if (user.roles && user.roles[0] !== "Administrator") {
                // Not authorized, redirect them to their correct role dashboard or login
                if(user.roles[0] === 'Creator') router.push("/creator");
                else router.push("/login");
            }
        } catch(e) {
            router.push("/login");
        }
    }, [router]);

    return (
        <SettingsProvider>
            <div className="creator-layout">
                <AdminSidebar />
                <main className="creator-main">
                    <AdminHeader />
                    <div className="creator-content">
                        {children}
                    </div>
                </main>
            </div>
        </SettingsProvider>
    );
}
