import type { Metadata, Viewport } from "next";
import "@fontsource/barlow-condensed/latin-500.css";
import "@fontsource/barlow-condensed/latin-600.css";
import "@fontsource/barlow-condensed/latin-700.css";
import "@fontsource/figtree/latin-400.css";
import "@fontsource/figtree/latin-500.css";
import "@fontsource/figtree/latin-600.css";
import "@fontsource/figtree/latin-700.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Engine Journal",
  description: "Daily works and troubleshooting ideas for marine engineers.",
  applicationName: "Engine Journal",
  appleWebApp: { capable: true, title: "Engine Journal", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#0a3a4a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
