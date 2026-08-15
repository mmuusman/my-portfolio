import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AiChatbot } from "@/components/ai-chatbot";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Mian Muhammad Usman — Full Stack Web Developer",
  description:
    "Portfolio of Mian Muhammad Usman, a Full Stack Web Developer building fast, accessible, and delightful web experiences with React, Next.js, Tailwind CSS, and Node.js.",
  keywords: [
    "Mian Muhammad Usman",
    "Full Stack Web Developer",
    "Web Developer",
    "React",
    "Next.js",
    "Node.js",
    "Portfolio",
  ],
  authors: [{ name: "Mian Muhammad Usman" }],
  openGraph: {
    title: "Mian Muhammad Usman — Full Stack Web Developer",
    description:
      "Building fast, accessible, and delightful web experiences with React, Next.js, Tailwind CSS, and Node.js.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#08080b",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased bg-background`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        {children}
        <AiChatbot />
      </body>
    </html>
  );
}
