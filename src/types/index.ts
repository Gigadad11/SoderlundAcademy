export interface Skill {
  id: string;
  name: string;
  description: string;
  milestoneAge?: number;
  assessmentType: 'observation' | 'verbal' | 'written' | 'project';
  assessmentPrompts: string[];
  prerequisites?: string[];
  resources?: string[];
}

export interface Subject {
  name: string;
  skills: Skill[];
}

export interface CurriculumPhase {
  id: string;
  name: string;
  ageRange: string;
  gradeEquivalent: string;
  description: string;
  subjects: {
    [subject: string]: Subject;
  };
}

export type SkillStatus = 'not_started' | 'in_progress' | 'mastered';

export interface Student {
  id: number;
  name: string;
  birth_date: string | null;
  created_at: string;
}

export interface SkillProgress {
  id: number;
  student_id: number;
  skill_id: string;
  status: SkillStatus;
  mastered_at: string | null;
  notes: string | null;
  updated_at: string;
}

export interface Assessment {
  id: number;
  student_id: number;
  date: string;
  phase: string | null;
  subject: string | null;
  score: number | null;
  notes: string | null;
  created_at: string;
}

export interface AnnualReview {
  id: number;
  student_id: number;
  year: number;
  grade_equivalent: string | null;
  overall_score: number | null;
  subject_scores: string | null;
  notes: string | null;
  created_at: string;
}

export interface FullSkill extends Skill {
  fullId: string;    // e.g. "phase0.math.count_to_5"
  phaseId: string;
  phaseName: string;
  subjectKey: string;
  subjectName: string;
}
