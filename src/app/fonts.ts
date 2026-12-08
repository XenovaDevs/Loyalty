import {
  Abril_Fatface,
  Baloo_2,
  Bebas_Neue,
  Caveat,
  DM_Serif_Display,
  Fraunces,
  Hanken_Grotesk,
  JetBrains_Mono,
  Lobster,
  Lora,
  Montserrat,
  Nunito,
  Pacifico,
  Playfair_Display,
  Poppins,
  Righteous,
  Space_Grotesk,
} from "next/font/google";

// Tipografías de la app + las que el comercio puede elegir para su marca
// (src/lib/brand.ts → FONTS). Cada una define --font-<id> en <html>. Las de la
// marca no se precargan: el navegador baja el archivo solo si se usa.

const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], axes: ["opsz"] });
const hanken = Hanken_Grotesk({ variable: "--font-hanken", subsets: ["latin"] });
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"] });

const playfair = Playfair_Display({ subsets: ["latin"], preload: false, display: "swap", variable: "--font-playfair" });
const lora = Lora({ subsets: ["latin"], preload: false, display: "swap", variable: "--font-lora" });
const dmserif = DM_Serif_Display({ subsets: ["latin"], preload: false, display: "swap", weight: "400", variable: "--font-dmserif" });
const abril = Abril_Fatface({ subsets: ["latin"], preload: false, display: "swap", weight: "400", variable: "--font-abril" });
const montserrat = Montserrat({ subsets: ["latin"], preload: false, display: "swap", variable: "--font-montserrat" });
const poppins = Poppins({ subsets: ["latin"], preload: false, display: "swap", weight: ["400", "600", "700"], variable: "--font-poppins" });
const nunito = Nunito({ subsets: ["latin"], preload: false, display: "swap", variable: "--font-nunito" });
const spacegrotesk = Space_Grotesk({ subsets: ["latin"], preload: false, display: "swap", variable: "--font-spacegrotesk" });
const baloo = Baloo_2({ subsets: ["latin"], preload: false, display: "swap", variable: "--font-baloo" });
const righteous = Righteous({ subsets: ["latin"], preload: false, display: "swap", weight: "400", variable: "--font-righteous" });
const bebas = Bebas_Neue({ subsets: ["latin"], preload: false, display: "swap", weight: "400", variable: "--font-bebas" });
const pacifico = Pacifico({ subsets: ["latin"], preload: false, display: "swap", weight: "400", variable: "--font-pacifico" });
const lobster = Lobster({ subsets: ["latin"], preload: false, display: "swap", weight: "400", variable: "--font-lobster" });
const caveat = Caveat({ subsets: ["latin"], preload: false, display: "swap", variable: "--font-caveat" });

/** Clases para <html> que definen todas las variables --font-*. */
export const fontVariables = [
  fraunces,
  hanken,
  jetbrains,
  playfair,
  lora,
  dmserif,
  abril,
  montserrat,
  poppins,
  nunito,
  spacegrotesk,
  baloo,
  righteous,
  bebas,
  pacifico,
  lobster,
  caveat,
]
  .map((f) => f.variable)
  .join(" ");
