import type { Metadata } from "next";
import Image from "next/image";
import AboutReveal from "@/components/AboutReveal";
import { instrumentSerif } from "@/lib/serifFont";
import "./about.css";

export const metadata: Metadata = {
  title: "About | Miracle Agada",
  description:
    "Miracle Agada is a product designer, builder and technology educator working at the intersection of technology, product, design and AI.",
};

const EMAIL = "agadao.miracle@gmail.com";

const FOCUS = [
  {
    id: "focus-ai",
    title: "AI & Software",
    body: "Exploring and building AI-powered products, intelligent workflows and software that solves meaningful problems. My current interests include AI-native applications, local-first systems and the engineering behind reliable AI experiences.",
  },
  {
    id: "focus-product",
    title: "Product & Design",
    body: "Connecting user needs, business goals and technical possibilities to shape products that are useful, clear and effective — from early product thinking to shipped experiences.",
  },
  {
    // The footer's TEACHING/ Method link lands here.
    id: "teaching",
    title: "Building & Education",
    body: "Learning by building, experimenting with emerging technologies and making complex ideas easier to understand. I'm interested in helping more people move from using technology to creating with it.",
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
    <div className={`ab ${instrumentSerif.variable}`}>
      <section className="ab-hero">
        <div>
          <p className="ab-label" style={{ marginBottom: "1.5rem" }}>
            About
          </p>
          <h1 className="ab-display-xl ab-hero-title">
            I build at the intersection of product, design, technology and <em>AI.</em>
          </h1>
          <div className="ab-body ab-gap-6">
            <p>
              I&apos;m Miracle Agada — a product designer, builder and technology educator focused
              on turning complex problems into useful digital products.
            </p>
            <p>
              My experience spans fintech, education, HR technology, blockchain and AI. Across
              these spaces, I&apos;ve worked on the questions that shape good products: what needs
              to be built, who it serves, how it should work, and what it takes to deliver it well.
            </p>
            <p>
              I bring together product strategy, user experience and an understanding of
              technology. I care about the details of an interface, but I&apos;m just as interested
              in the systems, decisions and trade-offs behind it.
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

      <section id="method" aria-labelledby="focus-heading" className="ab-principles">
        <p className="ab-label">Focus</p>
        <h2 id="focus-heading" className="ab-display-lg">
          what I focus on
        </h2>
        <ol>
          {FOCUS.map((p, i) => (
            <li key={p.id} id={p.id}>
              <p className="ab-num">0{i + 1}</p>
              <h3 className="ab-display-md">{p.title}</h3>
              <p className="ab-serif-sm">{p.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="going-heading" className="ab-looking">
        <AboutReveal>
          <p className="ab-label">Next</p>
          <h2 id="going-heading" className="ab-display-lg">
            where I&apos;m <em>going</em>
          </h2>
          <div className="ab-body">
            <p>
              I&apos;m deepening my technical practice in AI and software engineering while
              continuing to bring a product and design perspective to the work. I want to help
              shape and build intelligent products — not only define how they should look or
              behave, but understand the systems that make them possible.
            </p>
            <p>
              I&apos;m drawn to ambitious teams, meaningful problems and collaborations where
              product judgment, design craft and engineering thinking can work together.
            </p>
          </div>
        </AboutReveal>
      </section>

      <section aria-labelledby="beyond-heading" className="ab-photos">
        <AboutReveal>
          <p className="ab-label">Away from the desk</p>
          <h2 id="beyond-heading" className="ab-display-lg">
            beyond the work
          </h2>
          <div className="ab-body ab-photos-intro">
            <p>
              I&apos;m naturally curious. I enjoy learning across disciplines, studying how other
              builders think, and finding connections between ideas that might not seem related at
              first. I also value the process of turning what I learn into something practical — a
              product, a useful explanation, or a perspective that helps someone else think
              differently.
            </p>
          </div>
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

      <section aria-labelledby="touch-heading" className="ab-looking ab-closing">
        <AboutReveal>
          <p className="ab-label">Get in touch</p>
          <h2 id="touch-heading" className="ab-display-lg">
            Have something <em>meaningful</em> to build?
          </h2>
          <div className="ab-body">
            <p>
              I&apos;m open to thoughtful conversations, collaborations and opportunities across
              AI, technology and product.
            </p>
          </div>
          <p className="ab-cta">
            <a className="ab-u" href={`mailto:${EMAIL}`}>
              {EMAIL} →
            </a>
          </p>
        </AboutReveal>
      </section>
    </div>
  );
}
