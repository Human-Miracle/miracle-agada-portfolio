import Link from "next/link";
import { EMAIL, JOIN_COHORT, PARTNER, TOPTAL } from "@/lib/contact";
import { instrumentSerif } from "@/lib/serifFont";
import FooterClock from "./FooterClock";
import "./Footer.css";

type Item = { label: string; href: string };

const COLUMNS: { title: string; items: Item[] }[] = [
  {
    title: "WORK/",
    items: [
      { label: "Case studies", href: "/#work" },
      { label: "Method", href: "/about#method" },
    ],
  },
  {
    title: "TEACHING/",
    items: [
      { label: "Method", href: "/about#teaching" },
      { label: "Join Cohort", href: JOIN_COHORT },
      { label: "Partner", href: PARTNER },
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

/**
 * Closing footer: a slow glow in the hero's slate palette, a big sign-off,
 * the site's link columns and a Kaduna clock.
 */
export default function Footer() {
  return (
    <footer className={`ft ${instrumentSerif.variable}`} id="contact">
      <div className="ft-glow" aria-hidden="true" />
      <p className="ft-kicker">[ Contact ]</p>
      <p className="ft-big">
        Let&apos;s make
        <br />
        something <em>good</em>
      </p>
      <div className="ft-bottom">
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
        <div className="ft-row">
          <span className="ft-meta">
            <span>© {new Date().getFullYear()} Miracle Agada</span>
            <span className="ft-sep" aria-hidden="true">
              {" · "}
            </span>
            <span>
              Kaduna, Nigeria · <FooterClock /> WAT
            </span>
          </span>
          <a className="ft-toptal" href={TOPTAL} target="_blank" rel="noopener noreferrer">
            Toptal ↗
          </a>
        </div>
      </div>
    </footer>
  );
}
