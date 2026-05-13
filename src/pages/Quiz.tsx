import { useState, useEffect } from "react";
import { useAuthStore } from "@/stores/authStore";
import { useGlobalStore } from "@/stores/globalStore";
import { useTranslation } from "@/lib/translations";
import { XPNotification } from "@/components/XPNotification";
import { GlowCard, AnimatedBar } from "@/components/InteractiveCards";
import { Brain, Clock, CheckCircle, XCircle, ChevronRight, RotateCcw, Flame, Trophy } from "lucide-react";

interface Question {
  question: string;
  options: string[];
  correct_index: number;
  explanation: string;
  topic: string;
}

// ═══ COLLEGE: Data Structures & Algorithms ═══
const DSA_QUESTIONS: Question[] = [
  { question: "What is the time complexity of binary search?", options: ["O(n)", "O(log n)", "O(n²)", "O(1)"], correct_index: 1, explanation: "Binary search halves the search space each time, giving O(log n).", topic: "Searching" },
  { question: "Which data structure uses LIFO?", options: ["Queue", "Stack", "Array", "Tree"], correct_index: 1, explanation: "Stack follows Last In First Out (LIFO) principle.", topic: "Stacks" },
  { question: "What is the worst case of quicksort?", options: ["O(n log n)", "O(n)", "O(n²)", "O(log n)"], correct_index: 2, explanation: "Quicksort degrades to O(n²) when the pivot is always the smallest/largest.", topic: "Sorting" },
  { question: "Which traversal gives sorted output for BST?", options: ["Preorder", "Inorder", "Postorder", "Level order"], correct_index: 1, explanation: "Inorder traversal of a BST visits nodes in ascending order.", topic: "Trees" },
  { question: "Space complexity of merge sort?", options: ["O(1)", "O(log n)", "O(n)", "O(n²)"], correct_index: 2, explanation: "Merge sort needs O(n) auxiliary space for merging.", topic: "Sorting" },
  { question: "Which is NOT a stable sorting algorithm?", options: ["Merge Sort", "Insertion Sort", "Quick Sort", "Bubble Sort"], correct_index: 2, explanation: "Quick Sort is not stable — equal elements may change relative order.", topic: "Sorting" },
  { question: "BFS uses which data structure?", options: ["Stack", "Queue", "Heap", "Array"], correct_index: 1, explanation: "BFS explores level by level using a Queue.", topic: "Graphs" },
  { question: "What does a hash map provide on average?", options: ["O(n) lookup", "O(log n) lookup", "O(1) lookup", "O(n²) lookup"], correct_index: 2, explanation: "Hash maps provide O(1) average-case lookup via hashing.", topic: "Hashing" },
  { question: "Which is used in Dijkstra's algorithm?", options: ["Stack", "Queue", "Min Heap", "Max Heap"], correct_index: 2, explanation: "Dijkstra uses a min-heap (priority queue) to always pick the nearest node.", topic: "Graphs" },
  { question: "Maximum nodes in a binary tree of height h?", options: ["2^h", "2^(h+1) - 1", "h²", "2h + 1"], correct_index: 1, explanation: "A perfect binary tree of height h has 2^(h+1) - 1 nodes.", topic: "Trees" },
  { question: "Linked list advantage over array?", options: ["Random access", "Dynamic size", "Cache locality", "Less memory"], correct_index: 1, explanation: "Linked lists can grow/shrink dynamically without reallocation.", topic: "Linked Lists" },
  { question: "Time complexity of inserting at beginning of array?", options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"], correct_index: 2, explanation: "Inserting at the beginning requires shifting all elements — O(n).", topic: "Arrays" },
  { question: "Which algorithm finds shortest path in unweighted graph?", options: ["DFS", "BFS", "Dijkstra", "Bellman-Ford"], correct_index: 1, explanation: "BFS finds shortest path in unweighted graphs since it explores level by level.", topic: "Graphs" },
  { question: "What is a complete binary tree?", options: ["All leaves at same level", "All levels full except last", "Max 2 children", "No missing nodes"], correct_index: 1, explanation: "In a complete binary tree, all levels are full except possibly the last, filled left to right.", topic: "Trees" },
  { question: "Amortized time for dynamic array push?", options: ["O(n)", "O(1)", "O(log n)", "O(n²)"], correct_index: 1, explanation: "Although individual resizes are O(n), amortized cost of push is O(1).", topic: "Arrays" },
];

// ═══ COLLEGE: Mathematics ═══
const MATH_QUESTIONS: Question[] = [
  { question: "What is the derivative of e^x?", options: ["x·e^(x-1)", "e^x", "e^(x+1)", "ln(x)"], correct_index: 1, explanation: "The derivative of e^x is e^x — it's its own derivative.", topic: "Calculus" },
  { question: "det(A·B) = ?", options: ["det(A) + det(B)", "det(A) · det(B)", "det(A) - det(B)", "det(A)/det(B)"], correct_index: 1, explanation: "The determinant of a product equals the product of determinants.", topic: "Linear Algebra" },
  { question: "What is ∫(1/x)dx?", options: ["x²/2", "ln|x| + C", "1/x² + C", "e^x + C"], correct_index: 1, explanation: "The integral of 1/x is the natural logarithm of |x| plus constant.", topic: "Calculus" },
  { question: "Eigenvalues of identity matrix I(n)?", options: ["All 0", "All 1", "1 and 0", "Depends on n"], correct_index: 1, explanation: "Every eigenvalue of the identity matrix is 1 (Ix = 1·x for all x).", topic: "Linear Algebra" },
  { question: "limₓ→0 (sin x)/x = ?", options: ["0", "∞", "1", "Does not exist"], correct_index: 2, explanation: "This is the famous standard limit — lim(sin x / x) = 1 as x→0.", topic: "Calculus" },
  { question: "If A is 3×2, B is 2×4, what is AB?", options: ["3×4", "2×2", "3×2", "Not possible"], correct_index: 0, explanation: "Matrix multiplication: (m×n)(n×p) = m×p. So 3×2 · 2×4 = 3×4.", topic: "Linear Algebra" },
  { question: "d/dx [ln(x²)] = ?", options: ["1/x²", "2/x", "2x", "1/(2x)"], correct_index: 1, explanation: "By chain rule: d/dx[ln(x²)] = (1/x²)(2x) = 2/x.", topic: "Calculus" },
  { question: "Which is NOT a property of a determinant?", options: ["det(kA) = kⁿ det(A)", "det(Aᵀ) = det(A)", "Swapping rows changes sign", "det(A+B) = det(A)+det(B)"], correct_index: 3, explanation: "Determinant is NOT linear over addition: det(A+B) ≠ det(A) + det(B) in general.", topic: "Linear Algebra" },
  { question: "∫₀^π sin(x) dx = ?", options: ["0", "1", "2", "π"], correct_index: 2, explanation: "∫₀^π sin(x) dx = [-cos(x)]₀^π = -cos(π) + cos(0) = 1 + 1 = 2.", topic: "Calculus" },
  { question: "Rank of a 3×3 zero matrix?", options: ["3", "1", "0", "Undefined"], correct_index: 2, explanation: "A zero matrix has no non-zero rows, so its rank is 0.", topic: "Linear Algebra" },
];

// ═══ COLLEGE: Object-Oriented Programming ═══
const OOPS_QUESTIONS: Question[] = [
  { question: "Which OOP concept hides internal details?", options: ["Inheritance", "Polymorphism", "Encapsulation", "Abstraction"], correct_index: 2, explanation: "Encapsulation bundles data and methods, hiding internal state from outside.", topic: "Encapsulation" },
  { question: "What is method overloading?", options: ["Same name, same params", "Same name, different params", "Different name, same params", "Override in subclass"], correct_index: 1, explanation: "Overloading means same method name but different parameter list (compile-time polymorphism).", topic: "Polymorphism" },
  { question: "Diamond problem occurs in?", options: ["Single inheritance", "Multiple inheritance", "Multilevel inheritance", "Hierarchical"], correct_index: 1, explanation: "The diamond problem arises when a class inherits from two classes that have a common base.", topic: "Inheritance" },
  { question: "Abstract class can have?", options: ["Only abstract methods", "Only concrete methods", "Both abstract and concrete", "No methods"], correct_index: 2, explanation: "An abstract class can have both abstract (unimplemented) and concrete (implemented) methods.", topic: "Abstraction" },
  { question: "Which keyword prevents inheritance in Java?", options: ["static", "final", "abstract", "private"], correct_index: 1, explanation: "The 'final' keyword on a class prevents it from being subclassed.", topic: "Inheritance" },
  { question: "What is IS-A relationship?", options: ["Composition", "Aggregation", "Inheritance", "Association"], correct_index: 2, explanation: "Inheritance represents IS-A relationship (e.g., Dog IS-A Animal).", topic: "Inheritance" },
  { question: "Virtual function enables?", options: ["Compile-time binding", "Runtime polymorphism", "Overloading", "Encapsulation"], correct_index: 1, explanation: "Virtual functions enable runtime (dynamic) polymorphism through late binding.", topic: "Polymorphism" },
  { question: "Constructor can be?", options: ["Inherited", "Virtual", "Overloaded", "Abstract"], correct_index: 2, explanation: "Constructors can be overloaded (same name, different parameters), but not inherited or virtual.", topic: "Constructors" },
  { question: "HAS-A relationship is?", options: ["Inheritance", "Composition", "Polymorphism", "Encapsulation"], correct_index: 1, explanation: "Composition represents HAS-A relationship (e.g., Car HAS-A Engine).", topic: "Composition" },
  { question: "Interface in Java has?", options: ["Only abstract methods", "Instance variables", "Constructors", "Static methods only"], correct_index: 0, explanation: "Traditional Java interfaces have only abstract methods (Java 8+ added default/static methods).", topic: "Abstraction" },
];

// ═══ COLLEGE: DBMS ═══
const DBMS_QUESTIONS: Question[] = [
  { question: "Which normal form removes partial dependency?", options: ["1NF", "2NF", "3NF", "BCNF"], correct_index: 1, explanation: "2NF removes partial dependencies — every non-key attribute fully depends on the primary key.", topic: "Normalization" },
  { question: "ACID stands for?", options: ["Atomicity, Consistency, Isolation, Durability", "Access, Control, Integration, Data", "Attribute, Constraint, Index, Data", "None of these"], correct_index: 0, explanation: "ACID ensures reliable database transactions: Atomicity, Consistency, Isolation, Durability.", topic: "Transactions" },
  { question: "Which SQL clause filters groups?", options: ["WHERE", "HAVING", "GROUP BY", "ORDER BY"], correct_index: 1, explanation: "HAVING filters after GROUP BY; WHERE filters before grouping.", topic: "SQL" },
  { question: "Primary key allows NULL?", options: ["Yes", "No", "Sometimes", "Only in MySQL"], correct_index: 1, explanation: "Primary keys must be unique and NOT NULL — they uniquely identify each row.", topic: "Keys" },
  { question: "Which join returns all rows from both tables?", options: ["INNER JOIN", "LEFT JOIN", "RIGHT JOIN", "FULL OUTER JOIN"], correct_index: 3, explanation: "FULL OUTER JOIN returns all rows from both tables, with NULLs where there's no match.", topic: "SQL" },
  { question: "What is a foreign key?", options: ["Primary key of same table", "Attribute referencing another table's PK", "Unique constraint", "Index"], correct_index: 1, explanation: "A foreign key references the primary key of another table, establishing a relationship.", topic: "Keys" },
  { question: "Which is a DDL command?", options: ["SELECT", "INSERT", "CREATE", "UPDATE"], correct_index: 2, explanation: "DDL (Data Definition Language) includes CREATE, ALTER, DROP — defining schema structure.", topic: "SQL" },
  { question: "Deadlock requires how many conditions?", options: ["2", "3", "4", "5"], correct_index: 2, explanation: "Deadlock needs all 4 Coffman conditions: mutual exclusion, hold-and-wait, no preemption, circular wait.", topic: "Transactions" },
];

// ═══ SCHOOL: Physics ═══
const SCHOOL_PHYSICS: Question[] = [
  { question: "Unit of electric current?", options: ["Volt", "Ohm", "Ampere", "Watt"], correct_index: 2, explanation: "The SI unit of electric current is Ampere (A).", topic: "Current Electricity" },
  { question: "F = ma is Newton's __ law", options: ["First", "Second", "Third", "Zeroth"], correct_index: 1, explanation: "Newton's second law relates force, mass, and acceleration.", topic: "Laws of Motion" },
  { question: "Which mirror is used in headlights?", options: ["Plane", "Convex", "Concave", "None"], correct_index: 2, explanation: "Concave mirrors produce parallel beams when source is at focus.", topic: "Optics" },
  { question: "SI unit of resistance?", options: ["Ampere", "Volt", "Ohm", "Watt"], correct_index: 2, explanation: "The SI unit of electrical resistance is Ohm (Ω).", topic: "Current Electricity" },
  { question: "Speed of light in vacuum?", options: ["3×10⁶ m/s", "3×10⁸ m/s", "3×10¹⁰ m/s", "3×10⁴ m/s"], correct_index: 1, explanation: "The speed of light in vacuum is approximately 3 × 10⁸ m/s.", topic: "Optics" },
  { question: "Work done when force is perpendicular to displacement?", options: ["Maximum", "Minimum", "Zero", "Cannot determine"], correct_index: 2, explanation: "W = F·d·cos(90°) = 0. No work when force is perpendicular to displacement.", topic: "Work & Energy" },
  { question: "Which lens is used to correct myopia?", options: ["Convex", "Concave", "Bifocal", "Cylindrical"], correct_index: 1, explanation: "Concave (diverging) lens corrects myopia by diverging light before it enters the eye.", topic: "Optics" },
  { question: "1 kilowatt-hour equals?", options: ["3.6 × 10³ J", "3.6 × 10⁶ J", "3.6 × 10⁹ J", "3600 J"], correct_index: 1, explanation: "1 kWh = 1000W × 3600s = 3.6 × 10⁶ Joules.", topic: "Work & Energy" },
  { question: "Ohm's law states V = ?", options: ["I/R", "IR", "I+R", "I-R"], correct_index: 1, explanation: "Ohm's law: V = IR (Voltage = Current × Resistance).", topic: "Current Electricity" },
  { question: "Acceleration due to gravity on Earth?", options: ["9.8 m/s", "9.8 m/s²", "10 m/s²", "Both B and C"], correct_index: 3, explanation: "g ≈ 9.8 m/s² (often approximated as 10 m/s² for calculations).", topic: "Gravitation" },
];

// ═══ SCHOOL: Chemistry ═══
const SCHOOL_CHEMISTRY: Question[] = [
  { question: "What is the pH of pure water?", options: ["0", "7", "14", "1"], correct_index: 1, explanation: "Pure water is neutral with a pH of 7.", topic: "Acids & Bases" },
  { question: "Which gas is produced when acid reacts with metal?", options: ["O₂", "CO₂", "H₂", "N₂"], correct_index: 2, explanation: "Metals react with acids to produce hydrogen gas (H₂) and a salt.", topic: "Chemical Reactions" },
  { question: "Atomic number of Carbon?", options: ["4", "6", "8", "12"], correct_index: 1, explanation: "Carbon has atomic number 6 (6 protons in its nucleus).", topic: "Periodic Table" },
  { question: "What is the valency of Oxygen?", options: ["1", "2", "3", "4"], correct_index: 1, explanation: "Oxygen has valency 2 — it needs 2 electrons to complete its octet.", topic: "Chemical Bonding" },
  { question: "Which is an exothermic reaction?", options: ["Photosynthesis", "Cooking an egg", "Combustion", "Dissolving salt"], correct_index: 2, explanation: "Combustion releases heat energy, making it exothermic.", topic: "Chemical Reactions" },
  { question: "Baking soda is?", options: ["NaCl", "NaOH", "NaHCO₃", "Na₂CO₃"], correct_index: 2, explanation: "Baking soda is sodium bicarbonate (NaHCO₃).", topic: "Acids & Bases" },
  { question: "Which metal is liquid at room temperature?", options: ["Iron", "Mercury", "Sodium", "Gold"], correct_index: 1, explanation: "Mercury (Hg) is the only metal that is liquid at room temperature.", topic: "Metals & Non-metals" },
  { question: "Rusting of iron is?", options: ["Physical change", "Chemical change", "Both", "Neither"], correct_index: 1, explanation: "Rusting involves formation of iron oxide (Fe₂O₃) — a chemical change.", topic: "Chemical Reactions" },
];

// ═══ SCHOOL: Mathematics ═══
const SCHOOL_MATH: Question[] = [
  { question: "Sum of angles in a triangle?", options: ["90°", "180°", "270°", "360°"], correct_index: 1, explanation: "The angles of any triangle always sum to 180°.", topic: "Geometry" },
  { question: "What is the quadratic formula for ax²+bx+c=0?", options: ["x = -b/2a", "x = (-b ± √(b²-4ac))/2a", "x = -c/a", "x = b²-4ac"], correct_index: 1, explanation: "The quadratic formula gives roots of any quadratic equation.", topic: "Algebra" },
  { question: "HCF of 12 and 18?", options: ["2", "3", "6", "36"], correct_index: 2, explanation: "Factors of 12: {1,2,3,4,6,12}. Factors of 18: {1,2,3,6,9,18}. HCF = 6.", topic: "Number System" },
  { question: "sin 90° = ?", options: ["0", "1", "½", "√3/2"], correct_index: 1, explanation: "sin 90° = 1 is a fundamental trigonometric value.", topic: "Trigonometry" },
  { question: "Area of circle with radius r?", options: ["2πr", "πr²", "πd", "4πr²"], correct_index: 1, explanation: "Area of circle = πr². Remember: C = 2πr is the circumference.", topic: "Mensuration" },
  { question: "If P(A) = 0.3, P(not A) = ?", options: ["0.3", "0.7", "1.3", "0"], correct_index: 1, explanation: "P(A) + P(not A) = 1. So P(not A) = 1 - 0.3 = 0.7.", topic: "Probability" },
  { question: "nth term of AP: a, a+d, a+2d, ... ?", options: ["a + nd", "a + (n-1)d", "a × d^n", "a + d/n"], correct_index: 1, explanation: "The nth term of an AP is a + (n-1)d where a is the first term and d is the common difference.", topic: "Progressions" },
  { question: "tan 45° = ?", options: ["0", "1", "√3", "1/√3"], correct_index: 1, explanation: "tan 45° = sin 45° / cos 45° = 1.", topic: "Trigonometry" },
];

const ALL_BANKS: Record<string, Question[]> = {
  DSA: DSA_QUESTIONS,
  Mathematics: MATH_QUESTIONS,
  OOPS: OOPS_QUESTIONS,
  DBMS: DBMS_QUESTIONS,
  Physics: SCHOOL_PHYSICS,
  Chemistry: SCHOOL_CHEMISTRY,
  "School Math": SCHOOL_MATH,
};

export default function Quiz() {
  const { t } = useTranslation();
  const { profile, addXP } = useAuthStore();
  const { addQuizAttempt } = useGlobalStore();
  const isSchool = profile?.student_type === "school";

  const [subject, setSubject] = useState("");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [finished, setFinished] = useState(false);
  const [timer, setTimer] = useState(30);
  const [showXP, setShowXP] = useState(false);
  const [xpAmount, setXpAmount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [wrongQuestionIndices, setWrongQuestionIndices] = useState<Set<number>>(new Set());
  const [totalTimeLeft, setTotalTimeLeft] = useState(0);

  const subjects = isSchool
    ? [
        { name: "Physics", count: SCHOOL_PHYSICS.length, icon: "⚡" },
        { name: "Chemistry", count: SCHOOL_CHEMISTRY.length, icon: "🧪" },
        { name: "School Math", count: SCHOOL_MATH.length, icon: "📐" },
      ]
    : [
        { name: "DSA", count: DSA_QUESTIONS.length, icon: "🔗" },
        { name: "Mathematics", count: MATH_QUESTIONS.length, icon: "📊" },
        { name: "OOPS", count: OOPS_QUESTIONS.length, icon: "🧱" },
        { name: "DBMS", count: DBMS_QUESTIONS.length, icon: "🗄️" },
      ];

  const getQuestions = (subj: string): Question[] => {
    const bank = ALL_BANKS[subj] || DSA_QUESTIONS;
    return [...bank].sort(() => Math.random() - 0.5).slice(0, Math.min(bank.length, 7));
  };

  const startQuiz = (subj: string) => {
    setSubject(subj);
    setQuestions(getQuestions(subj));
    setCurrentQ(0);
    setScore(0);
    setSelected(null);
    setAnswered(false);
    setFinished(false);
    setTimer(30);
    setStreak(0);
    setWrongQuestionIndices(new Set());
    setTotalTimeLeft(0);
  };

  useEffect(() => {
    if (!subject || finished || answered) return;
    if (timer <= 0) { setAnswered(true); return; }
    const interval = setInterval(() => setTimer((t) => t - 1), 1000);
    return () => clearInterval(interval);
  }, [timer, subject, finished, answered]);

  const handleAnswer = (idx: number) => {
    if (answered) return;
    setSelected(idx);
    setAnswered(true);
    if (idx === questions[currentQ].correct_index) {
      setScore((s) => s + 1);
      setStreak((s) => s + 1);
    } else {
      setStreak(0);
      setWrongQuestionIndices((prev) => new Set(prev).add(currentQ));
    }
  };

  const handleNext = async () => {
    // Accumulate remaining time from this question
    setTotalTimeLeft((prev) => prev + timer);
    const updatedTotalTimeLeft = totalTimeLeft + timer;

    if (currentQ < questions.length - 1) {
      setCurrentQ((c) => c + 1);
      setSelected(null);
      setAnswered(false);
      setTimer(30);
    } else {
      setFinished(true);
      const baseXP = score * 10;
      const perfectBonus = score === questions.length ? 30 : 0;
      // Speed bonus: average time left > 15s per question
      const avgTimeLeft = updatedTotalTimeLeft / questions.length;
      const speedBonus = avgTimeLeft > 15 ? 10 : avgTimeLeft > 10 ? 5 : 0;
      const xp = baseXP + perfectBonus + speedBonus;
      setXpAmount(xp);

      // Compute weak topics from actual wrong answers
      const weakTopics = Array.from(wrongQuestionIndices).map((i) => questions[i].topic);
      const uniqueWeakTopics = [...new Set(weakTopics)];

      addQuizAttempt({
        id: crypto.randomUUID(),
        created_at: new Date().toISOString(),
        subject,
        score,
        total: questions.length,
        difficulty: "medium",
        weak_topics: uniqueWeakTopics,
        xp_earned: xp,
      });

      await addXP(xp);
      setShowXP(true);
    }
  };

  // ─── Subject selection ───
  if (!subject) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <h1 className="text-2xl font-extrabold text-foreground flex items-center gap-2">
          <Brain className="w-6 h-6 text-teal-400" />
          <span className="color-flow-text">{t("quiz")}</span>
        </h1>
        <p className="text-muted-foreground text-sm">Choose a subject to test your knowledge</p>

        <div className="grid gap-4">
          {subjects.map((subj) => (
            <GlowCard
              key={subj.name}
              className="p-5 cursor-pointer click-bounce"
              glowColor="rgba(20, 184, 166, 0.1)"
            >
              <button
                onClick={() => startQuiz(subj.name)}
                className="w-full text-left flex items-center justify-between"
              >
                <div className="flex items-center gap-4">
                  <span className="text-2xl">{subj.icon}</span>
                  <div>
                    <p className="font-bold text-foreground">{subj.name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {subj.count} questions • {isSchool ? "NCERT aligned" : "Semester prep"}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
              </button>
            </GlowCard>
          ))}
        </div>
      </div>
    );
  }

  // ─── Results ───
  if (finished) {
    const pct = Math.round((score / questions.length) * 100);
    return (
      <div className="max-w-lg mx-auto space-y-6 animate-scale-in">
        <XPNotification amount={xpAmount} show={showXP} onClose={() => setShowXP(false)} />

        <GlowCard className="p-8 text-center space-y-4" glowColor={pct >= 80 ? "rgba(16,185,129,0.15)" : "rgba(245,158,11,0.15)"}>
          <div className="text-6xl">{pct >= 80 ? "🎉" : pct >= 50 ? "💪" : "📚"}</div>
          <h2 className="text-3xl font-extrabold color-flow-text">
            {score}/{questions.length}
          </h2>
          <p className="text-muted-foreground">
            {pct >= 80 ? "Outstanding! You're crushing it!" : pct >= 50 ? "Good effort, keep grinding!" : "Room for improvement — review the topics."}
          </p>

          <AnimatedBar
            value={pct}
            color={pct >= 80 ? "from-emerald-500 to-teal-400" : pct >= 50 ? "from-amber-500 to-orange-400" : "from-red-500 to-rose-400"}
            height="h-3"
            className="max-w-xs mx-auto"
          />

          <div className="flex gap-4 justify-center pt-2">
            <div className="text-center">
              <p className="text-lg font-bold text-amber-400">+{xpAmount}</p>
              <p className="text-[10px] text-muted-foreground">XP Earned</p>
            </div>
            <div className="text-center">
              <p className="text-lg font-bold text-teal-400">{pct}%</p>
              <p className="text-[10px] text-muted-foreground">Accuracy</p>
            </div>
          </div>

          <div className="flex gap-3 justify-center pt-4">
            <button
              onClick={() => startQuiz(subject)}
              className="px-5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm font-medium hover:bg-white/10 flex items-center gap-2 click-bounce"
            >
              <RotateCcw className="w-4 h-4" /> Retry
            </button>
            <button
              onClick={() => setSubject("")}
              className="px-5 py-2.5 rounded-xl color-flow text-white text-sm font-medium hover:opacity-90 click-bounce"
            >
              New Subject
            </button>
          </div>
        </GlowCard>
      </div>
    );
  }

  // ─── Quiz in progress ───
  const q = questions[currentQ];
  const timerPct = (timer / 30) * 100;

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <XPNotification amount={xpAmount} show={showXP} onClose={() => setShowXP(false)} />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1.5">
            <p className="text-xs text-muted-foreground">{subject} • Q{currentQ + 1}/{questions.length}</p>
            {streak >= 3 && (
              <span className="flex items-center gap-1 text-xs text-orange-400 animate-float">
                <Flame className="w-3 h-3" /> {streak} streak!
              </span>
            )}
          </div>
          <div className="flex gap-1">
            {questions.map((_, i) => (
              <div key={i} className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${i <= currentQ ? "color-flow" : "bg-white/10"}`} />
            ))}
          </div>
        </div>
        <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-bold ml-4 ${timer <= 10 ? "bg-red-500/10 text-red-400" : timer <= 20 ? "bg-amber-500/10 text-amber-400" : "bg-white/5 text-foreground"}`}>
          <Clock className="w-4 h-4" />
          {timer}s
        </div>
      </div>

      {/* Timer bar */}
      <div className="h-1 bg-white/5 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-1000 ${timer <= 10 ? "bg-red-500" : timer <= 20 ? "bg-amber-400" : "bg-teal-400"}`}
          style={{ width: `${timerPct}%` }}
        />
      </div>

      {/* Question Card */}
      <GlowCard className="p-6 animate-fade-in" key={currentQ} glowColor={answered ? (selected === q.correct_index ? "rgba(16,185,129,0.12)" : "rgba(239,68,68,0.12)") : "rgba(20,184,166,0.1)"}>
        <p className="text-xs text-teal-400 mb-2 font-medium">{q.topic}</p>
        <h2 className="text-lg font-bold text-foreground mb-5">{q.question}</h2>

        <div className="space-y-3">
          {q.options.map((opt, i) => {
            let style = "bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20";
            if (answered) {
              if (i === q.correct_index) style = "bg-emerald-500/10 border-emerald-500/30 text-emerald-400";
              else if (i === selected) style = "bg-red-500/10 border-red-500/30 text-red-400";
            } else if (i === selected) {
              style = "bg-teal-500/10 border-teal-500/30";
            }

            return (
              <button
                key={i}
                onClick={() => handleAnswer(i)}
                disabled={answered}
                className={`w-full px-4 py-3 rounded-xl border text-left text-sm font-medium transition-all flex items-center gap-3 click-bounce ${style}`}
              >
                <span className="w-7 h-7 rounded-lg bg-white/5 flex items-center justify-center text-xs font-bold shrink-0">
                  {String.fromCharCode(65 + i)}
                </span>
                <span className="flex-1">{opt}</span>
                {answered && i === q.correct_index && <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />}
                {answered && i === selected && i !== q.correct_index && <XCircle className="w-4 h-4 text-red-400 shrink-0" />}
              </button>
            );
          })}
        </div>

        {answered && (
          <div className="mt-4 p-3 rounded-xl bg-white/5 border border-white/10 animate-fadeIn">
            <p className="text-xs text-muted-foreground">{q.explanation}</p>
          </div>
        )}
      </GlowCard>

      {answered && (
        <button
          onClick={handleNext}
          className="w-full py-3 rounded-xl color-flow text-white font-semibold text-sm hover:opacity-90 flex items-center justify-center gap-2 click-bounce"
        >
          {currentQ < questions.length - 1 ? "Next Question" : "See Results"}
          <ChevronRight className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
