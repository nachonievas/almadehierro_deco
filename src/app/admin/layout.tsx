import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Panel · Alma de Hierro Deco",
  robots: { index: false, follow: false },
};

export default function AdminRoot({ children }: LayoutProps<"/admin">) {
  return <div className="min-h-full flex-1 bg-ceniza text-hierro">{children}</div>;
}
