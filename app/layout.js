import { Poppins, Inter } from "next/font/google";
import "./globals.css";
import BottomNav from "@/components/BottomNav";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-poppins",
});
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata = {
  title: "SaveBite",
  description: "Save Food, Save Earth — Aplikasi Penyelamatan Makanan Berbasis Komunitas",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={`${poppins.variable} ${inter.variable}`}>
      <body className="bg-cream font-sans text-ink antialiased">
        <div className="mx-auto min-h-screen max-w-md pb-20">{children}</div>
        <BottomNav />
      </body>
    </html>
  );
}
