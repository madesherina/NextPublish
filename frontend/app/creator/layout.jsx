import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";

export default function CreatorLayout({
    children,
}) {
    return (
        <div className="creator-layout">

            <Sidebar />

            <main className="creator-main">

                <Header />

                <div className="creator-content">
                    {children}
                </div>

            </main>

        </div>
    );
}