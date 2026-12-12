import type { Metadata } from "next";
import Image from "next/image";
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
    "Miracle Agada is a product designer, builder and technology educator working at the intersection of technology, product, design and AI.",
};

const EMAIL = "agadao.miracle@gmail.com";

const FOCUS = [
  {
    id: "focus-ai",
    title: "AI and software products",
    body: "I explore how AI can make products more capable, more personal, and more useful. My interests include AI-native applications, intelligent workflows, local-first software, and the practical systems required to take AI products from an idea to something people can rely on.",
  },
  {
    id: "focus-product",
    title: "Product thinking and design",
    body: "I bring a product perspective to complex problems — connecting user needs, business realities, technology, and execution. I care about clear thinking as much as polished interfaces, and I believe good design should make a product easier to understand and more effective to use.",
  },
  {
    id: "focus-building",
    title: "Building and experimentation",
    body: "I learn by building. I enjoy taking an idea apart, understanding the underlying systems, testing assumptions, and working through the details required to make it real. My current explorations include native macOS software, Rust, AI application architecture, and creator-focused tools.",
  },
  {
    // The footer's TEACHING/ Method link lands here.
    id: "teaching",
    title: "Education and the builder ecosystem",
    body: "I believe more people should have the confidence and practical ability to build with technology. Through my work in technology education and community building, I'm interested in making complex ideas more accessible and helping people move from consuming technology to creating with it.",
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
            About
          </p>
          <h1 className="ab-display-xl ab-hero-title">
            I build at the intersection of technology, product, design, and <em>AI.</em>
          </h1>
          <div className="ab-body ab-gap-6">
            <p>
              I&apos;m Miracle Agada — a product designer, builder, and technology educator
              interested in what becomes possible when thoughtful product thinking meets emerging
              technology.
            </p>
            <p>
              My work sits across product design, AI, software, and entrepreneurship. I care about
              more than how a product looks or how quickly it ships. I&apos;m interested in the
              thinking behind it: the problem worth solving, the people it serves, the systems
              that make it work, and the experience that makes it useful.
            </p>
            <p>
              Over the years, I&apos;ve worked across fintech, education, HR technology,
              blockchain, and AI-driven products. Those experiences have shaped how I approach
              building: start with the problem, understand the context, think in systems, and stay
              close to the people who will use what you create.
            </p>
            <p className="ab-pull">Today, I&apos;m taking that approach further.</p>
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

      <section aria-labelledby="shift-heading" className="ab-looking ab-rule">
        <AboutReveal>
          <p className="ab-label">The shift</p>
          <h2 id="shift-heading" className="ab-display-lg">
            From designing products to <em>engineering possibilities</em>
          </h2>
        </AboutReveal>
      </section>
      <section className="ab-split ab-split-tight ab-border-b">
        <AboutReveal>
          <div className="ab-body">
            <p>
              Product design gave me a foundation in understanding people, simplifying complexity,
              and turning ideas into coherent experiences. Working closely with founders,
              engineers, and teams expanded that perspective. I became increasingly interested in
              the decisions beneath the interface: architecture, data, workflows, technical
              trade-offs, and how products evolve beyond their first release.
            </p>
            <p>That curiosity has taken me deeper into software engineering and artificial intelligence.</p>
          </div>
        </AboutReveal>
        <AboutReveal>
          <div className="ab-body">
            <p>
              I&apos;m now deliberately growing beyond the traditional boundaries of product design
              — learning, experimenting, and building with AI as part of the engineering process. I
              describe this as <strong>AI-directed engineering</strong>: using AI to accelerate
              implementation while bringing human judgment, technical understanding, and product
              intent to the work.
            </p>
            <p>
              I&apos;m not interested in using AI just because it is new. I&apos;m interested in
              understanding it well enough to build useful things with it, make better decisions,
              and help other people do the same.
            </p>
          </div>
        </AboutReveal>
      </section>

      <section id="method" aria-labelledby="focus-heading" className="ab-principles">
        <p className="ab-label">Focus</p>
        <h2 id="focus-heading" className="ab-display-lg">
          what I work on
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

      <section aria-labelledby="mindset-heading" className="ab-split ab-border-b">
        <AboutReveal>
          <p className="ab-label" id="mindset-heading">
            A builder&apos;s mindset
          </p>
          <p className="ab-display-md ab-statement">
            I don&apos;t see design, engineering, and product strategy as isolated disciplines.
          </p>
        </AboutReveal>
        <AboutReveal>
          <div className="ab-body">
            <p>
              I&apos;ve been part of early-stage teams, helped shape products, worked through
              ambiguity, and experienced the distance between a promising idea and a product that
              works in the real world.
            </p>
            <p>
              Those experiences have taught me to value ownership, curiosity, sound judgment, and
              execution. I&apos;m comfortable moving between the strategic and the practical:
              asking why something should exist, shaping what it should become, and getting close
              enough to the work to understand how it can be built.
            </p>
            <p>
              I don&apos;t see design, engineering, and product strategy as isolated disciplines.
              The most interesting work happens when they inform one another.
            </p>
          </div>
        </AboutReveal>
      </section>

      <section aria-labelledby="towards-heading" className="ab-looking">
        <AboutReveal>
          <p className="ab-label">Next</p>
          <h2 id="towards-heading" className="ab-display-lg">
            what I&apos;m working <em>towards</em>
          </h2>
          <div className="ab-body">
            <p>
              I&apos;m building towards a future where I can contribute at a deeper level to how
              intelligent products and systems are imagined, designed, and engineered.
            </p>
            <p>
              That means continuing to develop my technical depth in AI and software engineering,
              building products of my own, sharing what I learn, and contributing to conversations
              that shape how organisations and people use technology.
            </p>
            <p>
              I want to be more than someone who understands how to use the tools. I want to
              understand the systems, ask better questions, make considered decisions, and help
              shape what gets built next.
            </p>
            <p>
              I&apos;m particularly interested in opportunities to collaborate with ambitious
              people and teams working on meaningful problems in AI, software, and the future of
              work and creativity.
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

      <section aria-label="Get in touch" className="ab-looking ab-closing">
        <AboutReveal>
          <p className="ab-display-lg">
            I&apos;m Miracle. I think deeply about products, I&apos;m serious about understanding
            technology, and I&apos;m committed to <em>building what comes next.</em>
          </p>
          <p className="ab-cta">
            <a className="ab-u" href={`mailto:${EMAIL}`}>
              Get in touch →
            </a>
          </p>
        </AboutReveal>
      </section>
    </div>
  );
}
