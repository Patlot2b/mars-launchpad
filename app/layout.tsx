import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mars Launchpad | GIWA Sepolia",
  description: "Launch and explore tokens on GIWA Sepolia with Ammora.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}