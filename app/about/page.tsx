import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Inter, Source_Serif_4, JetBrains_Mono } from "next/font/google";
import AboutReveal from "@/components/AboutReveal";
import "./about.css";

// The About page uses its own type system (Inter, Source Serif 4,
// JetBrains Mono). Loading the fonts here keeps them off every other route.
const inter = Inter({ subsets: ["latin"], variable: "--font-ab-inter" });
const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-ab-serif",
});
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-ab-mono",
});

export const metadata: Metadata = {
  title: "About | Miracle Agada",
  description:
    "Miracle Ojoajogwu Agada, most people call me purest. Product engineer, product designer and AI engineer from Kaduna, Nigeria.",
};

const EMAIL = "agadao.miracle@gmail.com";
const KAYKAV = "https://learn.kaykav.academy/";

const ARC = [
  { n: "01", title: "three years", body: "building on the web, while I was studying computer science." },
  { n: "02", title: "nine years", body: "in UX, product design and product leadership." },
  {
    n: "03",
    title: "thirteen months",
    body: "building end-to-end with AI agents — frontend, backend, database, DevOps, deployment.",
  },
];

const PRINCIPLES = [
  {
    title: "ship to learn",
    body: "A prototype in someone's hand beats a deck in someone's inbox. I build early — with code, no-code, or an AI pair — because real feedback only arrives after something exists.",
  },
  {
    title: "design is a business function",
    body: "I care how design moves adoption, trust and revenue. If I can't tell you why a decision matters to the business, I don't ship it.",
  },
  {
    title: "systems over screens",
    body: "One good screen helps once. A good system — design tokens, components, guidelines someone can apply without me — keeps helping after I've left the room.",
  },
  {
    title: "teach what you know",
    body: "Half of what I understand about design I learned by having to explain it. Teaching keeps me honest and keeps the ecosystem growing.",
  },
];

const WALL = [
  { src: "photo-10.jpg", w: 832, h: 1248, alt: "Miracle Agada portrait" },
  { src: "photo-04.jpg", w: 738, h: 556, alt: "Teaching a design session at COLAB Innovation Hub" },
  { src: "photo-02.jpg", w: 450, h: 662, alt: "Miracle at work" },
  { src: "photo-06.jpg", w: 508, h: 542, alt: "Workshop moment" },
  { src: "photo-12.jpg", w: 960, h: 476, alt: "With the design community" },
  { src: "photo-03.jpg", w: 392, h: 572, alt: "On stage" },
  { src: "photo-08.jpg", w: 530, h: 424, alt: "Design critique session" },
  { src: "photo-09.jpg", w: 378, h: 448, alt: "Candid moment" },
  { src: "photo-05.jpg", w: 704, h: 572, alt: "Community event" },
  { src: "photo-11.jpg", w: 708, h: 348, alt: "SAVED BRIDGES band performance" },
];

export default function AboutPage() {
  return (
    <div className={`ab ${inter.variable} ${sourceSerif.variable} ${jetbrainsMono.variable}`}>
      <section className="ab-hero">
        <div>
          <p className="ab-label" style={{ marginBottom: "1.5rem" }}>
            Kaduna, Nigeria
          </p>
          <h1 className="ab-display-xl">most people call me purest.</h1>
          <div className="ab-body ab-gap-6">
            <p>
              My name is Miracle Ojoajogwu Agada. I&apos;m a product engineer, product designer
              and AI engineer from Kaduna, Nigeria, and for over a decade my work has lived at
              one seam: where human behaviour meets financial complexity.
            </p>
            <p>
              That seam has taken me through some of African fintech&apos;s defining products —
              agency-banking terminals used by over a million businesses, payment gateways,
              fraud-review infrastructure, and the brand and design systems that hold them
              together. Twelve years of building for people whose infrastructure the industry
              assumes away.
            </p>
          </div>
        </div>
        <AboutReveal>
          <figure className="ab-portrait">
            <Image
              src="/about/v2/portrait.jpg"
              alt="Portrait of Miracle Agada"
              width={1600}
              height={2400}
              sizes="(min-width: 1024px) 384px, 90vw"
              priority
            />
            <figcaption className="ab-label ab-label-xs">portrait · miracle agada</figcaption>
          </figure>
        </AboutReveal>
      </section>

      <section aria-labelledby="arc-heading" className="ab-arc">
        <h2 id="arc-heading" className="sr-only">
          The arc
        </h2>
        <ol>
          {ARC.map((a) => (
            <li key={a.n}>
              <AboutReveal>
                <p className="ab-num">{a.n}</p>
                <p className="ab-display-md">{a.title}</p>
                <p className="ab-serif-sm">{a.body}</p>
              </AboutReveal>
            </li>
          ))}
        </ol>
        <p className="ab-arc-note">
          Every project in between solved for infrastructure the industry assumes away.{" "}
          <Link className="ab-u" href="/">
            The work →
          </Link>
        </p>
      </section>

      <section aria-labelledby="spine-heading" className="ab-split">
        <AboutReveal>
          <p className="ab-label" id="spine-heading">
            The fintech spine
          </p>
          <div className="ab-body">
            <p>
              Seven fintechs in twelve years, two of them as co-founder. Fraud and AML
              infrastructure, a neobank, an investment platform, payments.
            </p>
            <p>
              At Góva HQ I was co-founder and Chief Product Officer for two years — vision,
              strategy, the team, and in the end the decision to sunset it. At Moniepoint and at
              Bloc I was in design. On Vantar I lead design and have contributed to the codebase.
            </p>
          </div>
        </AboutReveal>
        <AboutReveal>
          <p className="ab-label">Product leadership</p>
          <div className="ab-body">
            <p>
              Twice I have owned a product rather than a design function. Góva HQ was the first.
              At HeartBeat365 I was Chief Product Officer, and designed and led product direction.
            </p>
            <p>
              I trained as a computer scientist, and that background is compounding now: I work
              daily with AI tools and write Python, and I&apos;m deliberately building toward
              AI-assisted design — workflows where research synthesis, prototyping and iteration
              run at model speed while judgment stays human. The fastest designers of the next
              decade will be the ones who can direct machines; I intend to be one of them, and to
              train others. I am currently reading for an MSc in Artificial Intelligence.
            </p>
          </div>
        </AboutReveal>
      </section>

      <section id="method" aria-labelledby="principles-heading" className="ab-principles">
        <p className="ab-label">How I work</p>
        <h2 id="principles-heading" className="ab-display-lg">
          four principles I don&apos;t bend
        </h2>
        <ol>
          {PRINCIPLES.map((p, i) => (
            <li key={p.title}>
              <p className="ab-num">0{i + 1}</p>
              <h3 className="ab-display-md">{p.title}</h3>
              <p className="ab-serif-sm">{p.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="teaching" aria-labelledby="teaching-heading" className="ab-split ab-border-b">
        <AboutReveal>
          <p className="ab-label" id="teaching-heading">
            KayKav
          </p>
          <div className="ab-body">
            <p>
              I co-founded KayKav, where I teach a two-evening-a-week cohort on building and
              shipping with AI agents. It&apos;s how I pressure-test what I build — and it&apos;s
              where the 76 builders and 12 shipped products came from.
            </p>
            <p>
              The agency side of KayKav is not operational.{" "}
              <a className="ab-u" href={KAYKAV} target="_blank" rel="noopener noreferrer">
                What the cohorts shipped →
              </a>
            </p>
          </div>
        </AboutReveal>
        <AboutReveal>
          <p className="ab-label">COLAB · and away from work</p>
          <div className="ab-body">
            <p>I train designers and builders at COLAB Innovation Hub in Kaduna.</p>
            <p>
              When I&apos;m not pushing pixels or prompts, I lead SAVED BRIDGES, a band where I
              play acoustic guitar to heal the souls of living creatures. The band is
              non-negotiable.
            </p>
          </div>
        </AboutReveal>
      </section>

      <section aria-labelledby="looking-heading" className="ab-looking">
        <AboutReveal>
          <p className="ab-label" id="looking-heading">
            What I&apos;m looking for
          </p>
          <p className="ab-display-lg">
            senior design leadership where <em>AI changes the work</em>, not just the pitch deck.
          </p>
          <div className="ab-body">
            <p>
              I&apos;m most useful leading design in products with real constraints — fintech,
              infrastructure, emerging markets — where the team wants to prototype faster than
              the org chart normally allows. Design management, AI-native product design, or both
              at once.
            </p>
            <p>
              If that sounds like your team,{" "}
              <a className="ab-u" href={`mailto:${EMAIL}`}>
                write to me
              </a>
              .
            </p>
          </div>
        </AboutReveal>
      </section>

      <section aria-labelledby="photowall-heading" className="ab-photos">
        <AboutReveal>
          <p className="ab-label">Say cheese</p>
          <h2 id="photowall-heading" className="ab-display-lg">
            the photowall
          </h2>
        </AboutReveal>
        <div className="ab-wall">
          {WALL.map((p) => (
            <AboutReveal as="figure" key={p.src}>
              <div>
                <Image
                  src={`/about/v2/${p.src}`}
                  alt={p.alt}
                  width={p.w}
                  height={p.h}
                  sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
                />
              </div>
              <figcaption className="ab-label ab-label-xs">{p.alt.toLowerCase()}</figcaption>
            </AboutReveal>
          ))}
        </div>
      </section>
    </div>
  );
}
