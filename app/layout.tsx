import type { Metadata, Viewport } from "next";
import "./globals.css";
import {
  geistSans,
  geistMono,
  crimsonPro,
  crimsonProItalic,
  tiemposText,
  pasticheGrotesque,
} from "./fonts";
import CustomCursor from "@/components/CustomCursor";
import { ChatProvider } from "@/components/ChatProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  metadataBase: new URL("https://miracle-agada-portfolio.vercel.app"),
  title: "Miracle Agada | Product Designer + Engineer",
  description:
    "I'm Miracle, a product builder who loves bringing ideas to life with design + code.",
  authors: [{ name: "Miracle Agada" }],
  keywords: [
    "product design",
    "software engineering",
    "portfolio",
    "Miracle Agada",
    "UX design",
    "frontend development",
  ],
  creator: "Miracle Agada",
  publisher: "Miracle Agada",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: { google: "your-google-verification-code" },
  manifest: "/manifest.json",
  openGraph: {
    title: "Miracle Agada | Product Designer + Engineer",
    description: "I'm Miracle, a product designer who engineers.",
    url: "https://miracle-agada-portfolio.vercel.app",
    siteName: "Miracle Agada | Product Designer & Engineer",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Miracle Agada - Product Designer & Engineer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Miracle Agada | Product Designer & Engineer",
    description:
      "I'm Miracle, a product builder who loves bringing ideas to life with design + code.",
    images: ["/og-image.png"],
  },
  icons: {
    icon: [{ url: "/favicon.ico", sizes: "16x16", type: "image/x-icon" }],
    apple: [{ url: "/favicon.ico", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0a0e13",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Apply a saved light theme before first paint (dark is the default). */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(localStorage.getItem('theme')==='light')document.documentElement.dataset.theme='light'}catch(e){}",
          }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${crimsonPro.variable} ${crimsonProItalic.variable} ${tiemposText.variable} ${pasticheGrotesque.variable} antialiased custom-cursor custom-pointer font-[family-name:var(--font-geist-sans)]`}
      >
        <CustomCursor />
        <ChatProvider>
          <div className="min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </ChatProvider>
      </body>
    </html>
  );
}
