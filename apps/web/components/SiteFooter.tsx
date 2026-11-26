import Link from "next/link";

const groups = [
  {
    title: "Product",
    links: [
      ["/", "Create"],
      ["/library", "Library"],
      ["/templates", "Templates"],
      ["/about", "About"],
    ],
  },
  {
    title: "Help",
    links: [
      ["/contact", "Support"],
      ["/content-guidelines", "Content guidelines"],
    ],
  },
  {
    title: "Legal",
    links: [
      ["/privacy-policy", "Privacy Policy"],
      ["/terms", "Terms of Use"],
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div>
          <p className="brand-name">AI Video Generator</p>
          <p className="muted mt-2 max-w-xs text-sm">Free AI video generator. A 5-second clip from a sentence. Every clip is AI-generated.</p>
        </div>
        {groups.map((group) => (
          <nav key={group.title} aria-label={group.title}>
            <p className="eyebrow">{group.title}</p>
            <ul>
              {group.links.map(([href, label]) => (
                <li key={href}>
                  <Link href={href}>{label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <p className="site-footer-base">© {new Date().getFullYear()} AI Video Generator</p>
    </footer>
  );
}
