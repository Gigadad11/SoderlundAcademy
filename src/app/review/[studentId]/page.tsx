import { notFound } from 'next/navigation';
import { getStudentById, getAnnualReviews, getSkillProgressMap } from '@/lib/db';
import { getAllPhases, getCurrentPhase, getAgeFromBirthDate, calculatePhaseProgress } from '@/lib/curriculum';
import AnnualReviewClient from '@/components/AnnualReviewClient';
import type { Student, AnnualReview } from '@/types';

export default async function ReviewPage({
  params,
}: {
  params: Promise<{ studentId: string }>;
}) {
  const { studentId } = await params;
  const student = getStudentById(Number(studentId)) as Student | undefined;
  if (!student) notFound();

  const reviews = getAnnualReviews(student.id) as AnnualReview[];
  const phases = getAllPhases();
  const progressMap = getSkillProgressMap(student.id);
  const age = student.birth_date ? getAgeFromBirthDate(student.birth_date) : null;
  const currentPhase = age !== null ? getCurrentPhase(age) : phases[0];

  // Calculate current subject progress for auto-scoring
  const subjectScores: Record<string, number> = {};
  for (const [subjectKey, subject] of Object.entries(currentPhase.subjects)) {
    let mastered = 0;
    for (const skill of subject.skills) {
      const fullId = `${currentPhase.id}.${subjectKey}.${skill.id}`;
      if (progressMap.get(fullId)?.status === 'mastered') mastered++;
    }
    subjectScores[subjectKey] = subject.skills.length > 0
      ? Math.round((mastered / subject.skills.length) * 100)
      : 0;
  }

  const overallProgress = calculatePhaseProgress(currentPhase.id, progressMap);

  return (
    <AnnualReviewClient
      student={student}
      reviews={reviews}
      currentPhase={currentPhase}
      suggestedSubjectScores={subjectScores}
      suggestedOverall={overallProgress.percentage}
    />
  );
}
