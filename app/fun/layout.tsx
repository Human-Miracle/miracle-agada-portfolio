import type { Metadata } from "next";

// The Fun page is hidden: no links point to it and search engines skip it.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function FunLayout({ children }: { children: React.ReactNode }) {
  return children;
}
