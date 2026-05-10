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

export function contrastText(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 128 ? "#000" : "#fff";
}

export function fmt(n: number | null): string {
  return n == null ? "—" : n.toLocaleString("es-CO");
}
