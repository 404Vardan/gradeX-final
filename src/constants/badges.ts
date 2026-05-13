export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string; // emoji
  condition: string;
}

export const BADGES: Badge[] = [
  {
    id: "first_prediction",
    name: "Crystal Ball",
    description: "Made your first prediction",
    icon: "🔮",
    condition: "Make 1 prediction",
  },
  {
    id: "five_predictions",
    name: "Data Nerd",
    description: "Made 5 predictions",
    icon: "📊",
    condition: "Make 5 predictions",
  },
  {
    id: "ten_predictions",
    name: "Prediction Machine",
    description: "Made 10 predictions",
    icon: "🤖",
    condition: "Make 10 predictions",
  },
  {
    id: "streak_3",
    name: "On Fire",
    description: "3-day check-in streak",
    icon: "🔥",
    condition: "3-day streak",
  },
  {
    id: "streak_7",
    name: "Week Warrior",
    description: "7-day check-in streak",
    icon: "⚔️",
    condition: "7-day streak",
  },
  {
    id: "streak_14",
    name: "Fortnight Fighter",
    description: "14-day check-in streak",
    icon: "🛡️",
    condition: "14-day streak",
  },
  {
    id: "streak_30",
    name: "Monthly Monster",
    description: "30-day check-in streak",
    icon: "👑",
    condition: "30-day streak",
  },
  {
    id: "first_quiz",
    name: "Quiz Starter",
    description: "Completed your first quiz",
    icon: "✏️",
    condition: "Complete 1 quiz",
  },
  {
    id: "quiz_perfect",
    name: "Perfect Score",
    description: "Got 100% on a quiz",
    icon: "💯",
    condition: "Score 100% on any quiz",
  },
  {
    id: "low_risk",
    name: "Safe Zone",
    description: "Achieved LOW risk prediction",
    icon: "🟢",
    condition: "Get a LOW risk prediction",
  },
  {
    id: "high_attendance",
    name: "Present & Accounted",
    description: "90%+ attendance in prediction",
    icon: "📋",
    condition: "90%+ attendance",
  },
  {
    id: "gap_crusher",
    name: "Gap Crusher",
    description: "Reduced predicted gap by 50%+",
    icon: "💪",
    condition: "Reduce gap by 50%+",
  },
  {
    id: "level_3",
    name: "Consistent",
    description: "Reached Level 3",
    icon: "⭐",
    condition: "Reach Level 3",
  },
  {
    id: "level_5",
    name: "Academic Weapon",
    description: "Reached Level 5",
    icon: "🏆",
    condition: "Reach Level 5",
  },
  {
    id: "community_first",
    name: "Voice Heard",
    description: "Made your first community post",
    icon: "📢",
    condition: "Post in community",
  },
];
