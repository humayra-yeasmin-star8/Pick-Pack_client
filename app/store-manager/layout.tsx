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
    <div className="min-h-screen bg-slate-50">
      <StoreManagerShell />
      <main className="ml-64 min-h-screen p-6">{children}</main>
    </div>
  );
}