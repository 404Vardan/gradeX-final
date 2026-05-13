// ─── Prediction Engine ─── Two completely separate models for school vs college

export interface CollegeInput {
  attendance: number;       // 0–100
  internalMarks: number;    // 0–100
  prevSemMarks: number | null; // 0–100 or null
  studyHours: number;       // 0–25
  assignmentRate: number;   // 0–100
  targetScore: number;      // 0–10 (CGPA)
}

export interface SchoolInput {
  attendance: number;        // 0–100
  unitTestMarks: number;     // 0–100
  homeworkCompletion: number; // 0–100
  studyHours: number;        // 0–14
  classParticipation: number; // 0–100
  targetScore: number;       // 0–100 (percentage)
}

export interface PredictionResult {
  predictedScore: number;
  gap: number;
  riskLevel: "HIGH" | "MEDIUM" | "LOW";
  feasibility: number;
  biggestWeakness: string;
  factors: { name: string; value: number; max: number; weight: number; deficit: number }[];
}

// ─── College Model ───
export function predictCollege(input: CollegeInput): PredictionResult {
  const { attendance, internalMarks, prevSemMarks, studyHours, assignmentRate, targetScore } = input;

  // Weights
  let wAttendance = 0.30;
  let wInternal = 0.25;
  let wPrevSem = 0.15;
  const wStudy = 0.15;
  const wAssignment = 0.10;

  // Redistribute prev sem weight if null
  if (prevSemMarks === null || prevSemMarks === undefined) {
    wAttendance += 0.05;
    wInternal += 0.05;
    wPrevSem = 0;
  }

  const attendanceNorm = attendance / 100;
  const internalNorm = internalMarks / 100;
  const prevSemNorm = prevSemMarks !== null && prevSemMarks !== undefined ? prevSemMarks / 100 : 0;
  const studyNorm = Math.min(studyHours, 25) / 25;
  const assignNorm = assignmentRate / 100;

  let predicted =
    attendanceNorm * wAttendance +
    internalNorm * wInternal +
    prevSemNorm * wPrevSem +
    studyNorm * wStudy +
    assignNorm * wAssignment;

  // Attendance bonus (in CGPA points, so scale appropriately)
  let bonus = 0;
  if (attendance >= 90) bonus = 3;
  else if (attendance >= 75) bonus = 0;
  else bonus = -5;

  // Convert to 10-point CGPA scale
  predicted = predicted * 10 + bonus * 0.1;
  predicted = Math.max(0, Math.min(10, Math.round(predicted * 100) / 100));

  const target10 = Math.min(10, Math.max(0, targetScore));
  const gap = Math.round((target10 - predicted) * 100) / 100;

  // Risk levels
  let riskLevel: "HIGH" | "MEDIUM" | "LOW" = "LOW";
  if (predicted < 5) riskLevel = "HIGH";
  else if (predicted < 7) riskLevel = "MEDIUM";

  // Feasibility
  const feasibility = Math.max(0, Math.min(100, Math.round(100 - Math.abs(gap) * 15)));

  // Biggest weakness by percentage deficit
  const factors = [
    { name: "Attendance", value: attendance, max: 100, weight: wAttendance, deficit: ((1 - attendance / 100) * 100) },
    { name: "Internal Marks", value: internalMarks, max: 100, weight: wInternal, deficit: ((1 - internalMarks / 100) * 100) },
    { name: "Previous Semester", value: prevSemMarks ?? 0, max: 100, weight: wPrevSem, deficit: prevSemMarks !== null ? ((1 - prevSemMarks / 100) * 100) : 0 },
    { name: "Study Hours", value: studyHours, max: 25, weight: wStudy, deficit: ((1 - Math.min(studyHours, 25) / 25) * 100) },
    { name: "Assignments", value: assignmentRate, max: 100, weight: wAssignment, deficit: ((1 - assignmentRate / 100) * 100) },
  ];

  const activeFacs = factors.filter(f => f.weight > 0);
  const sorted = [...activeFacs].sort((a, b) => b.deficit - a.deficit);
  const biggestWeakness = sorted[0]?.name || "None";

  return { predictedScore: predicted, gap, riskLevel, feasibility, biggestWeakness, factors };
}

// ─── School Model ───
export function predictSchool(input: SchoolInput): PredictionResult {
  const { attendance, unitTestMarks, homeworkCompletion, studyHours, classParticipation, targetScore } = input;

  const wAttendance = 0.35;
  const wUnitTest = 0.30;
  const wHomework = 0.15;
  const wStudy = 0.12;
  const wParticipation = 0.08;

  const attendanceNorm = attendance / 100;
  const unitNorm = unitTestMarks / 100;
  const homeworkNorm = homeworkCompletion / 100;
  const studyNorm = Math.min(studyHours, 14) / 14;
  const participationNorm = classParticipation / 100;

  let predicted =
    attendanceNorm * wAttendance +
    unitNorm * wUnitTest +
    homeworkNorm * wHomework +
    studyNorm * wStudy +
    participationNorm * wParticipation;

  // Convert to percentage (0–100)
  predicted = Math.round(predicted * 1000) / 10;
  predicted = Math.max(0, Math.min(100, predicted));

  const target100 = Math.min(100, Math.max(0, targetScore));
  const gap = Math.round((target100 - predicted) * 10) / 10;

  // Risk: HIGH if below board passing (60%)
  let riskLevel: "HIGH" | "MEDIUM" | "LOW" = "LOW";
  if (predicted < 60) riskLevel = "HIGH";
  else if (predicted < 75) riskLevel = "MEDIUM";

  const feasibility = Math.max(0, Math.min(100, Math.round(100 - Math.abs(gap) * 1.5)));

  const factors = [
    { name: "Attendance", value: attendance, max: 100, weight: wAttendance, deficit: ((1 - attendance / 100) * 100) },
    { name: "Unit Test Marks", value: unitTestMarks, max: 100, weight: wUnitTest, deficit: ((1 - unitTestMarks / 100) * 100) },
    { name: "Homework Completion", value: homeworkCompletion, max: 100, weight: wHomework, deficit: ((1 - homeworkCompletion / 100) * 100) },
    { name: "Study Hours", value: studyHours, max: 14, weight: wStudy, deficit: ((1 - Math.min(studyHours, 14) / 14) * 100) },
    { name: "Class Participation", value: classParticipation, max: 100, weight: wParticipation, deficit: ((1 - classParticipation / 100) * 100) },
  ];

  const sorted = [...factors].sort((a, b) => b.deficit - a.deficit);
  const biggestWeakness = sorted[0]?.name || "None";

  return { predictedScore: predicted, gap, riskLevel, feasibility, biggestWeakness, factors };
}
