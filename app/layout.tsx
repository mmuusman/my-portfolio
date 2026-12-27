import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { SmoothScroll } from "@/components/providers/smooth-scroll";
import { Footer } from "@/components/site/footer";
import { Navbar } from "@/components/site/navbar";
import { Overlays } from "@/components/site/overlays";
import { Preferences } from "@/components/site/preferences";
import { WorldCanvas } from "@/components/world/world-canvas";
import { profile } from "@/data/profile";
import { allPreviews } from "@/lib/previews";
import { themeInitScript } from "@/lib/theme-script";
import "./globals.css";

// Self-hosted fonts (SIL Open Font License): no network request at build time.
const geistSans = localFont({ src: "./fonts/Geist-Latin.woff2", variable: "--font-geist-sans", weight: "400 700", display: "swap" });
const geistMono = localFont({ src: "./fonts/GeistMono-Latin.woff2", variable: "--font-geist-mono", weight: "400 600", display: "swap", preload: false });
const archivo = localFont({
  src: "./fonts/Archivo-Display.woff2",
  variable: "--font-archivo",
  weight: "500 750",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "106% 112%" }],
});

const title = `${profile.name} — ${profile.positioning}`;
const description =
  "Full stack developer and AI integrator in Islamabad, Pakistan. Explore projects, system architectures and an engineering lab built with React, Next.js, Node.js, Three.js and LLM APIs.";

export const metadata: Metadata = {
  metadataBase: new URL(profile.siteUrl),
  title: { default: title, template: `%s — ${profile.name}` },
  description,
  applicationName: `${profile.name} — Portfolio`,
  keywords: [
    profile.name,
    "Software Engineer",
    "Full Stack Developer",
    "AI Integration",
    "React.js",
    "Next.js",
    "Node.js",
    "TypeScript",
    "LLM API integration",
    "RAG",
    "Islamabad",
    "Pakistan",
  ],
  authors: [{ name: profile.name, url: profile.siteUrl }],
  creator: profile.name,
  alternates: { canonical: "/" },
  openGraph: { title, description, url: "/", siteName: `${profile.name} — Portfolio`, locale: "en_US", type: "website" },
  twitter: { card: "summary_large_image", title, description },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#eceff4" },
    { media: "(prefers-color-scheme: dark)", color: "#07090f" },
  ],
  colorScheme: "light dark",
  viewportFit: "cover",
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: profile.title,
  url: profile.siteUrl,
  image: `${profile.siteUrl}/profile.jpg`,
  email: `mailto:${profile.email}`,
  address: { "@type": "PostalAddress", addressLocality: "Islamabad", addressCountry: "PK" },
  sameAs: [profile.github, profile.linkedin],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable} ${archivo.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[130] focus:rounded-lg focus:bg-accent focus:px-5 focus:py-2.5 focus:font-medium focus:text-on-accent">
          Skip to content
        </a>
        <Preferences />
        <WorldCanvas />
        <SmoothScroll>
          <Navbar />
          <div className="page relative z-10">
            {children}
            <Footer />
          </div>
          <Overlays previews={allPreviews()} />
        </SmoothScroll>
      </body>
    </html>
  );
}
