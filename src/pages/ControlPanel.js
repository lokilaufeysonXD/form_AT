import styles from "@/styles/ControlPanel.module.css";
import { useState, useEffect } from "react";
import ControlPanelSidebar from "@/components/ControlPanel/ControlPanelPanel/ControlPanelSidebar";
import ControlPanelPagePanel from "@/components/ControlPanel/ControlPanelPagePanel";
import ControlPanelPageProduccion from "@/components/ControlPanel/ControlPanelPageProduccion";
import ControlPanelPageEtiquetas from "@/components/ControlPanel/ControlPanelPageEtiquetas";
import ControlPanelPagePlanos from "@/components/ControlPanel/ControlPanelPagePlanos";
import ControlPanelPageManuales from "@/components/ControlPanel/ControlPanelPageManuales";
import ControlPanelPageDocumentos from "@/components/ControlPanel/ControlPanelPageDocumentos";
import ControlPanelPageActaDeEntrga from "@/components/ControlPanel/ControlPanelPageActaDeEntrga";
import SkeletonLayout from "@/components/ControlPanel/ControlPanelSkeleton/SkeletonLayout";


export default function ControlPanel() {

    const [activeView, setActiveView] = useState("panel");
    const [isLoading, setIsLoading] = useState(true);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    // Efecto para leer al montar el componente (corrige hidratación en SSR)
    useEffect(() => {
        const load = async () => {
            const savedView = localStorage.getItem("controlPanelActiveView");
            if (savedView) {
                setActiveView(savedView);
            }

            // Delay artificial
            await new Promise(resolve => setTimeout(resolve, 3000)); //acordarse de reducir el tiempo de carga esta en 3 seg 
            // Simulamos un pequeño retraso o simplemente marcamos como cargado
            setIsLoading(false);
        };

        load();
    }, []);

    useEffect(() => {
        localStorage.setItem("controlPanelActiveView", activeView);
    }, [activeView]);

    return (
        <div className={styles.layout}>
            {/* Barra superior nativa para móviles y tablets */}
            <header className={styles.mobileTopBar}>
                <button
                    type="button"
                    className={styles.mobileMenuBtn}
                    onClick={() => setIsMobileMenuOpen(true)}
                    aria-label="Abrir menú de navegación"
                >
                    <span className="material-symbols-outlined">menu</span>
                </button>
                <div className={styles.mobileTopBarBrand}>
                    <span className={`material-symbols-outlined ${styles.mobileTopBarIcon}`}>package_2</span>
                    <span className={styles.mobileTopBarTitle}>Control Panel</span>
                </div>
            </header>

            <ControlPanelSidebar
                onNavigate={setActiveView}
                activeView={activeView}
                isLoading={isLoading}
                isMobileOpen={isMobileMenuOpen}
                onCloseMobile={() => setIsMobileMenuOpen(false)}
            />
            <main className={styles.main}>
                {isLoading ? (
                    <SkeletonLayout />
                ) : (
                    <>
                        {activeView === "panel" && <ControlPanelPagePanel onChangeView={setActiveView} />}
                        {activeView === "actas de entrega" && <ControlPanelPageActaDeEntrga />}
                        {activeView === "produccion" && <ControlPanelPageProduccion />}
                        {activeView === "etiquetas" && <ControlPanelPageEtiquetas />}
                        {activeView === "planos" && <ControlPanelPagePlanos />}
                        {activeView === "manuales" && <ControlPanelPageManuales />}
                        {activeView === "documentos" && <ControlPanelPageDocumentos />}
                    </>
                )}
            </main>
        </div>
    );
}