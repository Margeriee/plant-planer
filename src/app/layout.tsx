import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Plant Manager",
  description: "Zarządzaj roślinami w swoim mieszkaniu",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pl">
      <body className="bg-stone-100 text-stone-900 antialiased">
        <Navbar />
        {children}
      </body>
    </html>
  );
}
