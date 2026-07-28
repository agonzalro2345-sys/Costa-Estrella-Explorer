import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Moon, Sun, Menu, X } from "lucide-react";
import { ThemeProvider, useTheme } from "@/components/theme-provider";
import Inicio from "@/components/sections/Inicio";
import Territorio from "@/components/sections/Territorio";
import Congreso from "@/components/sections/Congreso";
import PoderEjecutivo from "@/components/sections/PoderEjecutivo";
import Elecciones from "@/components/sections/Elecciones";
import headerBanner from "@assets/1_1778384939563.png";

type Section = "inicio" | "territorio" | "congreso" | "ejecutivo" | "elecciones";

const NAV_ITEMS: { id: Section; label: string }[] = [
  { id: "inicio", label: "Inicio" },
  { id: "territorio", label: "Territorio" },
  { id: "congreso", label: "Congreso" },
  { id: "ejecutivo", label: "Gobierno" },
  { id: "elecciones", label: "Elecciones" },
];

function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const isDark = theme === "dark";
  return (
    <button
      onClick={() => setTheme(isDark ? "light" : "dark")}
      data-testid="theme-toggle"
      className="p-2 rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
      aria-label="Alternar modo oscuro"
    >
      {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}

function AppContent() {
  const [active, setActive] = useState<Section>("inicio");
  const [mobileOpen, setMobileOpen] = useState(false);

  const SECTION_MAP: Record<Section, React.ReactNode> = {
    inicio: <Inicio onNavigate={(s) => setActive(s as Section)} />,
    territorio: <Territorio />,
    congreso: <Congreso />,
    ejecutivo: <PoderEjecutivo />,
    elecciones: <Elecciones />,
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b border-border shadow-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center gap-4">
          <button
            onClick={() => setActive("inicio")}
            data-testid="nav-logo"
            className="flex-shrink-0"
          >
            <img
              src={headerBanner}
              alt="Gobierno de la República de Costa Estrella"
              className="h-7 w-auto"
            />
          </button>

          <nav className="hidden sm:flex items-center gap-1 flex-1">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                onClick={() => setActive(item.id)}
                data-testid={`nav-${item.id}`}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${active === item.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground hover:bg-muted/50"}`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            <button
              className="sm:hidden p-2 rounded-lg border border-border text-muted-foreground hover:bg-muted/50"
              onClick={() => setMobileOpen((o) => !o)}
              data-testid="mobile-menu-toggle"
            >
              {mobileOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="sm:hidden border-t border-border bg-background overflow-hidden"
            >
              <div className="px-4 py-2 flex flex-col gap-1">
                {NAV_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActive(item.id);
                      setMobileOpen(false);
                    }}
                    data-testid={`mobile-nav-${item.id}`}
                    className={`text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${active === item.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground hover:bg-muted/50"}`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <AnimatePresence mode="wait">
        <motion.main
          key={active}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          {SECTION_MAP[active]}
        </motion.main>
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider defaultTheme="light" storageKey="ce-theme">
      <AppContent />
    </ThemeProvider>
  );
}
