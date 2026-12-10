import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Forma | Project board",
  description: "A little clarity for your next big idea. A simple five-column project board.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
