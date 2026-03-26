import type { Metadata } from "next";
import "./globals.css";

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
      <body>{children}</body>
    </html>
  );
}
