import "@fontsource-variable/manrope";
import "@fontsource/racing-sans-one/latin-400.css";
import "./globals.css";
export const metadata = {
  title: "Workout Tracker",
  description: "See your workout and mark it as done.",
  manifest: "/manifest.webmanifest",
  icons: { apple: "/icon-180.png", icon: "/icon-192.png" },
  appleWebApp: { capable: true, title: "Workout Tracker" },
};
export const viewport = { themeColor: "#ffdaef", viewportFit: "cover" };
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
