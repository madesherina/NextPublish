import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import { SettingsProvider } from "../../components/SettingsContext";

// Layout Creator dibungkus SettingsProvider agar nama situs, warna,
// tema & bahasa dari Pengaturan Sistem juga berlaku untuk Creator.
export default function CreatorLayout({
    children,
}) {
    return (
        <SettingsProvider>
            <div className="creator-layout">

                <Sidebar />

                <main className="creator-main">

                    <Header />

                    <div className="creator-content">
                        {children}
                    </div>

                </main>

            </div>
        </SettingsProvider>
    );
}