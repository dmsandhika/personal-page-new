import type { Metadata } from "next";
import { Pixelify_Sans, Figtree, JetBrains_Mono } from "next/font/google";
import { cookies } from "next/headers";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next";
import { ThemeProvider } from "@/components/theme-provider";
import { SplashScreen } from "@/components/splash-screen";
import { AuroraBackground } from "@/components/aurora-background";
import { Toaster } from "@/components/ui/sonner";
import { LocaleProvider, LOCALE_COOKIE } from "@/lib/i18n/locale-context";
import type { Locale } from "@/lib/i18n/dictionaries";
import { siteUrl } from "@/lib/site";
import "./globals.css";

// Tema Google-soft: Pixelify Sans hanya untuk judul (sentuhan pixel halus),
// Figtree untuk teks bacaan, JetBrains Mono untuk label kecil.
const pixelify = Pixelify_Sans({
  variable: "--font-pixelify",
  subsets: ["latin"],
  display: "swap",
});

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Personal Page",
  description: "Personal page & portfolio",
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    // Favicon adaptif: versi yang cocok dengan tema browser (light/dark).
    icon: [
      { url: "/assets/logo/Logo_bg_light.png", media: "(prefers-color-scheme: light)" },
      { url: "/assets/logo/Logo_bg_dark.png", media: "(prefers-color-scheme: dark)" },
    ],
    apple: "/assets/logo/Logo_bg_light.png",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const initialLocale = (cookieStore.get(LOCALE_COOKIE)?.value as Locale) || "id";

  return (
    <html
      lang={initialLocale}
      dir={initialLocale === "ar" ? "rtl" : "ltr"}
      className={`${pixelify.variable} ${figtree.variable} ${jetbrains.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
          <SplashScreen />
          <AuroraBackground />
          <LocaleProvider initialLocale={initialLocale}>{children}</LocaleProvider>
          <Toaster />
        </ThemeProvider>
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  );
}
