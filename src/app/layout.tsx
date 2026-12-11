import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Nationwide Limited.lk | Shop Smart. Live Better.",
  description: "Discover great finds across home, lifestyle, fashion and more at Nationwide Limited.lk.",
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
