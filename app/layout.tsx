import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SmartDine | Khaing Thazin",
  description:
    "Customer ordering, staff operations, and restaurant administration for Khaing Thazin.",
};


export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
