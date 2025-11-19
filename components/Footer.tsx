export function Footer() {
  return (
    <footer className="mt-24 border-t border-white/10">
      <div className="container-max py-10 text-sm text-white/60 flex items-center justify-between">
        <p>? {new Date().getFullYear()} Finbridge</p>
        <p className="hidden sm:block">Built with Next.js ? Tailwind ? Motion</p>
      </div>
    </footer>
  );
}

