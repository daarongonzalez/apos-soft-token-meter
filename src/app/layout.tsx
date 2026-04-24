import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "Apostrophe Token Meter",
  description: "Measure AI token usage, cost, and compare spend to final outputs.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[var(--paper)] text-[var(--fg)] font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
