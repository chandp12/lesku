import {
  Atom, Baby, Backpack, BookOpen, Calculator, ChartColumn, Code, FlaskConical, GraduationCap, Languages,
  Leaf, MonitorSmartphone, Network, Sprout, Target, TestTube, Wrench, type LucideIcon, BookMarked,
} from "lucide-react";

const map: Record<string, LucideIcon> = {
  atom: Atom, baby: Baby, backpack: Backpack, "book-open": BookOpen, calculator: Calculator,
  "chart-column": ChartColumn, code: Code, "flask-conical": FlaskConical, "graduation-cap": GraduationCap,
  languages: Languages, leaf: Leaf, "monitor-smartphone": MonitorSmartphone, sprout: Sprout, target: Target, network: Network, "test-tube": TestTube, wrench: Wrench,
};

export function Icon({ name, className }: { name: string; className?: string }) {
  const C = map[name] ?? BookMarked;
  return <C className={className} />;
}
