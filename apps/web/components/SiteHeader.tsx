"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Icon } from "@/components/Icon";

const links = [
  ["/", "Create"],
  ["/library", "Library"],
  ["/templates", "Templates"],
];

export function SiteHeader() {
  const path = usePathname();
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link href="/" className="brand" aria-label="AI Video Generator home">
          <span className="brand-mark" aria-hidden="true">
            <span className="brand-iris" />
          </span>
          <span className="brand-name">AI Video Generator</span>
        </Link>
        <nav aria-label="Main" className="nav">
          {links.map(([href, label]) => (
            <Link key={href} href={href} className="nav-link" aria-current={path === href ? "page" : undefined}>
              {label}
            </Link>
          ))}
        </nav>
        <Link href="/" className="btn btn-primary btn-sm header-cta">
          <Icon name="sparkles" size={14} />
          <span>New clip</span>
        </Link>
      </div>
    </header>
  );
}
