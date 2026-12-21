import type { Metadata } from "next"
import { Inter } from "next/font/google"

import { Navbar } from "@/components/navigation/nav-bar"
import { ThemeProvider } from "@/components/theme/theme-provider"

import { cn } from "@/lib/utils"
import { siteConfig } from "@/config/site"

const inter = Inter({ subsets: ["latin"] })
import "./globals.css"

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: "WillemSleegers.com",
  description: siteConfig.description,
  openGraph: {
    type: "website",
    siteName: "WillemSleegers.com",
    title: "WillemSleegers.com",
    description: siteConfig.description,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
  },
  alternates: {
    types: {
      "application/rss+xml": [{ url: "/feed.xml", title: "WillemSleegers.com" }],
    },
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={cn(inter.className, "antialiased flex flex-col min-h-dvh")}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <Navbar />
          <div className="grow">{children}</div>
        </ThemeProvider>
      </body>
    </html>
  )
}
