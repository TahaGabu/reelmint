import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-white/10 px-4 py-8 text-sm text-[#91a9ba]">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap gap-x-5 gap-y-2">
        <Link href="/privacy-policy">Privacy</Link>
        <Link href="/terms">Terms</Link>
        <Link href="/about">About</Link>
        <Link href="/contact">Contact</Link>
        <span>Web and Android share one Replicate video server.</span>
      </div>
    </footer>
  );
}
