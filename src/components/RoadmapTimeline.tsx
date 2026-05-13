interface RoadmapWeek {
  week: number;
  title: string;
  tasks: string[];
}

interface RoadmapTimelineProps {
  roadmap: RoadmapWeek[];
}

export function RoadmapTimeline({ roadmap }: RoadmapTimelineProps) {
  if (!roadmap || roadmap.length === 0) return null;

  const weekColors = [
    "from-purple-500 to-violet-500",
    "from-blue-500 to-cyan-500",
    "from-emerald-500 to-green-500",
    "from-amber-500 to-orange-500",
  ];

  return (
    <div className="space-y-4">
      {roadmap.map((week, i) => (
        <div key={week.week} className="relative flex gap-4 animate-fade-in" style={{ animationDelay: `${i * 150}ms` }}>
          {/* Timeline line */}
          <div className="flex flex-col items-center">
            <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${weekColors[i % 4]} flex items-center justify-center text-white font-bold text-sm shadow-lg`}>
              W{week.week}
            </div>
            {i < roadmap.length - 1 && (
              <div className="w-0.5 flex-1 bg-gradient-to-b from-white/20 to-transparent mt-2" />
            )}
          </div>

          {/* Content */}
          <div className="flex-1 pro-card p-4 mb-4">
            <h4 className="font-semibold text-sm text-foreground mb-2">{week.title}</h4>
            <ul className="space-y-1.5">
              {week.tasks.map((task, j) => (
                <li key={j} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <span className="text-teal-400 mt-0.5">▸</span>
                  {task}
                </li>
              ))}
            </ul>
          </div>
        </div>
      ))}
    </div>
  );
}
