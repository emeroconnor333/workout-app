import "@fontsource-variable/manrope";
import "@fontsource/barlow-condensed/latin-700.css";
import "./globals.css";
export const metadata = {
  title: "Repday — Workout log",
  description: "Your strength training plan and workout log.",
  manifest: "/manifest.webmanifest",
  icons: { apple: "/icon-180.png", icon: "/icon-192.png" },
  appleWebApp: { capable: true, title: "Repday" },
};
export const viewport = { themeColor: "#101111", viewportFit: "cover" };
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
