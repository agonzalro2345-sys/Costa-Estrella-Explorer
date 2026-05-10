import { motion } from "framer-motion";
import { MapPin, Users, Building2, Vote } from "lucide-react";
import sealImg from "@assets/Costa_Estrella_(2)_1778384886725.png";
import gobBanner from "@assets/1_1778384939563.png";
import congresoBanner from "@assets/Costa_Estrella_(4)_1778385007802.png";

interface InicioProp {
  onNavigate: (section: string) => void;
}

const stats = [
  { label: "Población total", value: "42.907.018", icon: Users, color: "text-blue-600 dark:text-blue-400" },
  { label: "Provincias", value: "21", icon: MapPin, color: "text-emerald-600 dark:text-emerald-400" },
  { label: "Senadores", value: "100", icon: Building2, color: "text-purple-600 dark:text-purple-400" },
  { label: "Representantes", value: "255", icon: Vote, color: "text-rose-600 dark:text-rose-400" },
];

const sections = [
  {
    id: "territorio",
    title: "Territorio",
    description: "Provincias, Distrito Capital y circunscripciones especiales con datos de población y representación.",
    icon: MapPin,
    accent: "border-l-emerald-500",
  },
  {
    id: "hemiciclo",
    title: "Congreso — Hemiciclo",
    description: "Distribución de escaños en el Senado y la Cámara de Representantes, período 2022-2026.",
    icon: Building2,
    accent: "border-l-blue-500",
  },
  {
    id: "escanos",
    title: "Escaños por circunscripción",
    description: "Desglose partido a partido de cada circunscripción electoral, Senado y Cámara.",
    icon: Vote,
    accent: "border-l-violet-500",
  },
  {
    id: "ejecutivo",
    title: "Poder Ejecutivo",
    description: "Organigrama de la Presidencia, Vicepresidencia, Gabinete de Ministros y Secretarías de Estado.",
    icon: Users,
    accent: "border-l-rose-500",
  },
];

export default function Inicio({ onNavigate }: InicioProp) {
  return (
    <div className="min-h-screen bg-background">
      <div className="relative bg-primary overflow-hidden">
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: "radial-gradient(circle at 20% 50%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px)", backgroundSize: "40px 40px" }}
        />
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 py-16 flex flex-col items-center text-center">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <img src={sealImg} alt="Escudo de Costa Estrella" className="h-28 w-auto mx-auto mb-6 drop-shadow-2xl" />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
          >
            <p className="text-xs font-semibold tracking-widest text-blue-200 uppercase mb-2">República de Costa Estrella</p>
            <h1 className="text-3xl sm:text-4xl font-bold text-white leading-tight mb-3">
              Estructura Institucional
            </h1>
            <p className="text-blue-200 text-base max-w-xl mx-auto">
              Portal oficial de información sobre la organización territorial, legislativa y ejecutiva del Estado costestrellano.
            </p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 -mt-8 mb-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="grid grid-cols-2 sm:grid-cols-4 gap-3"
        >
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.3 + i * 0.08 }}
              className="bg-card border border-border rounded-xl p-4 shadow-sm"
            >
              <s.icon className={`h-5 w-5 mb-2 ${s.color}`} />
              <p className="text-2xl font-bold text-foreground">{s.value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 pb-16">
        <div className="mb-6">
          <img src={gobBanner} alt="Gobierno de la República de Costa Estrella" className="h-10 w-auto" />
        </div>
        <h2 className="text-lg font-semibold text-foreground mb-4">Secciones del portal</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {sections.map((sec, i) => (
            <motion.button
              key={sec.id}
              onClick={() => onNavigate(sec.id)}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.5 + i * 0.08 }}
              whileHover={{ x: 4 }}
              data-testid={`nav-card-${sec.id}`}
              className={`text-left bg-card border border-border rounded-xl p-5 border-l-4 ${sec.accent} shadow-sm hover:shadow-md transition-all cursor-pointer group`}
            >
              <div className="flex items-center gap-2 mb-2">
                <sec.icon className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                <span className="font-semibold text-foreground text-sm">{sec.title}</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">{sec.description}</p>
            </motion.button>
          ))}
        </div>

        <div className="mt-10 flex items-center gap-4">
          <img src={congresoBanner} alt="Congreso de Costa Estrella" className="h-14 w-auto opacity-80" />
          <p className="text-xs text-muted-foreground max-w-md">
            Datos correspondientes al período legislativo 2022-2026. La información es de carácter ilustrativo y refleja la composición institucional vigente.
          </p>
        </div>
      </div>
    </div>
  );
}
