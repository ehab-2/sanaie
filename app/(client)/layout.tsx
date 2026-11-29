import Footer from "@/components/common/client/Footer";
import Navbar from "@/components/common/client/Navbar";

function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="mx-auto flex w-full max-w-350 flex-1 flex-col">
        {children}
      </main>
      <Footer />
    </div>
  );
}

export default AppLayout;
