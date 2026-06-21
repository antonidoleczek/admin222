import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Strona z panelem admina",
  description: "Podstawowa strona Next.js z panelem administracyjnym"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pl">
      <body>{children}</body>
    </html>
  );
}
