import { motion } from "framer-motion";
import {
  MapPin,
  Users,
  Building2,
  Vote,
  UserCheck,
  ChevronRight,
  Briefcase,
  LayoutDashboard,
  Sparkles,
} from "lucide-react";

// Nota: sealImg y gobBanner ya no se usan en esta versión del Inicio.
// El escudo grande flotando sobre una foto de banner era justo lo que
// generaba el efecto "perfil de Facebook". El escudo de tu nav superior
// ya cumple esa función de marca, así que aquí no se repite.
import congresoBanner from "@assets/Costa_Estrella_(4)_1778385007802.png";

interface InicioProp {
  onNavigate: (section: string) => void;
}

const stats = [
  { label: "Población total", value: "44.623.091", icon: Users },
  { label: "Provincias", value: "21", icon: MapPin },
  { label: "Capital Nacional", value: "Reunión", icon: Building2 },
  { label: "Congreso", value: "355", icon: Vote },
  { label: "Presidente", value: "Tomás León Rosenbauer", icon: UserCheck },
];

const sections = [
  {
    id: "territorio",
    title: "Territorio",
    description:
      "División administrativa, poblaciones y capitales de las provincias y el DC.",
    icon: MapPin,
  },
  {
    id: "ejecutivo",
    title: "Gobierno",
    description:
      "Gabinete presidencial, ministerios y estructura de la administración nacional.",
    icon: Briefcase,
  },
  {
    id: "congreso",
    title: "Congreso",
    description:
      "Distribución legislativa por circunscripción y bloques políticos.",
    icon: LayoutDashboard,
  },
  {
    id: "elecciones",
    title: "Elecciones",
    description:
      "Resultados históricos legislativos y presidenciales, por año y circunscripción.",
    icon: Vote,
  },
];

// Puntitos/chispas decorativas tomadas del motivo de la bandera (las
// estrellitas alrededor del compás). Son puramente decorativas y muy
// sutiles — no deben distraer del contenido.
const sparkPositions = [
  { top: "14%", left: "16%", size: 10, rotate: 8 },
  { top: "22%", left: "38%", size: 8, rotate: -12 },
  { top: "12%", left: "62%", size: 9, rotate: 20 },
  { top: "60%", left: "8%", size: 7, rotate: -6 },
  { top: "70%", left: "50%", size: 8, rotate: 14 },
  { top: "30%", left: "85%", size: 9, rotate: -18 },
];

function Spark({
  top,
  left,
  size,
  rotate,
}: {
  top: string;
  left: string;
  size: number;
  rotate: number;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      style={{
        position: "absolute",
        top,
        left,
        width: size,
        height: size,
        transform: `rotate(${rotate}deg)`,
      }}
      className="text-[#d7d1ee] dark:text-[#e5e0f5]/60"
      aria-hidden="true"
    >
      <path
        d="M12 1 L14.5 9.5 L23 12 L14.5 14.5 L12 23 L9.5 14.5 L1 12 L9.5 9.5 Z"
        fill="currentColor"
      />
    </svg>
  );
}

export default function Inicio({ onNavigate }: InicioProp) {
  return (
    <div className="min-h-screen pb-12 bg-background">
      <div className="max-w-6xl mx-auto px-6 pt-10">
        {/* HERO — un solo bloque, sin banner de foto ni escudo flotante */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-3xl border border-[#e0dcef] dark:border-[#453a8a] bg-[#f7f5fb] dark:bg-[#332b6b] mb-6"
        >
          {/* chispas decorativas de fondo */}
          <div className="absolute inset-0 pointer-events-none">
            {sparkPositions.map((s, i) => (
              <Spark key={i} {...s} />
            ))}
          </div>

          <div className="relative px-6 md:px-10 pt-10 pb-8">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="h-4 w-4 text-[#a83a34] dark:text-[#e0524a]" />
              <span className="text-xs font-semibold tracking-[0.15em] uppercase text-[#a83a34] dark:text-[#e0524a]">
                República de Costa Estrella
              </span>
            </div>
            <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-[#2a2456] dark:text-[#faf9f5] max-w-xl mb-2">
              Portal oficial de información nacional
            </h1>
            <p className="text-sm md:text-base text-[#615a8a] dark:text-[#c3bfe6] max-w-md">
              Territorio, gobierno, congreso y elecciones de la república.
            </p>
          </div>

          {/* Franja de estadísticas — el rojo de la bandera con protagonismo real */}
          <div className="relative grid grid-cols-2 md:grid-cols-5 bg-[#a83a34]">
            {stats.map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 + i * 0.05 }}
                className={`px-4 py-4 md:py-5 ${
                  i < stats.length - 1
                    ? "border-r border-[#c25850]/50"
                    : ""
                } ${i >= 4 ? "col-span-2 md:col-span-1" : ""}`}
              >
                <p
                  className={`font-semibold text-[#fdf3f2] tabular-nums leading-tight ${
                    s.value.length > 15 ? "text-sm md:text-base" : "text-lg md:text-xl"
                  }`}
                >
                  {s.value}
                </p>
                <p className="text-[10px] uppercase tracking-widest font-medium text-[#f0bcb7] mt-1">
                  {s.label}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* NAVEGACIÓN */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {sections.map((sec, i) => (
            <motion.button
              key={sec.id}
              onClick={() => onNavigate(sec.id)}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.05 }}
              className="group text-left bg-card border border-border border-t-2 border-t-[#a83a34] rounded-2xl p-5 hover:border-t-[#e0524a] shadow-sm transition-all flex flex-col justify-between min-h-[160px]"
            >
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div className="p-2 bg-muted rounded-lg text-[#8a8a2e] dark:text-[#c9c445]">
                    <sec.icon size={20} />
                  </div>
                  <ChevronRight
                    size={18}
                    className="text-muted-foreground opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all"
                  />
                </div>
                <h3 className="text-lg font-bold text-foreground mb-1 leading-tight">
                  {sec.title}
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3">
                  {sec.description}
                </p>
              </div>
            </motion.button>
          ))}
        </div>

        {/* Footer simple */}
        <div className="mt-16 pt-8 border-t border-border flex flex-col md:flex-row items-center justify-between gap-4 opacity-50">
          <img
            src={congresoBanner}
            alt="Congreso"
            className="h-8 w-auto dark:invert grayscale"
          />
          <p className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground text-center md:text-right">
            © 2026 República de Costa Estrella · Datos Oficiales
          </p>
        </div>
      </div>
    </div>
  );
}