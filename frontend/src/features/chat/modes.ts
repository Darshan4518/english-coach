import type { CoachMode } from "./types";

export interface ModeMeta {
  mode: CoachMode;
  label: string;
  description: string;
  icon: string;
  // Featured modes show on Home's Quick Start; all modes show on Practice.
  // Keeps Home from growing every time a new mode is added.
  featured?: boolean;
}

export const MODES: ModeMeta[] = [
  { mode: "coach", label: "Speak", description: "Free daily conversation practice", icon: "MessageCircle", featured: true },
  { mode: "interview-technical", label: "Technical Interview", description: "OSPF, VLAN, ISE, AWS & more", icon: "Network", featured: true },
  { mode: "interview-hr", label: "HR Interview", description: "Behavioral & HR questions", icon: "Users", featured: true },
  { mode: "grammar", label: "Grammar", description: "Fix tenses, articles, structure", icon: "SpellCheck", featured: true },
  { mode: "vocabulary", label: "Vocabulary", description: "Learn new professional words", icon: "BookOpen", featured: true },
  { mode: "pronunciation", label: "Pronunciation", description: "Practice tricky sounds", icon: "Mic", featured: true },
  { mode: "writing", label: "Writing", description: "Emails, RCAs, LinkedIn posts", icon: "PenLine", featured: true },
  { mode: "discussion", label: "Discussion", description: "Open topic conversations", icon: "Sparkles", featured: true },
  { mode: "picture-description", label: "Picture Description", description: "Describe what you see", icon: "Image" },
  { mode: "shadowing", label: "Shadowing", description: "Listen and repeat", icon: "Repeat" },
  { mode: "think-in-english", label: "Think in English", description: "Respond fast, no translations", icon: "Zap" },
];
