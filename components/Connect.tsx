import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { EMAIL, JOIN_COHORT, LOCATION, PARTNER, TOPTAL } from "@/lib/contact";
import { instrumentSerif } from "@/lib/serifFont";
import "./Connect.css";

const TILES: { label: string; href: string; external?: boolean }[] = [
  { label: "Case studies", href: "/#work" },
  { label: "Join Cohort", href: JOIN_COHORT, external: true },
  { label: "Partner", href: PARTNER, external: true },
];

/** "Connect with me": availability, the Toptal badge and three quick links. */
export default function Connect() {
  return (
    <section id="connect" className={`cn ${instrumentSerif.variable}`} aria-labelledby="cn-title">
      <h2 id="cn-title" className="cn-title">
        Connect <br />
        with me
      </h2>

      <div className="cn-grid">
        <div className="cn-card cn-avail">
          <i className="cn-mark l" aria-hidden="true" />
          <i className="cn-mark r" aria-hidden="true" />
          <p className="cn-label">Availability</p>
          <p className="cn-text">
            Based in {LOCATION}. Working globally, with flexibility across European and US time
            zones.
          </p>
          <p className="cn-text">
            Open to meaningful opportunities in AI, technology and product — from building and
            leading ambitious products to strategic advisory, fractional leadership and
            partnerships.
          </p>
          <p className="cn-text">
            Available for remote engagements, select collaborations and relocation for the right
            opportunity.
          </p>
          <a className="cn-email" href={`mailto:${EMAIL}`}>
            {EMAIL} <ArrowRight size={16} strokeWidth={1.6} aria-hidden="true" />
          </a>
        </div>

        <div className="cn-card cn-vetted">
          <i className="cn-mark l" aria-hidden="true" />
          <i className="cn-mark r" aria-hidden="true" />
          <p className="cn-label">Vetted</p>
          <div className="cn-badge">
            <div className="cn-hex">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/connect/stars.svg" alt="" width={64} height={18} />
              <p className="cn-top">TOP 3% TALENT</p>
              <span className="cn-rule" aria-hidden="true" />
              <span className="cn-by">Vetted by</span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/connect/toptal.svg" alt="Toptal" width={100} height={28} />
              <a className="cn-hire" href={TOPTAL} target="_blank" rel="noopener noreferrer">
                Hire me
              </a>
            </div>
          </div>
          <p className="cn-note">Independently screened. The top 3% is Toptal&apos;s number, not mine.</p>
        </div>

        <ul className="cn-tiles">
          {TILES.map((t) => (
            <li key={t.label}>
              {t.external ? (
                <a
                  className="cn-tile"
                  href={t.href}
                  {...(t.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                >
                  <span>{t.label}</span>
                  <ArrowUpRight size={22} strokeWidth={1.4} aria-hidden="true" />
                </a>
              ) : (
                <Link className="cn-tile" href={t.href}>
                  <span>{t.label}</span>
                  <ArrowUpRight size={22} strokeWidth={1.4} aria-hidden="true" />
                </Link>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
