import { notFound } from "next/navigation";
import { getPage, type Section } from "@/lib/content";
import { AnimatedSection } from "@/components/AnimatedSection";

type Props = {
  params: { locale: string; slug?: string[] };
};

export const dynamic = "force-dynamic";

export default function Page({ params }: Props) {
  const locale = params.locale;
  const path = "/" + (params.slug?.join("/") ?? "");
  const page = getPage(locale, path) ?? (path === "/" ? getPage(locale, "/") : null);
  if (!page) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <header className="text-center py-8">
        <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-white">{page.title}</h1>
        {page.description ? (
          <p className="mt-4 text-white/70 max-w-2xl mx-auto">{page.description}</p>
        ) : null}
      </header>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {page.sections?.map((section: Section, idx: number) => (
          <AnimatedSection key={idx} section={section} />
        ))}
      </div>
      {page.sourceUrl ? (
        <p className="text-xs text-white/40 text-center">
          Source: <a className="underline hover:text-white/60" href={page.sourceUrl}>{page.sourceUrl}</a>
        </p>
      ) : null}
    </div>
  );
}

