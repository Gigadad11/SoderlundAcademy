import { CurriculumPhase, FullSkill, Skill } from '@/types';
import phase0 from '@/data/curriculum/phase0.json';
import phase1 from '@/data/curriculum/phase1.json';
import phase2 from '@/data/curriculum/phase2.json';
import phase3 from '@/data/curriculum/phase3.json';
import phase4 from '@/data/curriculum/phase4.json';
import phase5 from '@/data/curriculum/phase5.json';
import phase6 from '@/data/curriculum/phase6.json';

const phases: CurriculumPhase[] = [
  phase0 as CurriculumPhase,
  phase1 as CurriculumPhase,
  phase2 as CurriculumPhase,
  phase3 as CurriculumPhase,
  phase4 as CurriculumPhase,
  phase5 as CurriculumPhase,
  phase6 as CurriculumPhase,
];

const phaseMap = new Map<string, CurriculumPhase>();
for (const phase of phases) {
  phaseMap.set(phase.id, phase);
}

export function getAllPhases(): CurriculumPhase[] {
  return phases;
}

export function getPhase(phaseId: string): CurriculumPhase | undefined {
  return phaseMap.get(phaseId);
}

export function getAllSkills(): FullSkill[] {
  const skills: FullSkill[] = [];
  for (const phase of phases) {
    for (const [subjectKey, subject] of Object.entries(phase.subjects)) {
      for (const skill of subject.skills) {
        skills.push({
          ...skill,
          fullId: `${phase.id}.${subjectKey}.${skill.id}`,
          phaseId: phase.id,
          phaseName: phase.name,
          subjectKey,
          subjectName: subject.name,
        });
      }
    }
  }
  return skills;
}

export function getSkillById(fullId: string): FullSkill | undefined {
  return getAllSkills().find((s) => s.fullId === fullId);
}

export function getPhaseForAge(age: number): CurriculumPhase[] {
  return phases.filter((phase) => {
    const [minAge, maxAge] = phase.ageRange.split('-').map(Number);
    return age >= minAge && age <= maxAge;
  });
}

export function getSkillsForPhase(phaseId: string): FullSkill[] {
  const phase = phaseMap.get(phaseId);
  if (!phase) return [];

  const skills: FullSkill[] = [];
  for (const [subjectKey, subject] of Object.entries(phase.subjects)) {
    for (const skill of subject.skills) {
      skills.push({
        ...skill,
        fullId: `${phaseId}.${subjectKey}.${skill.id}`,
        phaseId,
        phaseName: phase.name,
        subjectKey,
        subjectName: subject.name,
      });
    }
  }
  return skills;
}

export function calculatePhaseProgress(
  phaseId: string,
  progressMap: Map<string, any>
): { total: number; mastered: number; inProgress: number; percentage: number } {
  const skills = getSkillsForPhase(phaseId);
  let mastered = 0;
  let inProgress = 0;

  for (const skill of skills) {
    const progress = progressMap.get(skill.fullId);
    if (progress?.status === 'mastered') mastered++;
    else if (progress?.status === 'in_progress') inProgress++;
  }

  return {
    total: skills.length,
    mastered,
    inProgress,
    percentage: skills.length > 0 ? Math.round((mastered / skills.length) * 100) : 0,
  };
}

export function calculateSubjectProgress(
  phaseId: string,
  subjectKey: string,
  progressMap: Map<string, any>
): { total: number; mastered: number; percentage: number } {
  const phase = phaseMap.get(phaseId);
  if (!phase) return { total: 0, mastered: 0, percentage: 0 };

  const subject = phase.subjects[subjectKey];
  if (!subject) return { total: 0, mastered: 0, percentage: 0 };

  let mastered = 0;
  for (const skill of subject.skills) {
    const fullId = `${phaseId}.${subjectKey}.${skill.id}`;
    const progress = progressMap.get(fullId);
    if (progress?.status === 'mastered') mastered++;
  }

  return {
    total: subject.skills.length,
    mastered,
    percentage: subject.skills.length > 0 ? Math.round((mastered / subject.skills.length) * 100) : 0,
  };
}

export function getAgeFromBirthDate(birthDate: string): number {
  const birth = new Date(birthDate);
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const monthDiff = now.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

export function getCurrentPhase(age: number): CurriculumPhase {
  const matching = getPhaseForAge(age);
  if (matching.length > 0) return matching[matching.length - 1];
  if (age < 0) return phases[0];
  return phases[phases.length - 1];
}
