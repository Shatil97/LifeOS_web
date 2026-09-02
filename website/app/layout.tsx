import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter, DM_Sans } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { ConvexClientProvider } from "@/components/providers/convex-client-provider";
import { AuthGuard } from "@/components/providers/auth-guard";
import { FocusProvider } from "@/contexts/FocusContext";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "LifeOS",
  description: "Personal Operating System for Tasks, Habits, Projects & Focus",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "dark h-full",
        "antialiased",
        geistSans.variable,
        geistMono.variable,
        dmSans.variable,
        "font-sans",
        inter.variable
      )}
    >
      <body suppressHydrationWarning className="min-h-full flex flex-col">
        <ConvexClientProvider>
          <AuthGuard>
            <FocusProvider>{children}</FocusProvider>
          </AuthGuard>
        </ConvexClientProvider>
      </body>
    </html>
  );
}
