export type TerritoryType = "prov" | "dc" | "circ" | "special";

export interface Territory {
  name: string;
  cap: string;
  pop: number | null;
  sen: number;
  rep: number;
  type: TerritoryType;
}

export const TERRITORY_DATA: Territory[] = [
  { name: "Aucahue", cap: "Millaco", pop: 294281, sen: 3, rep: 3, type: "prov" },
  { name: "Asturias", cap: "Cabrera", pop: 1212173, sen: 3, rep: 8, type: "prov" },
  { name: "Barquitos", cap: "Arnás", pop: 875245, sen: 3, rep: 6, type: "prov" },
  { name: "Campofrío", cap: "Montserrat", pop: 3512802, sen: 3, rep: 20, type: "prov" },
  { name: "Córdoba", cap: "San Martín", pop: 1618904, sen: 3, rep: 10, type: "prov" },
  { name: "Dorado", cap: "Segovia", pop: 890403, sen: 3, rep: 6, type: "prov" },
  { name: "Epuquén", cap: "Talagapa", pop: 691424, sen: 3, rep: 5, type: "prov" },
  { name: "Fuenlabrada", cap: "Bielsa", pop: 2019834, sen: 3, rep: 12, type: "prov" },
  { name: "Gatos", cap: "Santiago de Vela", pop: 1655249, sen: 3, rep: 10, type: "prov" },
  { name: "Isla Azul", cap: "Porto", pop: 1684204, sen: 3, rep: 10, type: "prov" },
  { name: "Isla de David", cap: "Almagro", pop: 5524421, sen: 3, rep: 30, type: "prov" },
  { name: "Lombardía", cap: "Siena", pop: 1241228, sen: 3, rep: 8, type: "prov" },
  { name: "Malvinas e Islas del Atlántico Sur", cap: "Puerto Estrella", pop: 189813, sen: 3, rep: 3, type: "prov" },
  { name: "Monteverde", cap: "San Cristóbal", pop: 1123501, sen: 3, rep: 8, type: "prov" },
  { name: "Naranjal", cap: "Villanueva", pop: 797839, sen: 3, rep: 6, type: "prov" },
  { name: "Navarro", cap: "San Sebastián", pop: 2554450, sen: 3, rep: 15, type: "prov" },
  { name: "Potsdam", cap: "Alejandría", pop: 4585981, sen: 3, rep: 25, type: "prov" },
  { name: "Romana", cap: "Génova", pop: 2045302, sen: 3, rep: 12, type: "prov" },
  { name: "Rucanehuén", cap: "Pillán", pop: 278837, sen: 3, rep: 3, type: "prov" },
  { name: "Ventura", cap: "Bosconia", pop: 1254223, sen: 3, rep: 8, type: "prov" },
  { name: "Zarbravo", cap: "Arcaní", pop: 281270, sen: 3, rep: 3, type: "prov" },
  { name: "Reunión (Distrito Capital)", cap: "—", pop: 6523221, sen: 3, rep: 35, type: "dc" },
  { name: "Circunscripción nacional", cap: "—", pop: null, sen: 33, rep: 0, type: "circ" },
  { name: "Pueblos autóctonos", cap: "—", pop: 2052413, sen: 0, rep: 5, type: "special" },
  { name: "Circunscripción internacional", cap: "—", pop: 687308, sen: 0, rep: 3, type: "special" },
  { name: "Oposición", cap: "—", pop: null, sen: 1, rep: 1, type: "special" },
];

export const MAX_POP = 6523221;

export const TYPE_LABEL: Record<TerritoryType, string> = {
  prov: "Provincia",
  dc: "Distrito Capital",
  circ: "Circunscripción",
  special: "Especial",
};

export interface Party {
  order: number;
  bloque: "Gobierno" | "Independientes" | "Oposición";
  name: string;
  sigla: string;
  sen: number;
  cam: number;
  color: string;
}

export const PARTIES: Party[] = [
  { order: 1,  bloque: "Oposición",     name: "Partido Comunista de Costa Estrella", sigla: "PCCE", sen: 0,  cam: 1,  color: "#b22222" },
  { order: 2,  bloque: "Gobierno",      name: "Alianza de Pueblos Autóctonos",        sigla: "APA",  sen: 0,  cam: 5,  color: "#9b3333" },
  { order: 3,  bloque: "Gobierno",      name: "Partido de los Trabajadores",           sigla: "PT",   sen: 1,  cam: 5,  color: "#4a4a4a" },
  { order: 4,  bloque: "Gobierno",      name: "Progresistas",                          sigla: "PRO",  sen: 1,  cam: 5,  color: "#870f57" },
  { order: 5,  bloque: "Gobierno",      name: "Partido Verde",                         sigla: "PV",   sen: 13, cam: 30, color: "#2ecc71" },
  { order: 6,  bloque: "Gobierno",      name: "Dignidad y Equidad",                    sigla: "D&E",  sen: 0,  cam: 1,  color: "#89279b" },
  { order: 7,  bloque: "Gobierno",      name: "Partido Social Demócrata",              sigla: "PSD",  sen: 35, cam: 55, color: "#ff0059" },
  { order: 8,  bloque: "Gobierno",      name: "Partido de la Esperanza",               sigla: "PE",   sen: 6,  cam: 24, color: "#76d7c4" },
  { order: 9,  bloque: "Independientes",name: "Partido de la Renovación Democrática",  sigla: "PRD",  sen: 3,  cam: 15, color: "#b8860b" },
  { order: 10, bloque: "Independientes",name: "Partido Demócrata Cristiano",           sigla: "PDC",  sen: 7,  cam: 22, color: "#2d6b8b" },
  { order: 11, bloque: "Independientes",name: "Partido Liberal",                       sigla: "PL",   sen: 10, cam: 28, color: "#cc0014" },
  { order: 12, bloque: "Oposición",     name: "Partido Conservador",                   sigla: "PC",   sen: 18, cam: 30, color: "#193bc8" },
  { order: 13, bloque: "Oposición",     name: "Compromiso Ciudadano",                  sigla: "CC",   sen: 3,  cam: 16, color: "#0393f7" },
  { order: 14, bloque: "Oposición",     name: "Restauración Nacional",                 sigla: "RN",   sen: 2,  cam: 10, color: "#00205b" },
  { order: 15, bloque: "Oposición",     name: "Partido Nacional Libertario",           sigla: "PNL",  sen: 1,  cam: 6,  color: "#8a7a00" },
  { order: 16, bloque: "Oposición",     name: "Fuerza y Libertad",                     sigla: "F&L",  sen: 0,  cam: 2,  color: "#441973" },
];

export const PARTY_COLORS: Record<string, string> = {
  PCCE: "#b22222", APA: "#9b3333", PT: "#4a4a4a", PRO: "#870f57", PV: "#2ecc71",
  "D&E": "#89279b", PSD: "#ff0059", PE: "#76d7c4", PRD: "#b8860b", PDC: "#2d6b8b",
  PL: "#cc0014", PC: "#193bc8", CC: "#0393f7", RN: "#00205b", PNL: "#8a7a00", "F&L": "#441973",
};

export const BLOQUE_MAP: Record<string, "Gobierno" | "Independientes" | "Oposición"> = {
  PCCE: "Oposición", APA: "Gobierno", PT: "Gobierno", PRO: "Gobierno", PV: "Gobierno",
  "D&E": "Gobierno", PSD: "Gobierno", PE: "Gobierno", PRD: "Independientes", PDC: "Independientes",
  PL: "Independientes", PC: "Oposición", CC: "Oposición", RN: "Oposición", PNL: "Oposición", "F&L": "Oposición",
};

export const BLOQUE_COLORS = { Gobierno: "#ff0059", Independientes: "#2d6b8b", Oposición: "#193bc8" };

export interface CircunscripcionSeat {
  name: string;
  type: "Nacional" | "Distrito Capital" | "Provincia" | "Especial";
  seats: Record<string, number>;
}

export const SEN_DATA: CircunscripcionSeat[] = [
  { name: "Circunscripción nacional", type: "Nacional", seats: { PSD: 6, PC: 4, PV: 4, PL: 4, PE: 4, PDC: 3, CC: 2, PRD: 2, RN: 2, PNL: 1, PRO: 1 } },
  { name: "Aucahue", type: "Provincia", seats: { PSD: 2, PV: 1 } },
  { name: "Asturias", type: "Provincia", seats: { PSD: 2, PC: 1 } },
  { name: "Barquitos", type: "Provincia", seats: { PV: 2, PDC: 1 } },
  { name: "Campofrío", type: "Provincia", seats: { PC: 2, PDC: 1 } },
  { name: "Córdoba", type: "Provincia", seats: { PC: 2, PL: 1 } },
  { name: "Dorado", type: "Provincia", seats: { PSD: 2, PV: 1 } },
  { name: "Epuquén", type: "Provincia", seats: { PSD: 2, PDC: 1 } },
  { name: "Fuenlabrada", type: "Provincia", seats: { PSD: 2, PC: 1 } },
  { name: "Gatos", type: "Provincia", seats: { PSD: 2, PL: 1 } },
  { name: "Isla Azul", type: "Provincia", seats: { PSD: 2, PE: 1 } },
  { name: "Isla de David", type: "Provincia", seats: { PSD: 2, PE: 1 } },
  { name: "Lombardía", type: "Provincia", seats: { PSD: 2, CC: 1 } },
  { name: "Malvinas", type: "Provincia", seats: { PV: 2, PL: 1 } },
  { name: "Monteverde", type: "Provincia", seats: { PSD: 2, PC: 1 } },
  { name: "Naranjal", type: "Provincia", seats: { PC: 2, PL: 1 } },
  { name: "Navarro", type: "Provincia", seats: { PC: 2, PL: 1 } },
  { name: "Potsdam", type: "Provincia", seats: { PSD: 2, PL: 1 } },
  { name: "Reunión", type: "Distrito Capital", seats: { PSD: 2, PRD: 1 } },
  { name: "Romana", type: "Provincia", seats: { PV: 2, PSD: 1 } },
  { name: "Rucanehuén", type: "Provincia", seats: { PC: 2, PV: 1 } },
  { name: "Ventura", type: "Provincia", seats: { PSD: 2, PDC: 1 } },
  { name: "Zarbravo", type: "Provincia", seats: { PSD: 2, PT: 1 } },
  { name: "Circ. de Oposición", type: "Especial", seats: { PC: 1 } },
];

export const CAM_DATA: CircunscripcionSeat[] = [
  { name: "Aucahue", type: "Provincia", seats: { PSD: 2, PV: 1 } },
  { name: "Asturias", type: "Provincia", seats: { PSD: 2, PC: 1, PE: 1, PV: 1, PDC: 1, PL: 1, PRD: 1 } },
  { name: "Barquitos", type: "Provincia", seats: { PV: 1, PDC: 1, PC: 1, PSD: 1, RN: 1, PL: 1 } },
  { name: "Campofrío", type: "Provincia", seats: { PC: 4, PDC: 2, CC: 2, PV: 2, PSD: 2, PL: 2, RN: 2, PE: 2, PRD: 1, PNL: 1 } },
  { name: "Córdoba", type: "Provincia", seats: { PC: 2, PL: 2, CC: 1, PDC: 1, PE: 1, PNL: 1, PSD: 1, PV: 1 } },
  { name: "Dorado", type: "Provincia", seats: { PSD: 2, PV: 2, PC: 1, PDC: 1 } },
  { name: "Epuquén", type: "Provincia", seats: { PSD: 2, PDC: 1, PC: 1, PV: 1 } },
  { name: "Fuenlabrada", type: "Provincia", seats: { PSD: 3, PC: 2, PV: 1, PDC: 1, PE: 1, PL: 1, PRD: 1, RN: 1, PRO: 1 } },
  { name: "Gatos", type: "Provincia", seats: { PSD: 2, PL: 1, PV: 1, PDC: 1, PC: 1, PE: 1, CC: 1, PRD: 1, RN: 1 } },
  { name: "Isla Azul", type: "Provincia", seats: { PSD: 2, PE: 2, PV: 1, PC: 1, PL: 1, PDC: 1, CC: 1, PRD: 1 } },
  { name: "Isla de David", type: "Provincia", seats: { PSD: 5, PE: 5, PL: 3, PC: 2, PDC: 2, PV: 2, PRD: 2, PT: 2, CC: 1, PNL: 1, RN: 1, PRO: 1, "F&L": 1, "D&E": 1, PCCE: 1 } },
  { name: "Lombardía", type: "Provincia", seats: { PSD: 3, CC: 2, PC: 1, PE: 1, PL: 1 } },
  { name: "Malvinas", type: "Provincia", seats: { PV: 1, PL: 1, PSD: 1 } },
  { name: "Monteverde", type: "Provincia", seats: { PSD: 3, PC: 1, CC: 1, PV: 1, PL: 1, PDC: 1 } },
  { name: "Naranjal", type: "Provincia", seats: { PC: 1, PL: 1, PDC: 1, PSD: 1, PV: 1, CC: 1 } },
  { name: "Navarro", type: "Provincia", seats: { PC: 2, PL: 2, CC: 2, PE: 2, RN: 1, PSD: 1, PNL: 1, PDC: 1, "F&L": 1, PRD: 1, PV: 1 } },
  { name: "Potsdam", type: "Provincia", seats: { PSD: 7, PL: 4, PV: 3, PE: 2, PDC: 2, PC: 1, PRD: 1, PNL: 1, PRO: 1, CC: 1, RN: 1, PT: 1 } },
  { name: "Reunión", type: "Distrito Capital", seats: { PSD: 7, PRD: 5, PC: 4, PV: 4, PE: 4, PL: 3, PDC: 2, PRO: 2, CC: 1, PNL: 1, RN: 1, PT: 1 } },
  { name: "Romana", type: "Provincia", seats: { PV: 3, PSD: 2, PDC: 2, PC: 1, PL: 1, CC: 1, PE: 1, RN: 1 } },
  { name: "Rucanehuén", type: "Provincia", seats: { PC: 1, PV: 1, PSD: 1 } },
  { name: "Ventura", type: "Provincia", seats: { PSD: 2, PDC: 1, PC: 1, PL: 1, PE: 1, PV: 1, PRD: 1 } },
  { name: "Zarbravo", type: "Provincia", seats: { PSD: 2, PT: 1 } },
  { name: "Circ. Indígena", type: "Especial", seats: { APA: 5 } },
  { name: "Circ. Internacional", type: "Especial", seats: { PSD: 1, PC: 1, PL: 1 } },
  { name: "Circ. de Oposición", type: "Especial", seats: { CC: 1 } },
];

export const PARTY_ORDER = ["PCCE","APA","PT","PRO","PV","D&E","PSD","PE","PRD","PDC","PL","PC","CC","RN","PNL","F&L"];

export interface ExecPerson {
  level: number;
  role: string;
  name: string;
  party: string;
  id?: string;
  children?: ExecPerson[];
}

export const EXEC_DATA: ExecPerson[] = [
  { level: 0, role: "Presidente de la República", name: "Tomás León Rosenbauer", party: "PSD", id: "pres", children: [
    { level: 0, role: "Vicepresidente de la República", name: "Julieta Kravitz de la Hoz", party: "PSD", id: "vp" },
    { level: 1, role: "Jefatura del Gabinete de Ministros", name: "Adriana Lucía Silva", party: "PSD", id: "jgm", children: [
      { level: 2, role: "Sec. Legal y Técnica del Gobierno Federal", name: "Damián Moretti", party: "PSD" },
      { level: 2, role: "Sec. de Coordinación Interministerial", name: "Sabrina García", party: "PSD" },
      { level: 2, role: "Sec. de Relaciones Parlamentarias e Institucionales", name: "Natalia González", party: "PSD" },
      { level: 2, role: "Sec. para la Articulación Federal", name: "Tatiana Kovac", party: "PSD" },
      { level: 2, role: "Sec. de Planeación y Asuntos Estratégicos", name: "Emiliano Caferatta", party: "PSD" },
      { level: 2, role: "Sec. de la Función Pública", name: "Joaquín Martínez", party: "PSD" },
      { level: 2, role: "Sec. de Comunicaciones y Prensa", name: "Olivia Visconti", party: "PSD" },
    ]},
    { level: 1, role: "Ministerio del Interior", name: "Martín Rochester", party: "PSD", id: "mint", children: [
      { level: 2, role: "Viceministerio del Interior", name: "María Florencia Platz", party: "PSD" },
      { level: 2, role: "Viceministerio de Seguridad Pública", name: "Álvaro Montenegro", party: "PE" },
    ]},
    { level: 1, role: "Ministerio de Relaciones Exteriores", name: "Johanna Hoffman", party: "PV", id: "mrex", children: [
      { level: 2, role: "Viceministerio de Política Exterior y Cooperación Int.", name: "Marcela Lehmann", party: "PV" },
      { level: 2, role: "Viceministerio de Relaciones Económicas Internacionales", name: "Santiago Santoro", party: "PSD" },
      { level: 2, role: "Viceministerio de Asuntos Multilaterales y UL", name: "Javier Vásquez", party: "PV" },
    ]},
    { level: 1, role: "Ministerio de Economía", name: "Rodrigo Schmidt", party: "PSD", id: "meco", children: [
      { level: 2, role: "Viceministerio de Política Económica", name: "Romina Rivadavia", party: "PSD" },
      { level: 2, role: "Viceministerio de Hacienda y Finanzas", name: "Hernán Bellini", party: "PSD" },
    ]},
    { level: 1, role: "Ministerio de Defensa", name: "Amelia Prado", party: "PSD", id: "mdef", children: [
      { level: 2, role: "Viceministerio de Defensa Nacional", name: "Hugo Andrade", party: "PE" },
      { level: 2, role: "Viceministerio de Asuntos Militares y Estrategia", name: "María Emma Montero", party: "PSD" },
    ]},
    { level: 1, role: "Ministerio de Justicia y DDHH", name: "José Domingo Soleri", party: "PE", id: "mjus", children: [
      { level: 2, role: "Viceministerio de Justicia", name: "Patricia Ávila", party: "PSD" },
      { level: 2, role: "Viceministerio de Derechos Humanos", name: "Sergio Estévez", party: "PRO" },
    ]},
    { level: 1, role: "Ministerio de Educación", name: "Angélica Bianchi", party: "PSD", id: "medu", children: [
      { level: 2, role: "Viceministerio de Educación General", name: "Cecilia Estrada", party: "PV" },
      { level: 2, role: "Viceministerio de Educación Superior", name: "Luciana Becker", party: "PSD" },
      { level: 2, role: "Viceministerio de Recreación y Deporte", name: "Fabián Klarsfeld", party: "PV" },
    ]},
    { level: 1, role: "Ministerio de Salud", name: "Olaf Schubert", party: "PE", id: "msal", children: [
      { level: 2, role: "Viceministerio de Sanidad Pública", name: "Federico Erhard", party: "PV" },
      { level: 2, role: "Viceministerio de Prestación de Servicios de Salud", name: "Agustina Kalmanovitz", party: "PSD" },
    ]},
    { level: 1, role: "Ministerio de Trabajo y Previsión Social", name: "María Helena Vásquez", party: "PT", id: "mtra", children: [
      { level: 2, role: "Viceministerio de Fomento del Empleo", name: "Lautaro Ponce", party: "PE" },
      { level: 2, role: "Viceministerio de Derechos Laborales", name: "Gabriela Scalfaro", party: "PT" },
      { level: 2, role: "Viceministerio de Previsión Social", name: "Juan Esteban Asensio", party: "PSD" },
    ]},
    { level: 1, role: "Ministerio de Energía", name: "París Pellegrini", party: "PE", id: "men", children: [
      { level: 2, role: "Viceministerio de Recursos Energéticos y Minas", name: "Félix Matarella", party: "PE" },
      { level: 2, role: "Viceministerio de Transición Energética", name: "Fernanda Hartfield", party: "PV" },
    ]},
    { level: 1, role: "Ministerio de Ambiente y Desarrollo Sostenible", name: "Ema Nakamura", party: "PV", id: "mamb", children: [
      { level: 2, role: "Viceministerio de Gestión Ambiental y CC", name: "Karina Haddad", party: "PV" },
      { level: 2, role: "Viceministerio de Biodiversidad y Recursos Hídricos", name: "María Cristina Ovalle", party: "PV" },
      { level: 2, role: "Viceministerio de Evaluación Ambiental", name: "Facundo Zapata", party: "PSD" },
    ]},
    { level: 1, role: "Ministerio de Agricultura, Alimentación y Des. Rural", name: "Ana Carolina D'Agostino", party: "PV", id: "magr", children: [
      { level: 2, role: "Viceministerio de Producción Agropecuaria y Pesca", name: "Jorge Quiroga", party: "PV" },
      { level: 2, role: "Viceministerio de Seguridad Alimentaria", name: "Nancy Becerra", party: "PE" },
      { level: 2, role: "Viceministerio de Desarrollo Rural", name: "Raúl Aldenauer", party: "PSD" },
    ]},
    { level: 1, role: "Ministerio de Desarrollo Productivo y Turismo", name: "José Barbieri", party: "PSD", id: "mpro", children: [
      { level: 2, role: "Viceministerio de Comercio Exterior", name: "Lorena Steinmeier", party: "PSD" },
      { level: 2, role: "Viceministerio de Desarrollo Empresarial", name: "Viviana Carignano", party: "PE" },
      { level: 2, role: "Viceministerio de Turismo", name: "Diego Guzmán", party: "PV" },
    ]},
    { level: 1, role: "Ministerio de Infraestructura y Obras Públicas", name: "Greta Schulz", party: "PSD", id: "minf", children: [
      { level: 2, role: "Viceministerio de Infraestructura y Obras Públicas", name: "José Luis Álvarez", party: "PSD" },
      { level: 2, role: "Viceministerio de Transporte y Logística", name: "Mónica Mahler", party: "PE" },
    ]},
    { level: 1, role: "Ministerio de Vivienda, Urbanismo y Territorio", name: "Mauricio Gutiérrez", party: "PV", id: "mviv", children: [
      { level: 2, role: "Viceministerio de Vivienda y Hábitat", name: "Claudia Renzi", party: "PSD" },
      { level: 2, role: "Viceministerio de Urbanismo y Ordenamiento Territorial", name: "Agustín Medina", party: "PV" },
      { level: 2, role: "Viceministerio de Saneamiento y Servicios Básicos", name: "Juan Esteban D'Alema", party: "PE" },
    ]},
    { level: 1, role: "Ministerio de Ciencia, Tecnologías e Innovación", name: "Klaus Rivas", party: "PRO", id: "mcie", children: [
      { level: 2, role: "Viceministerio de Investigación Científica", name: "Rocío Perdomo", party: "PSD" },
      { level: 2, role: "Viceministerio de Desarrollo Tecnológico e Innovación", name: "Bernardo Aponte", party: "PE" },
      { level: 2, role: "Viceministerio de Conectividad y Transformación Digital", name: "Julieta Salvini", party: "PSD" },
    ]},
    { level: 1, role: "Ministerio de Cultura, Artes y Patrimonio", name: "Elisa Lafquén", party: "APA", id: "mcul", children: [
      { level: 2, role: "Viceministerio de Fomento a las Artes", name: "Antonela Giordano", party: "PE" },
      { level: 2, role: "Viceministerio de Patrimonio Cultural y Memoria", name: "Cristian Gauck", party: "PSD" },
    ]},
    { level: 1, role: "Ministerio de Igualdad y Equidad", name: "Victoria Passolini", party: "PSD", id: "migu", children: [
      { level: 2, role: "Viceministerio de Superación de la Pobreza", name: "Verónica Moreau", party: "PSD" },
      { level: 2, role: "Viceministerio de Pueblos Indígenas y Campesinos", name: "Héctor Yaupe", party: "APA" },
      { level: 2, role: "Viceministerio de Igualdad de Género y Diversidades", name: "Bianca Caruso", party: "D&E" },
    ]},
    { level: 1, role: "Secretaría General de la Presidencia", name: "María Clara Moreno", party: "PSD", id: "sgp", children: [
      { level: 2, role: "Jefatura del Despacho Presidencial", name: "Francisca Manzoni", party: "PSD" },
      { level: 2, role: "Secretaría Jurídica de la Presidencia", name: "Felipe López", party: "PSD" },
      { level: 2, role: "Vocería Presidencial", name: "María Claudia Frodizi", party: "PSD" },
    ]},
    { level: 1, role: "Secretaría de Transparencia e Integridad Pública", name: "Ángela Monticello", party: "PE", id: "stp", children: [
      { level: 2, role: "Sec. Anticorrupción y Vigilancia de la Integridad", name: "Carlos Eduardo Montoya", party: "Ind." },
      { level: 2, role: "Secretaría de Transparencia", name: "Amanda Rojas", party: "PSD" },
    ]},
    { level: 1, role: "Secretaría de Inteligencia del Estado", name: "Agusto Schäefer", party: "PSD", id: "sie" },
  ]},
];

export interface CongressMember {
  name: string;
  party: string;
  circ: string;
  periodo: string;
}

export function getCircKey(circName: string): string {
  if (circName === "Circunscripción nacional") return "Nacional";
  if (circName === "Circ. de Oposición") return "Oposición";
  if (circName === "Circ. Indígena") return "Indígena";
  if (circName === "Circ. Internacional") return "Internacional";
  return circName;
}

export const MESA_SEN = [
  { cargo: "Presidencia", short: "Presidencia", name: "Julieta Kravitz de la Hoz", party: "PSD" },
  { cargo: "Presidencia Provisional", short: "Pres. Prov.", name: "Mariano Pichetto", party: "PSD" },
  { cargo: "1ª Vicepresidencia", short: "1ª VP", name: "María Carolina Lafont", party: "PV" },
  { cargo: "2ª Vicepresidencia", short: "2ª VP", name: "Carlos Arturo Molano", party: "PC" },
  { cargo: "3ª Vicepresidencia", short: "3ª VP", name: "Alexandra Burkhard", party: "PDC" },
];

export const MESA_CAM = [
  { cargo: "Presidencia", short: "Presidencia", name: "Sofía Piñera", party: "PSD" },
  { cargo: "1ª Vicepresidencia", short: "1ª VP", name: "Isabel Paz Schmidt", party: "PE" },
  { cargo: "2ª Vicepresidencia", short: "2ª VP", name: "Esteban Román", party: "CC" },
  { cargo: "3ª Vicepresidencia", short: "3ª VP", name: "Emmanuel Baptisse", party: "PL" },
];

export const CONGRESS_SEN: CongressMember[] = [
  // PT (1)
  {name:"Cayetana Navarro",party:"PT",circ:"Zarbravo",periodo:"2022-2026"},
  // PRO (1 – cargo vacante / plaza por llenar)
  {name:"[Escaño por designar]",party:"PRO",circ:"Nacional",periodo:"2022-2026"},
  // PV (13)
  {name:"Teresa Herrera",party:"PV",circ:"Aucahue",periodo:"2022-2026"},
  {name:"José Luis Medina",party:"PV",circ:"Barquitos",periodo:"2022-2026"},
  {name:"Paula Vargas",party:"PV",circ:"Barquitos",periodo:"2022-2026"},
  {name:"María Carolina Lafont",party:"PV",circ:"Malvinas",periodo:"2022-2026"},
  {name:"Ernesto Clarke-Sanz",party:"PV",circ:"Malvinas",periodo:"2022-2026"},
  {name:"Celestina Ricci",party:"PV",circ:"Nacional",periodo:"2022-2026"},
  {name:"Mateo Silva",party:"PV",circ:"Nacional",periodo:"2022-2026"},
  {name:"Susana Martínez",party:"PV",circ:"Dorado",periodo:"2024-2028"},
  {name:"Renato Fiori",party:"PV",circ:"Romana",periodo:"2024-2028"},
  {name:"Victoria Muñoz",party:"PV",circ:"Romana",periodo:"2024-2028"},
  {name:"Lorenzo Parisi",party:"PV",circ:"Rucanehuén",periodo:"2024-2028"},
  {name:"Bianca Cavalli",party:"PV",circ:"Nacional",periodo:"2024-2028"},
  {name:"Ariel Morato",party:"PV",circ:"Nacional",periodo:"2024-2028"},
  // PE (6)
  {name:"Letizia Esposito",party:"PE",circ:"Nacional",periodo:"2022-2026"},
  {name:"Juan Diego Figueroa",party:"PE",circ:"Nacional",periodo:"2022-2026"},
  {name:"Isidora Beaumont",party:"PE",circ:"Isla Azul",periodo:"2024-2028"},
  {name:"Emmanuel Blanchetti",party:"PE",circ:"Isla de David",periodo:"2024-2028"},
  {name:"Gilda Mezzogiorno",party:"PE",circ:"Nacional",periodo:"2024-2028"},
  {name:"Julián Fuerte",party:"PE",circ:"Nacional",periodo:"2024-2028"},
  // PSD (35)
  {name:"Mariano Pichetto",party:"PSD",circ:"Reunión",periodo:"2022-2026"},
  {name:"Natalia Olivares",party:"PSD",circ:"Reunión",periodo:"2022-2026"},
  {name:"Lionel Grasso",party:"PSD",circ:"Potsdam",periodo:"2022-2026"},
  {name:"Belén Bertoldi",party:"PSD",circ:"Potsdam",periodo:"2022-2026"},
  {name:"Adelaida García",party:"PSD",circ:"Aucahue",periodo:"2022-2026"},
  {name:"Miguel Ángel Pascal",party:"PSD",circ:"Aucahue",periodo:"2022-2026"},
  {name:"Mónica Greco",party:"PSD",circ:"Fuenlabrada",periodo:"2022-2026"},
  {name:"Adrián Volkov",party:"PSD",circ:"Fuenlabrada",periodo:"2022-2026"},
  {name:"Helena De Luca",party:"PSD",circ:"Gatos",periodo:"2022-2026"},
  {name:"Alberto Leone",party:"PSD",circ:"Gatos",periodo:"2022-2026"},
  {name:"Roberto Polo",party:"PSD",circ:"Epuquén",periodo:"2022-2026"},
  {name:"Alicia Cárdenas",party:"PSD",circ:"Epuquén",periodo:"2022-2026"},
  {name:"Alba Flores",party:"PSD",circ:"Zarbravo",periodo:"2022-2026"},
  {name:"Tomás Espinoza",party:"PSD",circ:"Zarbravo",periodo:"2022-2026"},
  {name:"Valeria Pérez",party:"PSD",circ:"Nacional",periodo:"2022-2026"},
  {name:"Pedro Soto",party:"PSD",circ:"Nacional",periodo:"2022-2026"},
  {name:"Macarena Feretti",party:"PSD",circ:"Nacional",periodo:"2022-2026"},
  {name:"Orlando Marchetti",party:"PSD",circ:"Dorado",periodo:"2024-2028"},
  {name:"Inés Ruíz",party:"PSD",circ:"Dorado",periodo:"2024-2028"},
  {name:"Darío Villalobos",party:"PSD",circ:"Isla Azul",periodo:"2024-2028"},
  {name:"Karina Ritondo",party:"PSD",circ:"Isla Azul",periodo:"2024-2028"},
  {name:"Maía Milani",party:"PSD",circ:"Isla de David",periodo:"2024-2028"},
  {name:"Daniel Hilbert",party:"PSD",circ:"Isla de David",periodo:"2024-2028"},
  {name:"Anika Pizarnik",party:"PSD",circ:"Lombardía",periodo:"2024-2028"},
  {name:"Claudio Gatti",party:"PSD",circ:"Lombardía",periodo:"2024-2028"},
  {name:"Ricardo Pacheco",party:"PSD",circ:"Monteverde",periodo:"2024-2028"},
  {name:"Luna Romero",party:"PSD",circ:"Monteverde",periodo:"2024-2028"},
  {name:"Montserrat Togliati",party:"PSD",circ:"Romana",periodo:"2024-2028"},
  {name:"Carolina Velásquez",party:"PSD",circ:"Ventura",periodo:"2024-2028"},
  {name:"Gael Quesada",party:"PSD",circ:"Ventura",periodo:"2024-2028"},
  {name:"Franco Jaramillo",party:"PSD",circ:"Asturias",periodo:"2024-2028"},
  {name:"Delfina Ludmer",party:"PSD",circ:"Asturias",periodo:"2024-2028"},
  {name:"Ismael Galván",party:"PSD",circ:"Nacional",periodo:"2024-2028"},
  {name:"Matilde Urrutia",party:"PSD",circ:"Nacional",periodo:"2024-2028"},
  {name:"Lázaro Bergmann",party:"PSD",circ:"Nacional",periodo:"2024-2026"},
  // PRD (3)
  {name:"Ana María Schwarzenbach",party:"PRD",circ:"Reunión",periodo:"2022-2026"},
  {name:"Enzo Garibaldi",party:"PRD",circ:"Nacional",periodo:"2022-2026"},
  {name:"Antonia Ferrer",party:"PRD",circ:"Nacional",periodo:"2024-2028"},
  // PDC (7)
  {name:"Fernando Torres",party:"PDC",circ:"Barquitos",periodo:"2022-2026"},
  {name:"María Camila Losada",party:"PDC",circ:"Epuquén",periodo:"2022-2026"},
  {name:"Alexandra Burkhard",party:"PDC",circ:"Nacional",periodo:"2022-2026"},
  {name:"Helena Poniatowska",party:"PDC",circ:"Campofrío",periodo:"2024-2028"},
  {name:"Alfonso Jiménez",party:"PDC",circ:"Ventura",periodo:"2024-2028"},
  {name:"Santiago Ruggiero",party:"PDC",circ:"Nacional",periodo:"2024-2028"},
  {name:"Marianela Rojas",party:"PDC",circ:"Nacional",periodo:"2024-2028"},
  // PL (10)
  {name:"Lorena Silvestri",party:"PL",circ:"Córdoba",periodo:"2022-2026"},
  {name:"Sergio Albricci",party:"PL",circ:"Gatos",periodo:"2022-2026"},
  {name:"Rosalinda Ducan-Frey",party:"PL",circ:"Malvinas",periodo:"2022-2026"},
  {name:"Oliver Koch",party:"PL",circ:"Navarro",periodo:"2022-2026"},
  {name:"Leonardo Fuchs",party:"PL",circ:"Potsdam",periodo:"2022-2026"},
  {name:"Florencia Valdivia",party:"PL",circ:"Nacional",periodo:"2022-2026"},
  {name:"Xavier Petersen",party:"PL",circ:"Nacional",periodo:"2022-2026"},
  {name:"Matías Benítez",party:"PL",circ:"Naranjal",periodo:"2024-2028"},
  {name:"Sara Moreno",party:"PL",circ:"Nacional",periodo:"2024-2028"},
  {name:"Samuel Cattaneo",party:"PL",circ:"Nacional",periodo:"2024-2028"},
  // PC (18)
  {name:"Carlos Molano",party:"PC",circ:"Oposición",periodo:"2022-2026"},
  {name:"Alfredo Mantilla",party:"PC",circ:"Córdoba",periodo:"2022-2026"},
  {name:"Briseida Garamond",party:"PC",circ:"Córdoba",periodo:"2022-2026"},
  {name:"Teodoro Malatesta",party:"PC",circ:"Fuenlabrada",periodo:"2022-2026"},
  {name:"Benjamín Ibarra",party:"PC",circ:"Navarro",periodo:"2022-2026"},
  {name:"Julia Lozano",party:"PC",circ:"Navarro",periodo:"2022-2026"},
  {name:"Berenice Mastrangelo",party:"PC",circ:"Nacional",periodo:"2022-2026"},
  {name:"Iker Andrade",party:"PC",circ:"Nacional",periodo:"2022-2026"},
  {name:"Úrsula Padilla",party:"PC",circ:"Asturias",periodo:"2024-2028"},
  {name:"Eric Alvarado",party:"PC",circ:"Campofrío",periodo:"2024-2028"},
  {name:"Ofelia Bassano",party:"PC",circ:"Campofrío",periodo:"2024-2028"},
  {name:"Mario Osorio",party:"PC",circ:"Monteverde",periodo:"2024-2028"},
  {name:"Rodrigo Vega",party:"PC",circ:"Naranjal",periodo:"2024-2028"},
  {name:"Beatriz Gaviria",party:"PC",circ:"Naranjal",periodo:"2024-2028"},
  {name:"Feliciano Barreto",party:"PC",circ:"Rucanehuén",periodo:"2024-2028"},
  {name:"Patricia Fernández",party:"PC",circ:"Rucanehuén",periodo:"2024-2028"},
  {name:"Simón Puglisi",party:"PC",circ:"Nacional",periodo:"2024-2028"},
  {name:"Aurora Montanari",party:"PC",circ:"Nacional",periodo:"2024-2028"},
  // CC (3)
  {name:"Nicolás de la Cruz",party:"CC",circ:"Nacional",periodo:"2022-2026"},
  {name:"Juliana Russo",party:"CC",circ:"Lombardía",periodo:"2024-2028"},
  {name:"Rebecca Montparnasse",party:"CC",circ:"Nacional",periodo:"2024-2028"},
  // RN (2)
  {name:"Rodolfo Calletti",party:"RN",circ:"Nacional",periodo:"2022-2026"},
  {name:"María Fernanda Botero",party:"RN",circ:"Nacional",periodo:"2024-2028"},
  // PNL (1 escaño – se lista el titular vigente)
  {name:"Henry Groff",party:"PNL",circ:"Nacional",periodo:"2024-2028"},
];

export const CONGRESS_CAM: CongressMember[] = [
  // PSD (55)
  {name:"Claudia Mazza",party:"PSD",circ:"Asturias",periodo:"2022-2026"},
  {name:"Esteban Zamora",party:"PSD",circ:"Asturias",periodo:"2022-2026"},
  {name:"Germán Rivera",party:"PSD",circ:"Campofrío",periodo:"2022-2026"},
  {name:"Alba Lucía Acosta",party:"PSD",circ:"Campofrío",periodo:"2022-2026"},
  {name:"Maximiliano Icardi",party:"PSD",circ:"Dorado",periodo:"2022-2026"},
  {name:"Adriana Rueda",party:"PSD",circ:"Dorado",periodo:"2022-2026"},
  {name:"Andrea Martínez",party:"PSD",circ:"Isla Azul",periodo:"2022-2026"},
  {name:"Fabio Robles",party:"PSD",circ:"Isla Azul",periodo:"2022-2026"},
  {name:"Elizabeth Mandelli",party:"PSD",circ:"Isla de David",periodo:"2022-2026"},
  {name:"Lucio Dupont",party:"PSD",circ:"Isla de David",periodo:"2022-2026"},
  {name:"Marina Kavinsky",party:"PSD",circ:"Isla de David",periodo:"2022-2026"},
  {name:"Jerónimo Rincón",party:"PSD",circ:"Isla de David",periodo:"2022-2026"},
  {name:"Aída Rosales",party:"PSD",circ:"Isla de David",periodo:"2022-2026"},
  {name:"Mario Amitrano",party:"PSD",circ:"Lombardía",periodo:"2022-2026"},
  {name:"Paola Requene",party:"PSD",circ:"Lombardía",periodo:"2022-2026"},
  {name:"Armando Santos",party:"PSD",circ:"Lombardía",periodo:"2022-2026"},
  {name:"Isadora Allende",party:"PSD",circ:"Monteverde",periodo:"2022-2026"},
  {name:"Camilo Meneses",party:"PSD",circ:"Monteverde",periodo:"2022-2026"},
  {name:"María Cristina Serrano",party:"PSD",circ:"Monteverde",periodo:"2022-2026"},
  {name:"Víctor Pedraza",party:"PSD",circ:"Naranjal",periodo:"2022-2026"},
  {name:"Bárbara Serracchiani",party:"PSD",circ:"Romana",periodo:"2022-2026"},
  {name:"Francisco Molinari",party:"PSD",circ:"Romana",periodo:"2022-2026"},
  {name:"Simón Páez",party:"PSD",circ:"Rucanehuén",periodo:"2022-2026"},
  {name:"Carmen Huerta",party:"PSD",circ:"Ventura",periodo:"2022-2026"},
  {name:"Miguel Vargas",party:"PSD",circ:"Ventura",periodo:"2022-2026"},
  {name:"Nefertari Sagasti",party:"PSD",circ:"Internacional",periodo:"2022-2026"},
  {name:"Antonio José Valladares",party:"PSD",circ:"Aucahue",periodo:"2024-2028"},
  {name:"Juana Villareal",party:"PSD",circ:"Aucahue",periodo:"2024-2028"},
  {name:"Mónica Prieto",party:"PSD",circ:"Barquitos",periodo:"2024-2028"},
  {name:"Juan Roberto Ocampo",party:"PSD",circ:"Córdoba",periodo:"2024-2028"},
  {name:"Rafael Paredes",party:"PSD",circ:"Epuquén",periodo:"2024-2028"},
  {name:"Gisselle Morawiecki",party:"PSD",circ:"Epuquén",periodo:"2024-2028"},
  {name:"Vanessa Schwerdtner",party:"PSD",circ:"Fuenlabrada",periodo:"2024-2028"},
  {name:"Martín Fernández",party:"PSD",circ:"Fuenlabrada",periodo:"2024-2028"},
  {name:"Gladys Baumgartner",party:"PSD",circ:"Fuenlabrada",periodo:"2024-2028"},
  {name:"Alicia Brandi",party:"PSD",circ:"Gatos",periodo:"2024-2028"},
  {name:"Jorge Benavides",party:"PSD",circ:"Gatos",periodo:"2024-2028"},
  {name:"Ada Evans-Díaz",party:"PSD",circ:"Malvinas",periodo:"2024-2028"},
  {name:"Mauricio Edelhauser",party:"PSD",circ:"Navarro",periodo:"2024-2028"},
  {name:"Sofía Piñera",party:"PSD",circ:"Potsdam",periodo:"2024-2028"},
  {name:"Marcelo Bosak",party:"PSD",circ:"Potsdam",periodo:"2024-2028"},
  {name:"Agnes María Santacruz",party:"PSD",circ:"Potsdam",periodo:"2024-2028"},
  {name:"Enrique Saviane",party:"PSD",circ:"Potsdam",periodo:"2024-2028"},
  {name:"Annemarie Lindgren",party:"PSD",circ:"Potsdam",periodo:"2024-2028"},
  {name:"Eduardo Valdés",party:"PSD",circ:"Potsdam",periodo:"2024-2028"},
  {name:"Mandy Fey",party:"PSD",circ:"Potsdam",periodo:"2024-2028"},
  {name:"Ginebra Di Stefano",party:"PSD",circ:"Reunión",periodo:"2024-2028"},
  {name:"Sebastián Frohnmaier",party:"PSD",circ:"Reunión",periodo:"2024-2028"},
  {name:"Angie Castro",party:"PSD",circ:"Reunión",periodo:"2024-2028"},
  {name:"Óscar Ávila",party:"PSD",circ:"Reunión",periodo:"2024-2028"},
  {name:"Katherine Niezgodzka",party:"PSD",circ:"Reunión",periodo:"2024-2028"},
  {name:"Markus Gamanov",party:"PSD",circ:"Reunión",periodo:"2024-2028"},
  {name:"Rosario Vanucci",party:"PSD",circ:"Reunión",periodo:"2024-2028"},
  {name:"Silvia Jaramillo",party:"PSD",circ:"Zarbravo",periodo:"2024-2028"},
  {name:"Joaquín Herrera",party:"PSD",circ:"Zarbravo",periodo:"2024-2028"},
  // APA (5)
  {name:"Agustina Mamani",party:"APA",circ:"Indígena",periodo:"2022-2026"},
  {name:"Hilario Guachiré",party:"APA",circ:"Indígena",periodo:"2022-2026"},
  {name:"Dora Catrileo",party:"APA",circ:"Indígena",periodo:"2022-2026"},
  {name:"Armando Taparí",party:"APA",circ:"Indígena",periodo:"2022-2026"},
  {name:"Moira Loncopán",party:"APA",circ:"Indígena",periodo:"2022-2026"},
  // PT (5)
  {name:"Cecilia Maschio",party:"PT",circ:"Isla de David",periodo:"2022-2026"},
  {name:"Carlos Montreal",party:"PT",circ:"Isla de David",periodo:"2022-2026"},
  {name:"Ana Isabel Biedma",party:"PT",circ:"Potsdam",periodo:"2024-2028"},
  {name:"Irene Mantovani",party:"PT",circ:"Reunión",periodo:"2024-2028"},
  {name:"André Holm",party:"PT",circ:"Zarbravo",periodo:"2024-2028"},
  // PRO (5)
  {name:"Martina Vogel",party:"PRO",circ:"Isla de David",periodo:"2022-2026"},
  {name:"Adriana Irragorri",party:"PRO",circ:"Fuenlabrada",periodo:"2024-2028"},
  {name:"Tomás Janssen",party:"PRO",circ:"Potsdam",periodo:"2024-2028"},
  {name:"Maria Fernanda Puentes",party:"PRO",circ:"Reunión",periodo:"2024-2028"},
  {name:"Federico Orfini",party:"PRO",circ:"Reunión",periodo:"2024-2028"},
  // PV (30)
  {name:"Yolanda Vera",party:"PV",circ:"Asturias",periodo:"2022-2026"},
  {name:"César Núñez",party:"PV",circ:"Campofrío",periodo:"2022-2026"},
  {name:"Alejandro Cappelletti",party:"PV",circ:"Campofrío",periodo:"2022-2026"},
  {name:"Sergio Comaroli",party:"PV",circ:"Dorado",periodo:"2022-2026"},
  {name:"Genoveva Salinas",party:"PV",circ:"Dorado",periodo:"2022-2026"},
  {name:"Guadalupe Massieu",party:"PV",circ:"Isla Azul",periodo:"2022-2026"},
  {name:"Eva Stadler",party:"PV",circ:"Isla de David",periodo:"2022-2026"},
  {name:"Carmina Fassino",party:"PV",circ:"Isla de David",periodo:"2022-2026"},
  {name:"Leonardo Donzelli",party:"PV",circ:"Monteverde",periodo:"2022-2026"},
  {name:"Eleonora Olmos",party:"PV",circ:"Naranjal",periodo:"2022-2026"},
  {name:"Amanda Beltrán",party:"PV",circ:"Romana",periodo:"2022-2026"},
  {name:"Ricardo Palacios",party:"PV",circ:"Romana",periodo:"2022-2026"},
  {name:"Isabella Fratoiani",party:"PV",circ:"Romana",periodo:"2022-2026"},
  {name:"Araceli Montaño",party:"PV",circ:"Rucanehuén",periodo:"2022-2026"},
  {name:"Daiana Grippo",party:"PV",circ:"Ventura",periodo:"2022-2026"},
  {name:"René Domínguez",party:"PV",circ:"Aucahue",periodo:"2024-2028"},
  {name:"Gabriela Godoy",party:"PV",circ:"Barquitos",periodo:"2024-2028"},
  {name:"Mónica Loizzo",party:"PV",circ:"Córdoba",periodo:"2024-2028"},
  {name:"Jaime Tello",party:"PV",circ:"Epuquén",periodo:"2024-2028"},
  {name:"Sebastián Volnovich",party:"PV",circ:"Fuenlabrada",periodo:"2024-2028"},
  {name:"Javier Avendaño",party:"PV",circ:"Gatos",periodo:"2024-2028"},
  {name:"Elizabeth Jones-Pardo",party:"PV",circ:"Malvinas",periodo:"2024-2028"},
  {name:"Boris Gallardo",party:"PV",circ:"Navarro",periodo:"2024-2028"},
  {name:"Laura Becerra",party:"PV",circ:"Potsdam",periodo:"2024-2028"},
  {name:"Nicolás Zierke",party:"PV",circ:"Potsdam",periodo:"2024-2028"},
  {name:"Beatriz Wallstein",party:"PV",circ:"Potsdam",periodo:"2024-2028"},
  {name:"Sara Furukawa",party:"PV",circ:"Reunión",periodo:"2024-2028"},
  {name:"Pierre Lovecchio",party:"PV",circ:"Reunión",periodo:"2024-2028"},
  {name:"Edna Stegemann",party:"PV",circ:"Reunión",periodo:"2024-2028"},
  {name:"Pablo Centeno",party:"PV",circ:"Reunión",periodo:"2024-2028"},
  // D&E (1)
  {name:"Dafne Larraín",party:"D&E",circ:"Isla de David",periodo:"2022-2026"},
  // PE (24)
  {name:"Karla Throm",party:"PE",circ:"Asturias",periodo:"2022-2026"},
  {name:"Marcel Oprescu",party:"PE",circ:"Campofrío",periodo:"2022-2026"},
  {name:"Griselda Valencia",party:"PE",circ:"Campofrío",periodo:"2022-2026"},
  {name:"Isabel Paz Schmidt",party:"PE",circ:"Isla Azul",periodo:"2022-2026"},
  {name:"Salvatore Tucci",party:"PE",circ:"Isla Azul",periodo:"2022-2026"},
  {name:"Charlotte Merendino",party:"PE",circ:"Isla de David",periodo:"2022-2026"},
  {name:"Rodrigo Mendoza",party:"PE",circ:"Isla de David",periodo:"2022-2026"},
  {name:"Flor Massot",party:"PE",circ:"Isla de David",periodo:"2022-2026"},
  {name:"Matías Laschet",party:"PE",circ:"Isla de David",periodo:"2022-2026"},
  {name:"Nicole Kramme",party:"PE",circ:"Isla de David",periodo:"2022-2026"},
  {name:"Teodoro Arenas",party:"PE",circ:"Lombardía",periodo:"2022-2026"},
  {name:"Claudia Alvarado",party:"PE",circ:"Romana",periodo:"2022-2026"},
  {name:"Johanna Tremonti",party:"PE",circ:"Ventura",periodo:"2022-2026"},
  {name:"Felipe Ríos",party:"PE",circ:"Córdoba",periodo:"2024-2028"},
  {name:"Zanra Sportielo",party:"PE",circ:"Fuenlabrada",periodo:"2024-2028"},
  {name:"Ignacio Franceschini",party:"PE",circ:"Gatos",periodo:"2024-2028"},
  {name:"Elio Bernardi",party:"PE",circ:"Navarro",periodo:"2024-2028"},
  {name:"Gilda Trejos",party:"PE",circ:"Navarro",periodo:"2024-2028"},
  {name:"Anika Kippels",party:"PE",circ:"Potsdam",periodo:"2024-2028"},
  {name:"Cristian Tejada",party:"PE",circ:"Potsdam",periodo:"2024-2028"},
  {name:"Sofía Kraft",party:"PE",circ:"Reunión",periodo:"2024-2028"},
  {name:"Emiliano Roggiani",party:"PE",circ:"Reunión",periodo:"2024-2028"},
  {name:"Macarena Bergerot",party:"PE",circ:"Reunión",periodo:"2024-2028"},
  {name:"Jesús Guardiola",party:"PE",circ:"Reunión",periodo:"2024-2028"},
  // PRD (15)
  {name:"Mirco Brantner",party:"PRD",circ:"Asturias",periodo:"2022-2026"},
  {name:"Lourdes Fernández",party:"PRD",circ:"Campofrío",periodo:"2022-2026"},
  {name:"Berta Schawinsky",party:"PRD",circ:"Isla Azul",periodo:"2022-2026"},
  {name:"Ana María Herrman",party:"PRD",circ:"Isla de David",periodo:"2022-2026"},
  {name:"Ulises Bordón",party:"PRD",circ:"Isla de David",periodo:"2022-2026"},
  {name:"Gonzalo Paz",party:"PRD",circ:"Ventura",periodo:"2022-2026"},
  {name:"Anna Pasternak",party:"PRD",circ:"Fuenlabrada",periodo:"2024-2028"},
  {name:"Kiara Grimaldi",party:"PRD",circ:"Gatos",periodo:"2024-2028"},
  {name:"Iván Carpentier",party:"PRD",circ:"Navarro",periodo:"2024-2028"},
  {name:"Pilar Aranda",party:"PRD",circ:"Potsdam",periodo:"2024-2028"},
  {name:"Mariana Parra",party:"PRD",circ:"Reunión",periodo:"2024-2028"},
  {name:"Néstor Candamil",party:"PRD",circ:"Reunión",periodo:"2024-2028"},
  {name:"Irina Chernykh",party:"PRD",circ:"Reunión",periodo:"2024-2028"},
  {name:"Gabriel Iacono",party:"PRD",circ:"Reunión",periodo:"2024-2028"},
  {name:"Desireé Behrens",party:"PRD",circ:"Reunión",periodo:"2024-2028"},
  // PDC (22)
  {name:"Iñigo Valverde",party:"PDC",circ:"Asturias",periodo:"2022-2026"},
  {name:"Pedro Aristizábal",party:"PDC",circ:"Campofrío",periodo:"2022-2026"},
  {name:"María del Mar Valcárcel",party:"PDC",circ:"Campofrío",periodo:"2022-2026"},
  {name:"Bernardo de León",party:"PDC",circ:"Dorado",periodo:"2022-2026"},
  {name:"Francisca Kaminski",party:"PDC",circ:"Isla Azul",periodo:"2022-2026"},
  {name:"Amelia Farías",party:"PDC",circ:"Isla de David",periodo:"2022-2026"},
  {name:"Celso Cerretto",party:"PDC",circ:"Isla de David",periodo:"2022-2026"},
  {name:"Francina Blanquer",party:"PDC",circ:"Monteverde",periodo:"2022-2026"},
  {name:"Camilo Acosta",party:"PDC",circ:"Naranjal",periodo:"2022-2026"},
  {name:"Dolores Fabra",party:"PDC",circ:"Romana",periodo:"2022-2026"},
  {name:"Fabricio Carfagna",party:"PDC",circ:"Romana",periodo:"2022-2026"},
  {name:"Fabián Gnauck",party:"PDC",circ:"Ventura",periodo:"2022-2026"},
  {name:"Angélica Gebhard",party:"PDC",circ:"Barquitos",periodo:"2024-2028"},
  {name:"Javier Santurio",party:"PDC",circ:"Córdoba",periodo:"2024-2028"},
  {name:"Lilia Braun",party:"PDC",circ:"Epuquén",periodo:"2024-2028"},
  {name:"Gabriel Meléndez",party:"PDC",circ:"Fuenlabrada",periodo:"2024-2028"},
  {name:"Lucía Fetsch",party:"PDC",circ:"Gatos",periodo:"2024-2028"},
  {name:"Otto Carranza",party:"PDC",circ:"Navarro",periodo:"2024-2028"},
  {name:"Virginia Buonguerrieri",party:"PDC",circ:"Potsdam",periodo:"2024-2028"},
  {name:"Luc Dietz",party:"PDC",circ:"Potsdam",periodo:"2024-2028"},
  {name:"Verónica Reyes",party:"PDC",circ:"Reunión",periodo:"2024-2028"},
  {name:"Felipe Novoa",party:"PDC",circ:"Reunión",periodo:"2024-2028"},
  // PL (28)
  {name:"María Andrea Carrascal",party:"PL",circ:"Asturias",periodo:"2022-2026"},
  {name:"Guillermo Lupi",party:"PL",circ:"Campofrío",periodo:"2022-2026"},
  {name:"Augusta Mauri",party:"PL",circ:"Campofrío",periodo:"2022-2026"},
  {name:"Emilio Villatoro",party:"PL",circ:"Isla Azul",periodo:"2022-2026"},
  {name:"Ángela D'Alessio",party:"PL",circ:"Isla de David",periodo:"2022-2026"},
  {name:"Hugo Mendoza",party:"PL",circ:"Isla de David",periodo:"2022-2026"},
  {name:"Maricarmen Sanmiguel",party:"PL",circ:"Isla de David",periodo:"2022-2026"},
  {name:"Alejandra Vischi",party:"PL",circ:"Lombardía",periodo:"2022-2026"},
  {name:"Roberto Treviño",party:"PL",circ:"Monteverde",periodo:"2022-2026"},
  {name:"Tadeo Ramelow",party:"PL",circ:"Naranjal",periodo:"2022-2026"},
  {name:"Taitana de la Garza",party:"PL",circ:"Romana",periodo:"2022-2026"},
  {name:"Antonio Altamirano",party:"PL",circ:"Ventura",periodo:"2022-2026"},
  {name:"Catalina Castillo",party:"PL",circ:"Internacional",periodo:"2022-2026"},
  {name:"Margarita Pimentel",party:"PL",circ:"Barquitos",periodo:"2024-2028"},
  {name:"Álvaro Echeverry",party:"PL",circ:"Córdoba",periodo:"2024-2028"},
  {name:"Fátima Molteni",party:"PL",circ:"Córdoba",periodo:"2024-2028"},
  {name:"Daniela Nordio",party:"PL",circ:"Fuenlabrada",periodo:"2024-2028"},
  {name:"Marcos Ottaviani",party:"PL",circ:"Gatos",periodo:"2024-2028"},
  {name:"Pamela Smith-Ponce",party:"PL",circ:"Malvinas",periodo:"2024-2028"},
  {name:"Raúl Carvajal",party:"PL",circ:"Navarro",periodo:"2024-2028"},
  {name:"Costanza Adamzyc",party:"PL",circ:"Navarro",periodo:"2024-2028"},
  {name:"Emmanuel Baptisse",party:"PL",circ:"Potsdam",periodo:"2024-2028"},
  {name:"Ximena Pantisano",party:"PL",circ:"Potsdam",periodo:"2024-2028"},
  {name:"Florián Neuhausser",party:"PL",circ:"Potsdam",periodo:"2024-2028"},
  {name:"Valentina Pizano",party:"PL",circ:"Potsdam",periodo:"2024-2028"},
  {name:"Katia Longoria",party:"PL",circ:"Reunión",periodo:"2024-2028"},
  {name:"Ignacio Pulciani",party:"PL",circ:"Reunión",periodo:"2024-2028"},
  {name:"Sasha Ianov",party:"PL",circ:"Reunión",periodo:"2024-2028"},
  // PC (30)
  {name:"Emilia Albricci",party:"PC",circ:"Asturias",periodo:"2022-2026"},
  {name:"Ramiro Tapia",party:"PC",circ:"Campofrío",periodo:"2022-2026"},
  {name:"Elisa Cipriani",party:"PC",circ:"Campofrío",periodo:"2022-2026"},
  {name:"Alberto Gascón",party:"PC",circ:"Campofrío",periodo:"2022-2026"},
  {name:"Ludmila Jovine",party:"PC",circ:"Campofrío",periodo:"2022-2026"},
  {name:"Tiberio Lisi",party:"PC",circ:"Dorado",periodo:"2022-2026"},
  {name:"Máximo López",party:"PC",circ:"Isla Azul",periodo:"2022-2026"},
  {name:"Osvaldo Gobbi",party:"PC",circ:"Isla de David",periodo:"2022-2026"},
  {name:"Bettina Hesselhaus",party:"PC",circ:"Isla de David",periodo:"2022-2026"},
  {name:"Nora Riquelme",party:"PC",circ:"Lombardía",periodo:"2022-2026"},
  {name:"Virgilio Campuzano",party:"PC",circ:"Monteverde",periodo:"2022-2026"},
  {name:"Manuel Sheffield",party:"PC",circ:"Naranjal",periodo:"2022-2026"},
  {name:"Olga Bonilla",party:"PC",circ:"Romana",periodo:"2022-2026"},
  {name:"Saúl Trujillo",party:"PC",circ:"Rucanehuén",periodo:"2022-2026"},
  {name:"Lena Kersten",party:"PC",circ:"Ventura",periodo:"2022-2026"},
  {name:"Lucas Tomzyk",party:"PC",circ:"Internacional",periodo:"2022-2026"},
  {name:"Leonel Bordet",party:"PC",circ:"Barquitos",periodo:"2024-2028"},
  {name:"Oreste Inzaghi",party:"PC",circ:"Córdoba",periodo:"2024-2028"},
  {name:"Maité Tassoni",party:"PC",circ:"Córdoba",periodo:"2024-2028"},
  {name:"Alonso Villegas",party:"PC",circ:"Epuquén",periodo:"2024-2028"},
  {name:"Gregorio Lauterbach",party:"PC",circ:"Fuenlabrada",periodo:"2024-2028"},
  {name:"Imelda Miranda",party:"PC",circ:"Fuenlabrada",periodo:"2024-2028"},
  {name:"Eugenio Acuña",party:"PC",circ:"Gatos",periodo:"2024-2028"},
  {name:"Juan Manuel Krichbaum",party:"PC",circ:"Navarro",periodo:"2024-2028"},
  {name:"Britta María Rainer",party:"PC",circ:"Navarro",periodo:"2024-2028"},
  {name:"Dante Pasetto",party:"PC",circ:"Potsdam",periodo:"2024-2028"},
  {name:"Daniel Amendola",party:"PC",circ:"Reunión",periodo:"2024-2028"},
  {name:"Brenda Rothenberger",party:"PC",circ:"Reunión",periodo:"2024-2028"},
  {name:"Agustín Carvapi",party:"PC",circ:"Reunión",periodo:"2024-2028"},
  {name:"Lisandro Santilllán",party:"PC",circ:"Reunión",periodo:"2024-2028"},
  // CC (16)
  {name:"Bartolomé Caramiello",party:"CC",circ:"Campofrío",periodo:"2022-2026"},
  {name:"Ana Felisa Bornoroni",party:"CC",circ:"Campofrío",periodo:"2022-2026"},
  {name:"Juan Fernando Estévez",party:"CC",circ:"Isla Azul",periodo:"2022-2026"},
  {name:"Lorenza Ferro",party:"CC",circ:"Isla de David",periodo:"2022-2026"},
  {name:"Wanda Bernstein",party:"CC",circ:"Lombardía",periodo:"2022-2026"},
  {name:"Mikel Filini",party:"CC",circ:"Lombardía",periodo:"2022-2026"},
  {name:"Vivianne Baldini",party:"CC",circ:"Monteverde",periodo:"2022-2026"},
  {name:"Thiago Ferreira",party:"CC",circ:"Naranjal",periodo:"2022-2026"},
  {name:"Belén Ciardi",party:"CC",circ:"Romana",periodo:"2022-2026"},
  {name:"Esteban Román",party:"CC",circ:"Oposición",periodo:"2022-2026"},
  {name:"Jeremías Figueroa",party:"CC",circ:"Córdoba",periodo:"2024-2028"},
  {name:"Axel Orellana",party:"CC",circ:"Gatos",periodo:"2024-2028"},
  {name:"Elisa Jannacci",party:"CC",circ:"Navarro",periodo:"2024-2028"},
  {name:"Valentín Gatta",party:"CC",circ:"Navarro",periodo:"2024-2028"},
  {name:"Sofie Eriksen",party:"CC",circ:"Potsdam",periodo:"2024-2028"},
  {name:"Abigail Soria",party:"CC",circ:"Reunión",periodo:"2024-2028"},
  // RN (10)
  {name:"Jaime Salazar",party:"RN",circ:"Campofrío",periodo:"2022-2026"},
  {name:"Diana Ciocochetti",party:"RN",circ:"Campofrío",periodo:"2022-2026"},
  {name:"Simone Drago",party:"RN",circ:"Isla de David",periodo:"2022-2026"},
  {name:"Myriam Beamonte",party:"RN",circ:"Romana",periodo:"2022-2026"},
  {name:"Ángel Legarda",party:"RN",circ:"Barquitos",periodo:"2024-2028"},
  {name:"Maribel Bremer",party:"RN",circ:"Fuenlabrada",periodo:"2024-2028"},
  {name:"Vicente Boschi",party:"RN",circ:"Gatos",periodo:"2024-2028"},
  {name:"Paulo Battistoni",party:"RN",circ:"Navarro",periodo:"2024-2028"},
  {name:"Micaela Ascari",party:"RN",circ:"Potsdam",periodo:"2024-2028"},
  {name:"Esther Figueredo",party:"RN",circ:"Reunión",periodo:"2024-2028"},
  // PNL (6)
  {name:"Erik Hofreiter",party:"PNL",circ:"Campofrío",periodo:"2022-2026"},
  {name:"Juan José Lucaselli",party:"PNL",circ:"Isla de David",periodo:"2022-2026"},
  {name:"Alexander Hesel",party:"PNL",circ:"Córdoba",periodo:"2024-2028"},
  {name:"Nadia Vodanovic",party:"PNL",circ:"Navarro",periodo:"2024-2028"},
  {name:"Silverio Cuevas",party:"PNL",circ:"Potsdam",periodo:"2024-2028"},
  {name:"Fernando Romero",party:"PNL",circ:"Reunión",periodo:"2024-2028"},
  // F&L (2)
  {name:"Roberto Reutemann",party:"F&L",circ:"Isla de David",periodo:"2022-2026"},
  {name:"Juliana Piccolotti",party:"F&L",circ:"Navarro",periodo:"2024-2028"},
  // PCCE (1)
  {name:"Josefina Morales",party:"PCCE",circ:"Isla de David",periodo:"2022-2026"},
];

export function contrastText(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 128 ? "#000" : "#fff";
}

export function fmt(n: number | null): string {
  return n == null ? "—" : n.toLocaleString("es-CO");
}
