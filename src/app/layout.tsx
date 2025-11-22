import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";

const interSans = Inter({
  variable: "--font-inter-sans",
  subsets: ["latin"],
});

const interMono = JetBrains_Mono({
  variable: "--font-inter-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Soputly - Personalized Gifts for Children",
  description: "Create magical, personalized gifts for the kids in your life. Custom stories, artwork, and more!",
  keywords: "personalized gifts, kids gifts, custom stories, children's artwork, personalized toys",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const themeColor = "#ff6b6b";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5" />
        <meta name="theme-color" content="#ff6b6b" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body
        className={`${interSans.variable} ${interMono.variable} antialiased min-h-screen bg-pink-50 dark:from-gray-900 dark:to-gray-800`}
      >
        <Header />
        <div className="relative min-h-screen">
          {children}
        </div>
      </body>
    </html>
  );
}
