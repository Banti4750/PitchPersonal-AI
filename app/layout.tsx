import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PitchPersonal — cold emails that don't sound cold",
  description:
    "Paste a LinkedIn URL. Get 5 hyper-personalized openers in 10 seconds.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-background font-sans">{children}</body>
    </html>
  );
}
