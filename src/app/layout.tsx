import type { Metadata, Viewport } from "next";
import { Open_Sans, Josefin_Sans } from "next/font/google";
import "./globals.css";

const openSans = Open_Sans({
  variable: "--font-open-sans",
  subsets: ["latin"],
  weight: ["300","400","600","700","800"],
});

const josefinSans = Josefin_Sans({
  variable: "--font-josefin-sans",
  subsets: ["latin"],
  weight: ["300","400","600","700"],
});

export const metadata: Metadata = {
  title: "Top Tracks Helper",
  description: "Discover your top tracks from your Spotify listening history",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${openSans.variable} ${josefinSans.variable}`}>
        {children}
      </body>
    </html>
  );
}
