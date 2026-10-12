import VerifikatorSidebar from "../../components/VerifikatorSidebar";
import Header from "../../components/Header";
import { SettingsProvider } from "../../components/SettingsContext";

export default function VerifikatorLayout({ children }) {
    return (
        <SettingsProvider>
            <div className="creator-layout"> 
                <VerifikatorSidebar />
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
