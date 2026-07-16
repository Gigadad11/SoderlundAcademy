import { notFound } from 'next/navigation';
import { getStudentById } from '@/lib/db';
import { getAllPhases, getAgeFromBirthDate, getCurrentPhase } from '@/lib/curriculum';
import AssessmentClient from '@/components/AssessmentClient';
import type { Student } from '@/types';

export default async function TestPage({
  params,
}: {
  params: Promise<{ studentId: string }>;
}) {
  const { studentId } = await params;
  const student = getStudentById(Number(studentId)) as Student | undefined;
  if (!student) notFound();

  const phases = getAllPhases();
  const age = student.birth_date ? getAgeFromBirthDate(student.birth_date) : null;
  const defaultPhase = age !== null ? getCurrentPhase(age) : phases[0];

  return (
    <AssessmentClient
      student={student}
      phases={phases}
      defaultPhaseId={defaultPhase.id}
    />
  );
}
