import coursePython from "@/assets/course-python.jpg";
import courseReact from "@/assets/course-react.jpg";
import courseSecurity from "@/assets/course-security.jpg";
import heroBg from "@/assets/hero-bg.jpg";

export interface Course {
  id: string;
  image: string;
  title: string;
  description: string;
  category: string;
  level: string;
  levelColor: string;
  completed: number;
  total: number;
  progress: number;
  duration: string;
  quizzes: number;
  isFavorite?: boolean;
  isAiEnhanced?: boolean;
  isCompleted?: boolean;
  instructor: {
    name: string;
    role: string;
    image: string;
    bio: string;
  };
  modules: Module[];
}

export interface ModuleItem {
  id: string;
  title: string;
  time: string;
  status: "completed" | "available" | "locked";
}

export interface Module {
  id: number;
  title: string;
  lessons: number;
  duration: string;
  items: ModuleItem[];
}

export const courses: Course[] = [
  {
    id: "quantum-mechanics-designers",
    image: coursePython,
    title: "Quantum Mechanics for Designers",
    description:
      "Explore the elegant parallels between quantum theory and design systems. Learn how probability, superposition, and entanglement inspire new ways to think about UI architecture.",
    category: "Advanced Mathematics",
    level: "Intermediate",
    levelColor: "bg-emerald-600",
    completed: 12,
    total: 24,
    progress: 50,
    duration: "12h 30m",
    quizzes: 8,
    isAiEnhanced: true,
    instructor: {
      name: "Dr. Julian Vance",
      role: "Quantum Computing Researcher",
      image: "",
      bio: "Dr. Vance bridges the gap between theoretical physics and practical design, making complex concepts accessible to creative professionals.",
    },
    modules: [
      {
        id: 1,
        title: "Module 1: Quantum Foundations",
        lessons: 6,
        duration: "2h 10m",
        items: [
          { id: "1.1", title: "Wave-Particle Duality in Design", time: "14:20", status: "completed" },
          { id: "1.2", title: "Superposition & UI States", time: "22:10", status: "completed" },
          { id: "1.3", title: "Entanglement Patterns", time: "18:45", status: "completed" },
          { id: "1.4", title: "Probability-Driven Layouts", time: "16:30", status: "available" },
          { id: "1.5", title: "Quantum Logic Gates", time: "19:00", status: "locked" },
          { id: "1.6", title: "Observer Effect in UX", time: "20:15", status: "locked" },
        ],
      },
      { id: 2, title: "Module 2: Applied Quantum Design", lessons: 5, duration: "1h 50m", items: [] },
      { id: 3, title: "Module 3: Quantum-Inspired Systems", lessons: 7, duration: "3h 20m", items: [] },
      { id: 4, title: "Module 4: Capstone Project", lessons: 6, duration: "5h 10m", items: [] },
    ],
  },
  {
    id: "digital-renaissance",
    image: courseReact,
    title: "The Digital Renaissance 1970-2000",
    description:
      "A journey through the pivotal decades that shaped modern computing — from the birth of personal computers to the dawn of the internet era.",
    category: "History of Tech",
    level: "Beginner",
    levelColor: "bg-primary",
    completed: 8,
    total: 10,
    progress: 80,
    duration: "8h 45m",
    quizzes: 6,
    instructor: {
      name: "Prof. Sarah Jenkins",
      role: "Tech Historian & Author",
      image: "",
      bio: "Prof. Jenkins has authored three bestselling books on the history of computing and lectures at Stanford on digital culture.",
    },
    modules: [
      {
        id: 1,
        title: "Module 1: The Microprocessor Revolution",
        lessons: 4,
        duration: "1h 20m",
        items: [
          { id: "1.1", title: "Intel 4004 and the Birth of an Era", time: "12:45", status: "completed" },
          { id: "1.2", title: "The Homebrew Computer Club", time: "18:20", status: "completed" },
          { id: "1.3", title: "Apple, IBM, and the PC Wars", time: "15:10", status: "completed" },
          { id: "1.4", title: "The GUI Revolution", time: "14:30", status: "completed" },
        ],
      },
      {
        id: 2,
        title: "Module 2: The Internet Age",
        lessons: 3,
        duration: "1h 45m",
        items: [
          { id: "2.1", title: "ARPANET to World Wide Web", time: "20:00", status: "completed" },
          { id: "2.2", title: "The Browser Wars", time: "18:30", status: "available" },
          { id: "2.3", title: "Dot-com Boom & Bust", time: "22:15", status: "locked" },
        ],
      },
      { id: 3, title: "Module 3: Cultural Impact", lessons: 3, duration: "1h 30m", items: [] },
    ],
  },
  {
    id: "behavioral-economics-ai",
    image: courseSecurity,
    title: "Behavioral Economics in AI",
    description:
      "Understand how cognitive biases, heuristics, and decision-making frameworks from behavioral economics apply to AI system design and user interaction.",
    category: "Modern Psychology",
    level: "Advanced",
    levelColor: "bg-orange-600",
    completed: 3,
    total: 15,
    progress: 20,
    duration: "15h 20m",
    quizzes: 10,
    isFavorite: true,
    instructor: {
      name: "Dr. Alan Turing Jr.",
      role: "Behavioral AI Researcher",
      image: "",
      bio: "Dr. Turing Jr. combines decades of psychology research with modern AI to create more human-centered intelligent systems.",
    },
    modules: [
      {
        id: 1,
        title: "Module 1: Cognitive Biases & AI",
        lessons: 4,
        duration: "1h 40m",
        items: [
          { id: "1.1", title: "Anchoring Bias in Recommendations", time: "16:20", status: "completed" },
          { id: "1.2", title: "Loss Aversion in UI Design", time: "20:10", status: "completed" },
          { id: "1.3", title: "Framing Effects on AI Outputs", time: "18:30", status: "available" },
          { id: "1.4", title: "Choice Architecture", time: "22:00", status: "locked" },
        ],
      },
      { id: 2, title: "Module 2: Decision Theory", lessons: 5, duration: "3h 50m", items: [] },
      { id: 3, title: "Module 3: Nudge Design for AI", lessons: 6, duration: "3h 10m", items: [] },
    ],
  },
  {
    id: "declarative-ui-patterns",
    image: heroBg,
    title: "Declarative UI Patterns",
    description:
      "Master the art of declarative programming for modern UI development — from React to SwiftUI, learn patterns that make interfaces predictable and maintainable.",
    category: "Web Engineering",
    level: "Intermediate",
    levelColor: "bg-emerald-600",
    completed: 10,
    total: 10,
    progress: 100,
    duration: "6h 20m",
    quizzes: 8,
    isCompleted: true,
    instructor: {
      name: "Mina Khurana",
      role: "Staff Frontend Engineer",
      image: "",
      bio: "Mina has built design systems used by millions and is passionate about declarative approaches to complex UI challenges.",
    },
    modules: [
      {
        id: 1,
        title: "Module 1: Declarative Foundations",
        lessons: 4,
        duration: "1h 30m",
        items: [
          { id: "1.1", title: "Imperative vs Declarative", time: "14:00", status: "completed" },
          { id: "1.2", title: "Component Composition", time: "18:00", status: "completed" },
          { id: "1.3", title: "State as a Function of Props", time: "16:30", status: "completed" },
          { id: "1.4", title: "Reactive Data Binding", time: "20:00", status: "completed" },
        ],
      },
      {
        id: 2,
        title: "Module 2: Advanced Patterns",
        lessons: 3,
        duration: "2h 00m",
        items: [
          { id: "2.1", title: "Render Props & Slots", time: "22:00", status: "completed" },
          { id: "2.2", title: "Headless Components", time: "19:30", status: "completed" },
          { id: "2.3", title: "Server Components", time: "24:00", status: "completed" },
        ],
      },
      {
        id: 3,
        title: "Module 3: Cross-Platform Patterns",
        lessons: 3,
        duration: "2h 50m",
        items: [
          { id: "3.1", title: "React Native Declarative Patterns", time: "20:00", status: "completed" },
          { id: "3.2", title: "SwiftUI & Jetpack Compose", time: "25:00", status: "completed" },
          { id: "3.3", title: "Universal Design Systems", time: "22:00", status: "completed" },
        ],
      },
    ],
  },
];

export function getCourseById(id: string): Course | undefined {
  return courses.find((c) => c.id === id);
}
