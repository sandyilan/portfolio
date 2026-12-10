import type { Metadata } from "next";
import { Inter, Space_Grotesk, Instrument_Serif, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/ThemeProvider";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-name",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "Sabarish Sandilyan | AI & Software Engineer",
  description:
    "AI systems, full-stack platforms, and cloud infrastructure. Portfolio, selected work, GitHub activity, and resume.",
  authors: [{ name: "Sabarish Sandilyan" }],
  keywords: [
    "Sabarish Sandilyan",
    "sandyilan",
    "AI Engineer",
    "Software Engineer",
    "VIT-AP",
    "Portfolio",
  ],
  openGraph: {
    title: "Sabarish Sandilyan | AI & Software Engineer",
    description:
      "AI systems, full-stack platforms, and cloud infrastructure. Portfolio, selected work, GitHub activity, and resume.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    creator: "@sandyilan",
    title: "Sabarish Sandilyan | AI & Software Engineer",
    description:
      "AI systems, full-stack platforms, and cloud infrastructure. Portfolio, selected work, GitHub activity, and resume.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="antialiased dark"
      suppressHydrationWarning
      style={{
        backgroundColor: "hsl(var(--background))",
      }}
    >
      <body
        className={`${inter.className} ${spaceGrotesk.variable} ${instrumentSerif.variable} ${geistMono.variable} min-h-screen bg-background m-0 p-0 overflow-x-hidden`}
      >
        <ThemeProvider>
          <div className="min-h-screen text-foreground text-base leading-relaxed">
            {children}
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
