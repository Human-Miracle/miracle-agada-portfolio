import type { PageContext } from "@/components/ChatProvider";

export const GREETINGS = [
  "Hey, ask away.",
  "Hey there, I'm MiracLLM.",
  "Ask me anything.",
  "What would you like to know?",
  "Welcome to MiracLLM.",
];

export function getSuggestions({
  page,
  projectSlug,
  projectTitle,
}: PageContext): string[] {
  switch (page) {
    case "home":
      return [
        "What projects have you worked on?",
        "Tell me about your design process",
        "What's your favorite project and why?",
        "How do you approach product strategy?",
        "What skills do you bring as a designer-engineer?",
        "What's the story behind PokerGPT?",
        "What was your experience at 1Password?",
        "Tell me about your OpenAI hardware project",
        "What are you working on right now?",
        "What makes your design approach unique?",
        "How do you balance design and engineering?",
        "What projects are you most proud of?",
      ];
    case "about":
      return [
        "Tell me about yourself",
        "What's your background in design and engineering?",
        "What do you do for fun?",
        "What inspires you?",
        "How did you get into product design?",
        "What are your interests outside of work?",
        "What makes you unique as a designer-engineer?",
        "Tell me about your studies at Western University",
        "What are you looking for in opportunities?",
        "How can I contact you?",
        "What's your approach to human-AI interaction?",
        "What are your favorite parts of design?",
      ];
    case "fun":
      return [
        "Tell me about your side projects",
        "What's the story behind infu?",
        "How does ASL Translator work?",
        "What inspired Visionary?",
        "Tell me about Hack Western",
        "What's init about?",
        "How did you build MiracleAI?",
        "What's your most experimental project?",
        "Which fun project are you most excited about?",
        "How do you come up with project ideas?",
        "What technologies do you use for side projects?",
        "What's next for your experimental work?",
      ];
    case "project": {
      const name = projectTitle || "this project";
      const list = [
        `Tell me about ${name}`,
        `What was your role in ${name}?`,
        `What challenges did you face in ${name}?`,
        `What was the design process for ${name}?`,
        `What did you learn from ${name}?`,
        `What was the outcome of ${name}?`,
      ];
      if (projectSlug === "vantar") {
        list.push(
          "What is Vantar?",
          "How does funding in your own currency work?",
          "How did you design account opening for different countries?",
          "Tell me about the 3D illustrations",
        );
      } else if (projectSlug === "legacy") {
        list.push(
          "What is Legacy?",
          "Why is Legacy voice-only?",
          "How does Legacy keep AI costs down?",
          "How does Legacy make sure no memory is lost?",
        );
      } else if (projectSlug === "openai") {
        list.push(
          "What is Tomo?",
          "How did you approach designing an AI device?",
          "What was your product strategy process?",
          "Tell me about the prototyping phase",
        );
      } else if (projectSlug === "pokergpt") {
        list.push(
          "How does PokerGPT work?",
          "What makes it the world's first AI poker coach?",
          "How did you validate the idea?",
          "What was the technical stack?",
        );
      } else if (projectSlug === "1password") {
        list.push(
          "What was the autofill challenge?",
          "How did you solve macOS autofill?",
          "What were Apple's ecosystem constraints?",
          "How did you approach user research?",
        );
      } else if (projectSlug === "rbc") {
        list.push(
          "What was the generative AI solution?",
          "How did you achieve cost savings?",
          "What was your role in the project?",
          "Tell me about the patent",
        );
      } else if (projectSlug === "hackwestern") {
        list.push(
          "What does '0-1 building for everyone' mean?",
          "How are you leading the design?",
          "What's your vision for Hack Western 12?",
          "Tell me about the hackathon",
        );
      }
      return list;
    }
    default:
      return [
        "What projects have you worked on?",
        "How can I contact you?",
        "What are your favorite parts of design?",
        "What do you do for fun?",
        "What is a product designer who engineers?",
        "What inspires you?",
      ];
  }
}
