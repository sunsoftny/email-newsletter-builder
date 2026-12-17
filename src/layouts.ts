// Starting layouts: whole newsletters to begin from, instead of a blank page.
// Every layout is a valid list of blocks. Buttons start with "https://" as
// their link, so an editor that checks blocks (blockProblem) asks for the
// real address before the newsletter is saved.
import { STARTER, type Block } from "./blocks";

export type Layout = {
  /** Stable, for analytics or remembering the last choice. */
  id: string;
  name: string;
  /** One line: what the layout is for. */
  description: string;
  blocks: Block[];
};

const FOOTER: Block = { type: "footer", text: "You are receiving this because you subscribed.", address: "" };
const button = (label: string, align: "left" | "center" = "left"): Block => ({ type: "button", label, url: "https://", color: "#2a64e0", align, radius: 6 });

export const LAYOUTS: Layout[] = [
  {
    id: "blank",
    name: "Blank",
    description: "An empty email. The standard footer is added for you.",
    blocks: [],
  },
  {
    id: "simple",
    name: "Simple",
    description: "A heading, a short note and a button.",
    blocks: STARTER,
  },
  {
    id: "product-update",
    name: "Product update",
    description: "What shipped, one section per change.",
    blocks: [
      { type: "heading", text: "What's new this month", level: 1 },
      { type: "text", text: "Hi {{first_name}}, here is what we shipped this month and what comes next." },
      { type: "heading", text: "First change", level: 2 },
      { type: "text", text: "What it does, and **why it matters** to your customers. One or two sentences is plenty." },
      { type: "heading", text: "Second change", level: 2 },
      { type: "text", text: "Another improvement. Mention who asked for it, or the problem it solves." },
      { type: "divider" },
      { type: "heading", text: "Coming next", level: 2 },
      { type: "text", text: "A short look at what you are working on now." },
      button("See everything that's new"),
      FOOTER,
    ],
  },
  {
    id: "digest",
    name: "Monthly digest",
    description: "A roundup of stories, two side by side.",
    blocks: [
      { type: "heading", text: "The monthly digest", level: 1 },
      { type: "text", text: "Hi {{first_name}}, here are the stories worth your time this month." },
      { type: "heading", text: "Top story", level: 2 },
      { type: "text", text: "Two or three sentences on the most important thing that happened, and why it matters." },
      button("Read the full story"),
      { type: "divider" },
      {
        type: "columns",
        columns: [
          { heading: "In case you missed it", text: "A shorter story in a sentence or two." },
          { heading: "From the team", text: "Another short story, a tip or a link worth sharing." },
        ],
      },
      { type: "divider" },
      { type: "text", text: "Something we should cover next month? *Just reply to this email.*" },
      FOOTER,
    ],
  },
  {
    id: "announcement",
    name: "Announcement",
    description: "One big piece of news and a single call to action.",
    blocks: [
      { type: "spacer", height: 16 },
      { type: "heading", text: "Introducing something new", level: 1 },
      { type: "text", text: "Hi {{first_name}}, today we are launching something we have been working on for months." },
      { type: "text", text: "Say what it is, who it is for and the **one thing** you want readers to do next." },
      button("Try it now", "center"),
      { type: "spacer", height: 8 },
      { type: "text", text: "Questions? Reply to this email and we will help." },
      FOOTER,
    ],
  },
  {
    id: "event",
    name: "Event invitation",
    description: "When, where and a button to sign up.",
    blocks: [
      { type: "heading", text: "You're invited", level: 1 },
      { type: "text", text: "Hi {{first_name}}, join us for an afternoon of talks, demos and good conversation." },
      { type: "text", text: "**When:** Thursday, 14 March, 4 to 6 pm\n**Where:** Online, the link comes when you sign up" },
      button("Save your seat", "center"),
      { type: "divider" },
      {
        type: "columns",
        columns: [
          { heading: "What to expect", text: "Two short talks, a live demo and time for your questions." },
          { heading: "Who should come", text: "Anyone who uses the product, or is thinking about it." },
        ],
      },
      { type: "text", text: "Can't make it? Sign up anyway and *we will send you the recording*." },
      FOOTER,
    ],
  },
];
