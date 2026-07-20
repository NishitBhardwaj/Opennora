import type { Metadata } from "next";
import { ThemeProvider } from "@openora/ui/theme";
import "./globals.css";

export const metadata: Metadata = {
  title: "Openora Seller Dashboard",
  description: "Manage your Openora store",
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
