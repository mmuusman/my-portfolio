import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { AiChatbot } from "@/components/ai-chatbot";
import { SmoothScroll } from "@/components/providers/smooth-scroll";
import { profile } from "@/data/profile";
import "./globals.css";

// Self-hosted Geist (SIL Open Font License) — no network request at build time.
const geistSans = localFont({
  src: "./fonts/Geist-Variable.woff2",
  variable: "--font-geist-sans",
  weight: "100 900",
  display: "swap",
});
const geistMono = localFont({
  src: "./fonts/GeistMono-Variable.woff2",
  variable: "--font-geist-mono",
  weight: "100 900",
  display: "swap",
});

const instrumentSerif = localFont({
  src: "./fonts/InstrumentSerif-Italic.woff2",
  variable: "--font-instrument",
  weight: "400",
  style: "italic",
  display: "swap",
});

const title = `${profile.name} — Full Stack Developer & AI Integrator`;
const description =
  "Full Stack Developer and AI Integrator in Islamabad, Pakistan. I build modern web and mobile applications, backend systems, and practical AI-powered features with React, Next.js, Node.js and LLM APIs.";

export const metadata: Metadata = {
  metadataBase: new URL(profile.siteUrl),
  title,
  description,
  applicationName: `${profile.name} — Portfolio`,
  keywords: [
    profile.name,
    "Full Stack Developer",
    "AI Integrator",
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
  openGraph: {
    title,
    description,
    url: "/",
    siteName: `${profile.name} — Portfolio`,
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f7fb" },
    { media: "(prefers-color-scheme: dark)", color: "#05070d" },
  ],
  colorScheme: "light dark",
};

const themeInitScript = `try{var s=localStorage.getItem("color-scheme");var m=document.querySelector('meta[name="color-scheme"]');if(s==="light"||s==="dark"){if(m)m.setAttribute("content",s);document.documentElement.dataset.theme=s;}else{if(m)m.setAttribute("content","light dark");delete document.documentElement.dataset.theme;}}catch(e){}`;

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: "Full Stack Developer | AI Integrator",
  url: profile.siteUrl,
  email: `mailto:${profile.email}`,
  address: { "@type": "PostalAddress", addressLocality: "Islamabad", addressCountry: "PK" },
  sameAs: [profile.github, profile.linkedin],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable} bg-background antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full bg-background text-foreground transition-colors duration-300">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
        <noscript>
          <style>{`[data-reveal]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        <SmoothScroll>
          {children}
          <AiChatbot />
        </SmoothScroll>
      </body>
    </html>
  );
}
