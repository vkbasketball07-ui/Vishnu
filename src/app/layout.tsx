import type { Metadata } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "PulsePlan",
  description: "AI workout planning with safety-first onboarding and structured workout logging."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <SiteHeader />
        <main className="shell">{children}</main>
        <div className="shell footer-note">
          PulsePlan is educational fitness software and not a substitute for medical advice.
        </div>
      </body>
    </html>
  );
}
