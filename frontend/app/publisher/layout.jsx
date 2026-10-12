import PublisherSidebar from "../../components/PublisherSidebar";
import Header from "../../components/Header";
import { SettingsProvider } from "../../components/SettingsContext";

export default function PublisherLayout({ children }) {
    return (
        <SettingsProvider>
            <div className="creator-layout"> 
                <PublisherSidebar />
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
