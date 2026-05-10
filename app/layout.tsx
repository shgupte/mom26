import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mom's Living Garden",
  description: "A garden of memories, grown with love.",
  openGraph: {
    title: "Mom's Living Garden",
    description: "A garden of memories, grown with love.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
