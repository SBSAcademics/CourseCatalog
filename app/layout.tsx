import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Student Progress Admin",
  description: "School administrator dashboard for student progress"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-grid">{children}</body>
    </html>
  );
}
