import Link from "next/link";
import { EMAIL, KAYKAV_ACADEMY, LOCATION, TOPTAL } from "@/lib/contact";
import "./Footer.css";

type Item = { label: string; href: string };

const COLUMNS: { title: string; items: Item[] }[] = [
  {
    title: "WORK/",
    items: [
      { label: "Case studies", href: "/#work" },
      { label: "Archive", href: "/fun" },
      { label: "Method", href: "/about#method" },
    ],
  },
  {
    title: "TEACHING/",
    items: [
      { label: "Method", href: "/about#teaching" },
      { label: "KayKav Academy", href: KAYKAV_ACADEMY },
      { label: "Speaking", href: "/#connect" },
    ],
  },
  {
    title: "ABOUT/",
    items: [
      { label: "About", href: "/about" },
      { label: "Contact", href: "/#connect" },
    ],
  },
  {
    title: "CONNECT/",
    items: [
      { label: "Email", href: `mailto:${EMAIL}` },
      { label: "Toptal", href: TOPTAL },
    ],
  },
];

function FooterLink({ label, href }: Item) {
  if (href.startsWith("/")) {
    return (
      <Link className="ft-link" href={href}>
        {label}
      </Link>
    );
  }
  const external = href.startsWith("http");
  return (
    <a
      className="ft-link"
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {label}
    </a>
  );
}

export default function Footer() {
  return (
    <footer className="ft">
      <div className="ft-inner">
        <span className="ft-cross" aria-hidden="true" />
        <div className="ft-cols">
          {COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title.replace("/", "")}>
              <p className="ft-head">{col.title}</p>
              <ul>
                {col.items.map((item) => (
                  <li key={item.label + item.href}>
                    <span className="ft-tree" aria-hidden="true">
                      └─
                    </span>
                    <FooterLink {...item} />
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>
      <div className="ft-bar">
        <p>
          © {new Date().getFullYear()} Miracle Agada · {LOCATION}
        </p>
      </div>
    </footer>
  );
}
