import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/inter";
import "./globals.css";
export const metadata: Metadata = {
  title: "LocalReach — Every scan, a connection",
  description: "Your dynamic QR workspace. Manage clients, connect offline campaigns, and track every scan in real time. By Custom Logic Innovation.",
};
export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
