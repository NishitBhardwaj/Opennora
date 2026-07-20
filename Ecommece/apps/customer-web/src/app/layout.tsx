import type { Metadata } from "next";
import { ThemeProvider } from "@openora/ui/theme";
import "./globals.css";

export const metadata: Metadata = {
  title: "Openora — Multi-Vendor Marketplace",
  description: "Buy from thousands of sellers in one place.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
