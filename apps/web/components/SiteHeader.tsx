import Link from "next/link";

const links = [
  ["/", "Create"],
  ["/templates", "Templates"],
  ["/about", "About"],
];

export function SiteHeader() {
  return (
    <header className="border-b border-white/10 bg-[#06111a]/80 backdrop-blur">
      <div className="mx-auto flex h-[72px] w-full max-w-6xl items-center justify-between gap-4 px-4">
        <Link href="/" className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl border border-[#70e2d2]/50 text-sm font-bold text-[#70e2d2]">
            Rm
          </span>
          <span>
            <span className="block text-[10px] uppercase tracking-[0.16em] text-[#70e2d2]">Free AI video</span>
            <strong className="block text-sm">ReelMint</strong>
          </span>
        </Link>
        <nav className="flex items-center gap-4 text-sm text-[#d5e4ee]">
          {links.map(([href, label]) => (
            <Link key={href} href={href} className="hover:text-[#70e2d2]">
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
