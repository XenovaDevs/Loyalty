import type { Metadata } from "next";
import "./globals.css";
import { fontVariables } from "./fonts";

export const metadata: Metadata = {
  title: "Loyalty — fidelización",
  description:
    "Tarjetas de fidelización con alma de papel. Sumá sellos, volvé por tu premio.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${fontVariables} h-full antialiased`}
    >
      <body className="relative min-h-full">{children}</body>
    </html>
  );
}
