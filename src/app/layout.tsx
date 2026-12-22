import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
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
  metadataBase: new URL("https://smratlas.com"),
  verification: { google: "I54K2uxrZRvERLESgEwc3N5ObRBtEZHghBIgjrgMejo" },
  alternates: { types: { "application/rss+xml": [{ url: "/rss.xml", title: "SMR Atlas — Updates" }] } },
  title: {
    default: "SMR Atlas — Global Small Modular Reactor Intelligence",
    template: "%s · SMR Atlas",
  },
  description:
    "Track every small modular reactor project worldwide: interactive map, project database, reactor designs, companies and policy — sourced from IAEA, NRC and national regulators.",
};

/** Applies saved theme (or OS preference) before first paint — no flash. */
const themeScript = `(function(){try{var t=localStorage.getItem("theme");if(!t)t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-full flex-col">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
