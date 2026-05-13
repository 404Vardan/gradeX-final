import { useState } from "react";
import { useAuthStore } from "@/stores/authStore";
import { useTranslation } from "@/lib/translations";
import { BookOpen, FileText, Search, Star, TrendingUp } from "lucide-react";

interface Resource {
  id: string;
  title: string;
  type: "notes" | "paper" | "chapter" | "pattern";
  subject: string;
  topic: string;
  unit: number;
  year?: number;
  frequency?: "very likely" | "likely" | "moderate";
}

const COLLEGE_RESOURCES: Resource[] = [
  { id: "1", title: "Array & Linked List Notes", type: "notes", subject: "DSA", topic: "Arrays", unit: 1 },
  { id: "2", title: "Stack & Queue Deep Dive", type: "notes", subject: "DSA", topic: "Stacks", unit: 2 },
  { id: "3", title: "Tree Traversals Cheat Sheet", type: "notes", subject: "DSA", topic: "Trees", unit: 3 },
  { id: "4", title: "DSA Mid-Sem 2024", type: "paper", subject: "DSA", topic: "All", unit: 0, year: 2024, frequency: "very likely" },
  { id: "5", title: "DSA End-Sem 2023", type: "paper", subject: "DSA", topic: "All", unit: 0, year: 2023, frequency: "likely" },
  { id: "6", title: "Calculus Formula Sheet", type: "notes", subject: "Mathematics", topic: "Calculus", unit: 1 },
  { id: "7", title: "Linear Algebra Notes", type: "notes", subject: "Mathematics", topic: "Linear Algebra", unit: 2 },
  { id: "8", title: "Math Mid-Sem 2024", type: "paper", subject: "Mathematics", topic: "All", unit: 0, year: 2024, frequency: "very likely" },
];

const SCHOOL_RESOURCES: Resource[] = [
  { id: "s1", title: "Chapter 1: Electric Charges", type: "chapter", subject: "Physics", topic: "Electrostatics", unit: 1, frequency: "very likely" },
  { id: "s2", title: "Chapter 2: Electric Potential", type: "chapter", subject: "Physics", topic: "Electrostatics", unit: 1, frequency: "very likely" },
  { id: "s3", title: "Chapter 3: Current Electricity", type: "chapter", subject: "Physics", topic: "Current", unit: 2, frequency: "likely" },
  { id: "s4", title: "Board Pattern: Physics 2024", type: "pattern", subject: "Physics", topic: "All", unit: 0, year: 2024 },
  { id: "s5", title: "Board PYQ: Physics 2023", type: "paper", subject: "Physics", topic: "All", unit: 0, year: 2023, frequency: "likely" },
  { id: "s6", title: "Chapter 1: Solutions", type: "chapter", subject: "Chemistry", topic: "Solutions", unit: 1, frequency: "moderate" },
  { id: "s7", title: "Chapter 2: Electrochemistry", type: "chapter", subject: "Chemistry", topic: "Electrochemistry", unit: 1, frequency: "very likely" },
  { id: "s8", title: "Board PYQ: Chemistry 2024", type: "paper", subject: "Chemistry", topic: "All", unit: 0, year: 2024, frequency: "very likely" },
];

export default function Resources() {
  const { t } = useTranslation();
  const { profile } = useAuthStore();
  const isSchool = profile?.student_type === "school";

  const resources = isSchool ? SCHOOL_RESOURCES : COLLEGE_RESOURCES;

  const tabs = isSchool
    ? [{ key: "chapter" as const, label: t("chapters") }, { key: "pattern" as const, label: t("board_patterns") }, { key: "paper" as const, label: t("papers") }]
    : [{ key: "notes" as const, label: t("notes") }, { key: "paper" as const, label: t("papers") }];

  const [activeTab, setActiveTab] = useState(tabs[0].key);
  const [search, setSearch] = useState("");

  const filtered = resources.filter(
    (r) => r.type === activeTab && (search === "" || r.title.toLowerCase().includes(search.toLowerCase()) || r.subject.toLowerCase().includes(search.toLowerCase()))
  );

  const freqColors: Record<string, string> = {
    "very likely": "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    "likely": "bg-amber-500/10 text-amber-400 border-amber-500/20",
    "moderate": "bg-blue-500/10 text-blue-400 border-blue-500/20",
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-extrabold text-foreground flex items-center gap-2">
        <BookOpen className="w-6 h-6 text-teal-400" />
        {t("resources")}
      </h1>

      {/* Tabs */}
      <div className="flex gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              activeTab === tab.key
                ? "gradient-primary text-white"
                : "bg-white/5 border border-white/10 text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={`${t("search")} ${isSchool ? "chapters" : "resources"}...`}
          className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
        />
      </div>

      {/* Resource List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="pro-card p-8 text-center">
            <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
            <p className="text-muted-foreground text-sm">No resources found</p>
          </div>
        ) : (
          filtered.map((resource) => (
            <div key={resource.id} className="pro-card p-4 flex items-center gap-4 hover:bg-white/[0.05] transition-all cursor-pointer">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                resource.type === "notes" || resource.type === "chapter" ? "bg-blue-500/10 text-blue-400" : resource.type === "pattern" ? "bg-purple-500/10 text-teal-400" : "bg-amber-500/10 text-amber-400"
              }`}>
                {resource.type === "paper" ? <FileText className="w-5 h-5" /> : resource.type === "pattern" ? <TrendingUp className="w-5 h-5" /> : <BookOpen className="w-5 h-5" />}
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{resource.title}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-muted-foreground">{resource.subject}</span>
                  {resource.year && <span className="text-xs text-muted-foreground">• {resource.year}</span>}
                </div>
              </div>

              {resource.frequency && (
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${freqColors[resource.frequency]}`}>
                  {resource.frequency}
                </span>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
