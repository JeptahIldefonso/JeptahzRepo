export interface NavItem {
  slug: string;
  href: string;
  label: string;
  category: "browse" | "explore" | "more";
  icon: string;
  description: string;
}

export const NAVIGATION_ITEMS: NavItem[] = [
  {
    slug: "overview",
    href: "/home",
    label: "Home",
    category: "browse",
    icon: "LayoutDashboard",
    description: "Main feed and recent updates",
  },
  {
    slug: "docs",
    href: "/home/docs",
    label: "Notes & Docs",
    category: "browse",
    icon: "BookOpen",
    description: "Technical documentation, shared files, images, and written notes",
  },
  {
    slug: "courses",
    href: "/home/courses",
    label: "Courses",
    category: "explore",
    icon: "GraduationCap",
    description: "Course information, academic roadmaps, and study materials",
  },
  {
    slug: "ideas",
    href: "/home/ideas",
    label: "Ideas & Logs",
    category: "more",
    icon: "Lightbulb",
    description: "Raw thoughts, project concepts, blueprints, and real-time logs",
  },
  {
    slug: "resources",
    href: "/home/resources",
    label: "Helpful Links",
    category: "more",
    icon: "Link2",
    description: "Curated collection of developer resources, technical references, and tools",
  },
];
