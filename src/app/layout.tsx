import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { ScreenChangeListener } from "@/components/screen-transition";
import { WalletProvider } from "@/components/wallet";
import "./globals.css";

export const metadata: Metadata = {
  title: "Wallet Finance",
  description: "Spending, bills and payment methods in one place",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2f2f7" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="bg-ground antialiased">
      <body className="font-sans text-body text-label">
        <Suspense><ScreenChangeListener /></Suspense>
        <WalletProvider>
          <main className="mx-auto min-h-dvh max-w-column px-4 pb-30">{children}</main>
        </WalletProvider>
      </body>
    </html>
  );
}
