import { Poppins, Inter } from "next/font/google";
import "./globals.css";

const poppins = Poppins({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-poppins" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata = { title: "SaveBite", description: "Save Food, Save Earth" };

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={`${poppins.variable} ${inter.variable}`}>
      <body className="bg-cream font-sans text-ink antialiased">
        <div className="mx-auto min-h-screen max-w-md pb-20">{children}</div>
      </body>
    </html>
  );
}