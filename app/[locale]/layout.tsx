import type { ReactNode } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function LocaleLayout({
  children,
  params
}: {
  children: ReactNode;
  params: { locale: string };
}) {
  const { locale } = params;
  return (
    <html lang={locale}>
      <body className="bg-grid-radial min-h-screen">
        <Navbar locale={locale} />
        <main className="container-max pt-10">{children}</main>
        <Footer />
      </body>
    </html>
  );
}

