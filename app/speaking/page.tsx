import type { Metadata } from "next";
import Image from "next/image";
import { EMAIL, JOIN_COHORT, PARTNER } from "@/lib/contact";
import { instrumentSerif } from "@/lib/serifFont";
import { Gates, Reveal, SpeakingArt } from "@/components/SpeakingArt";
import "./speaking.css";

export const metadata: Metadata = {
  title: "Speaking | Miracle Agada",
  description:
    "Talks, panels and workshops on building and shipping with AI agents, designing for constrained infrastructure, and the path from design into engineering.",
};

const INVITE = `mailto:${EMAIL}?subject=${encodeURIComponent("Speaking invitation")}`;

const STATS = [
  { n: "5,712+", l: "people trained through talks and workshops" },
  { n: "150", l: "students across the KayKav cohorts" },
  { n: "1,000+", l: "students learning to solve problems with AI" },
  { n: "70+", l: "live products across the cohorts" },
  { n: "7", l: "countries, across 3 continents" },
];

const TOPICS = [
  {
    art: "agents",
    alt: "A planner card and an executor card passing one spec file between them.",
    title: "Building and shipping with AI agents",
    body: "The two-agent method (gstack, ProjectPort, the Agent PRD and the prompt pack) and what it shipped before anyone was charged for it.",
  },
  {
    art: "phone",
    alt: "A feature phone dialling a USSD menu, beside a signal meter with one bar and the figure 26%.",
    title: "Designing for constrained infrastructure",
    body: "USSD registration when only 26% of people are on mobile internet. Voice-only sign-in with a phone OTP, for a 70-year-old on a mid-range Android.",
  },
  {
    art: "pen-to-code",
    alt: "A pencil line on paper that ends in a code bracket.",
    title: "The path from design into engineering",
    body: "Twelve years in design and product, and what it takes to start shipping the whole stack.",
  },
];

const STEPS = [
  { k: "Test", p: "StudioOS", body: "Built alone. The first run of the two-agent workflow, and where the method’s mistakes were made.", status: "Live, serving real families" },
  { k: "Confirm", p: "TailorTab", body: "Co-built with my co-founder Mudia on the same method, with StudioOS’s mistakes corrected before anyone was charged.", status: "Feature-complete and deployed" },
  { k: "Teach", p: "KayKav", body: "The method became the curriculum: 150 students across the cohorts, and 70+ live products they shipped.", status: "Cohorts running" },
];

const PARTS = [
  { t: "ProjectPort", d: "One spec file every session runs against, so sessions start from the spec, not from memory." },
  { t: "gstack", d: "The skills, checks and commands that make the process executable, not aspirational." },
  { t: "The two-agent split", d: "One agent plans, reviews and debugs; another edits files. The planner never deploys, the executor never decides architecture." },
  { t: "The gates", d: "Six hard quality checks, each one added after something broke." },
  { t: "The bug ledger", d: "Memory that survives a context reset: what a bug looked like, what it was, and what stops it coming back." },
];

const GATES = [
  "Architecture review before code",
  "Zero-issue static analysis after every change",
  "Review after every feature",
  "CI is the only deploy path",
  "Numbered migrations that only add",
  "One screen, the full file, approval, then commit",
];

const APPEARANCES = [
  { where: "NAPS Career Summit 2026", what: "Panelist, Digital Health", when: "1 May 2026" },
  { where: "CoLab Innovation Hub, Kaduna", what: "Design thinking, UX and visual design training", when: "Workshop" },
  { where: "KayKav Academy", what: "Cohort instruction: 150 students across the cohorts", when: "Ongoing" },
];

export default function SpeakingPage() {
  return (
    <div className={`sp ${instrumentSerif.variable}`}>
      {/* ---------- hero ---------- */}
      <section className="sp-hero">
        <div className="sp-hero-text">
          <p className="sp-label">[ Speaking &amp; teaching ]</p>
          <h1 className="sp-h1">
            I teach people to build and <em>ship with AI.</em>
          </h1>
          <p className="sp-lede">
            Talks, panels and workshops on shipping with AI agents, designing for constrained infrastructure, and moving
            from design into engineering. Everything I teach was proven on two products first.
          </p>
          <div className="sp-ctas">
            <a className="sp-btn" href={INVITE}>
              Invite me to speak <span aria-hidden="true">→</span>
            </a>
            <a className="sp-link" href="#method">
              See the method <span aria-hidden="true">↓</span>
            </a>
          </div>
        </div>
        <div className="sp-hero-art">
          <SpeakingArt name="mic" wide label="A stage microphone on cream paper, with sound rings and coral and brown stripes behind it." />
        </div>
      </section>

      <Reveal>
        <dl className="sp-stats">
          {STATS.map((s) => (
            <div key={s.n}>
              <dt>{s.n}</dt>
              <dd>{s.l}</dd>
            </div>
          ))}
        </dl>
      </Reveal>

      {/* ---------- topics ---------- */}
      <section className="sp-sec" aria-labelledby="sp-topics">
        <p className="sp-label">Topics</p>
        <h2 id="sp-topics" className="sp-h2">
          What I talk <em>about</em>
        </h2>
        <div className="sp-topics">
          {TOPICS.map((t, k) => (
            <Reveal key={t.title} className="sp-topic" delay={k * 90}>
              <div className="sp-art">
                <SpeakingArt name={t.art} label={t.alt} />
              </div>
              <p className="sp-num">{String(k + 1).padStart(2, "0")}</p>
              <h3 className="sp-h3">{t.title}</h3>
              <p className="sp-body">{t.body}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- method ---------- */}
      <section className="sp-sec" id="method" aria-labelledby="sp-method">
        <p className="sp-label">The method</p>
        <h2 id="sp-method" className="sp-h2">
          A method that <em>transfers.</em>
        </h2>
        <p className="sp-intro">
          Agents drift. They lose context, invent architecture and write code that works once. The bottleneck isn&rsquo;t
          the model, it&rsquo;s the missing structure. So I built one, proved it on two products, then taught it.
        </p>

        <Reveal>
          <ol className="sp-steps">
            {STEPS.map((s, k) => (
              <li key={s.k} style={{ transitionDelay: `${k * 160}ms` }}>
                <span className="sp-step-k">
                  {String(k + 1).padStart(2, "0")} · {s.k}
                </span>
                <strong>{s.p}</strong>
                <p>{s.body}</p>
                <span className="sp-step-status">{s.status}</span>
              </li>
            ))}
          </ol>
        </Reveal>

        <div className="sp-parts">
          <Reveal className="sp-parts-art">
            <div className="sp-art">
              <SpeakingArt name="plates" label="Five paper plates, one per part of the method, stacking into one pile." />
            </div>
          </Reveal>
          <Reveal className="sp-parts-list" delay={120}>
            <h3 className="sp-h3">Five parts, one method</h3>
            <dl>
              {PARTS.map((p) => (
                <div key={p.t}>
                  <dt>{p.t}</dt>
                  <dd>{p.d}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>

        <Reveal className="sp-gates-wrap">
          <h3 className="sp-h3">The six gates</h3>
          <Gates gates={GATES} />
          <p className="sp-note">
            I taught the method; the builders built the products. They&rsquo;re theirs.
          </p>
        </Reveal>
      </section>

      {/* ---------- appearances ---------- */}
      <section className="sp-sec sp-appear" aria-labelledby="sp-appear">
        <div>
          <p className="sp-label">Selected appearances</p>
          <h2 id="sp-appear" className="sp-h2">
            Where I&rsquo;ve <em>spoken</em>
          </h2>
          <ul className="sp-list">
            {APPEARANCES.map((a) => (
              <li key={a.where}>
                <span className="sp-where">{a.where}</span>
                <span className="sp-what">{a.what}</span>
                <span className="sp-when">{a.when}</span>
              </li>
            ))}
          </ul>
        </div>
        <Reveal className="sp-photo">
          <figure>
            <Image
              src="/about/v2/photo-04.jpg"
              alt="Teaching a design session at CoLab Innovation Hub"
              width={738}
              height={556}
              sizes="(min-width: 900px) 40vw, 100vw"
            />
            <figcaption>Teaching a design session at CoLab Innovation Hub, Kaduna</figcaption>
          </figure>
        </Reveal>
      </section>

      {/* ---------- booking ---------- */}
      <section className="sp-sec sp-book" aria-labelledby="sp-book">
        <p className="sp-label">Booking</p>
        <h2 id="sp-book" className="sp-h2 sp-book-h">
          Panels, talks and workshops. <em>I answer them myself.</em>
        </h2>
        <p className="sp-lede">No form. One email, and I reply.</p>
        <div className="sp-ctas">
          <a className="sp-btn" href={INVITE}>
            {EMAIL} <span aria-hidden="true">→</span>
          </a>
        </div>
        <div className="sp-more">
          <a href={JOIN_COHORT} target="_blank" rel="noopener noreferrer">
            Join the next cohort <span aria-hidden="true">↗</span>
          </a>
          <a href={PARTNER} target="_blank" rel="noopener noreferrer">
            Partner with KayKav <span aria-hidden="true">↗</span>
          </a>
        </div>
      </section>
    </div>
  );
}
