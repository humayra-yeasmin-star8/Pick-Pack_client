import "./globals.css";
import { StoreManagerShell } from "@/components/store-manager/store-manager-shell";

export const metadata = {
  title: "Pick&Pack - Store Manager",
  description: "Store Manager Dashboard",
};

export default function StoreManagerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-slate-50 min-h-screen">
        <StoreManagerShell />
        <main className="ml-64 p-6 min-h-screen">
          {children}
        </main>
      </body>
    </html>
  );
}