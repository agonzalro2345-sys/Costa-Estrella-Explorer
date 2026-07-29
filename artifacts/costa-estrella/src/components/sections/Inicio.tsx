import { motion } from "framer-motion";
// Añadimos UserCheck y Briefcase a los iconos
import {
  MapPin,
  Users,
  Building2,
  Vote,
  UserCheck,
  ChevronRight,
  Briefcase,
  LayoutDashboard,
} from "lucide-react";

// Verifica que estas rutas existan en tu carpeta de assets
import sealImg from "@assets/Costa_Estrella_(2)_1778384886725.png";
import gobBanner from "@assets/1_1778384939563.png";
import congresoBanner from "@assets/Costa_Estrella_(4)_1778385007802.png";

interface InicioProp {
  onNavigate: (section: string) => void;
}

const stats = [
  {
    label: "Población total",
    value: "44.623.091",
    icon: Users,
    color: "text-blue-600 dark:text-blue-400",
    bg: "bg-blue-500/10",
  },
  {
    label: "Provincias",
    value: "21",
    icon: MapPin,
    color: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-500/10",
  },
  {
    label: "Capital Nacional",
    value: "Reunión",
    icon: Building2,
    color: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-500/10",
  },
  {
    label: "Congreso",
    value: "355",
    icon: Vote,
    color: "text-purple-600 dark:text-purple-400",
    bg: "bg-purple-500/10",
  },
  {
    label: "Presidente",
    value: "Tomás León Rosenbauer",
    icon: UserCheck,
    color: "text-rose-600 dark:text-rose-400",
    bg: "bg-rose-500/10",
  },
];

const sections = [
  {
    id: "territorio",
    title: "Territorio",
    description:
      "División administrativa, poblaciones y capitales de las provincias y el DC.",
    icon: MapPin,
    accent: "border-l-blue-500",
    hover: "hover:bg-blue-500/5",
  },
  {
    id: "ejecutivo",
    title: "Gobierno",
    description:
      "Gabinete presidencial, ministerios y estructura de la administración nacional.",
    icon: Briefcase,
    accent: "border-l-amber-500",
    hover: "hover:bg-amber-500/5",
  },
  {
    id: "congreso",
    title: "Congreso",
    description:
      "Distribución legislativa por circunscripción y bloques políticos.",
    icon: LayoutDashboard,
    accent: "border-l-purple-500",
    hover: "hover:bg-purple-500/5",
  },
  {
    id: "elecciones",
    title: "Elecciones",
    description:
      "Resultados históricos legislativos y presidenciales, por año y circunscripción.",
    icon: Vote,
    accent: "border-l-rose-500",
    hover: "hover:bg-rose-500/5",
  },
];

export default function Inicio({ onNavigate }: InicioProp) {
  return (
    <div className="relative min-h-screen pb-12 bg-background">
      {/* Banner Superior con corrección de contraste para modo oscuro */}
      <div className="relative h-48 md:h-64 w-full overflow-hidden">
        <img
          src={gobBanner}
          className="w-full h-full object-cover opacity-80 dark:opacity-30 transition-opacity"
          alt="Banner"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
      </div>

      <div className="max-w-6xl mx-auto px-6 -mt-20 relative z-10">
        {/* Cabecera Principal */}
        <div className="flex flex-col md:flex-row items-center md:items-end gap-6 mb-12">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-card p-4 rounded-2xl shadow-xl border border-border"
          >
            <img
              src={sealImg}
              alt="Escudo"
              className="h-28 w-28 md:h-32 md:w-32 object-contain"
            />
          </motion.div>
          <div className="text-center md:text-left">
            <h1 className="text-3xl md:text-5xl font-black tracking-tighter text-foreground uppercase">
              República de <span className="text-primary">Costa Estrella</span>
            </h1>
            <p className="text-muted-foreground font-medium text-base md:text-lg">
              Portal oficial de información nacional
            </p>
          </div>
        </div>

        {/* ESTADÍSTICAS CORREGIDAS: Ahora con 5 columnas y altura uniforme */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-10">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-card border border-border p-4 rounded-2xl shadow-sm hover:border-primary/30 transition-all flex flex-col h-full min-h-[120px]"
            >
              <div className={`p-2 w-fit rounded-lg ${s.bg} ${s.color} mb-3`}>
                <s.icon size={18} />
              </div>
              <div className="flex flex-col justify-end flex-1">
                <p
                  className={`font-black text-foreground tabular-nums leading-tight ${
                    s.value.length > 15 ? "text-sm md:text-base" : "text-xl"
                  }`}
                >
                  {s.value}
                </p>
                <p className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground mt-1">
                  {s.label}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* NAVEGACIÓN: 4 columnas balanceadas */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {sections.map((sec, i) => (
            <motion.button
              key={sec.id}
              onClick={() => onNavigate(sec.id)}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.05 }}
              className={`group text-left bg-card border border-border rounded-2xl p-5 border-l-4 ${sec.accent} ${sec.hover} shadow-sm transition-all flex flex-col justify-between min-h-[160px]`}
            >
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div className="p-2 bg-muted rounded-lg text-muted-foreground group-hover:text-primary transition-colors">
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
