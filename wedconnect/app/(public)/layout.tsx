import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { VisitorReset } from "@/components/VisitorReset";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip">
      <VisitorReset />
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
