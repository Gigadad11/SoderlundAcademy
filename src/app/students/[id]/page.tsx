import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getStudentById, getSkillProgressMap, getAnnualReviews } from '@/lib/db';
import {
  getAllPhases,
  getAgeFromBirthDate,
  getCurrentPhase,
  calculatePhaseProgress,
  calculateSubjectProgress,
} from '@/lib/curriculum';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import ProgressRing from '@/components/ProgressRing';
import SkillTree from '@/components/SkillTree';
import StudentActions from '@/components/StudentActions';
import { ArrowLeft, ClipboardCheck, Calendar, LineChart, BookOpen } from 'lucide-react';
import type { Student, AnnualReview } from '@/types';

export default async function StudentProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const student = getStudentById(Number(id)) as Student | undefined;
  if (!student) notFound();

  const progressMap = getSkillProgressMap(student.id);
  const reviews = getAnnualReviews(student.id) as AnnualReview[];
  const age = student.birth_date ? getAgeFromBirthDate(student.birth_date) : null;
  const currentPhase = age !== null ? getCurrentPhase(age) : getCurrentPhase(0);
  const phaseProgress = calculatePhaseProgress(currentPhase.id, progressMap);
  const phases = getAllPhases();

  const totalMastered = [...progressMap.values()].filter((p: any) => p.status === 'mastered').length;
  const totalInProgress = [...progressMap.values()].filter((p: any) => p.status === 'in_progress').length;

  return (
    <div className="space-y-6">
      {/* Back */}
      <Link href="/" className="flex items-center gap-2 text-muted-foreground hover:text-foreground text-sm">
        <ArrowLeft className="w-4 h-4" />
        Dashboard
      </Link>

      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{student.name}</h1>
          <div className="flex flex-wrap gap-2 mt-1">
            {age !== null && <Badge variant="secondary">Age {age}</Badge>}
            <Badge>{currentPhase.gradeEquivalent}</Badge>
            <Badge variant="outline">{currentPhase.name}</Badge>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`/test/${student.id}`}>
            <Button variant="outline" className="gap-2">
              <ClipboardCheck className="w-4 h-4" />
              Assessment
            </Button>
          </Link>
          <Link href={`/review/${student.id}`}>
            <Button variant="outline" className="gap-2">
              <Calendar className="w-4 h-4" />
              Annual Review
            </Button>
          </Link>
          <Link href={`/timeline/${student.id}`}>
            <Button variant="outline" className="gap-2">
              <LineChart className="w-4 h-4" />
              Timeline
            </Button>
          </Link>
          <StudentActions studentId={student.id} studentName={student.name} />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4 pb-4 text-center">
            <p className="text-2xl font-bold text-green-600 dark:text-green-400">{totalMastered}</p>
            <p className="text-xs text-muted-foreground">Skills Mastered</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4 text-center">
            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{totalInProgress}</p>
            <p className="text-xs text-muted-foreground">In Progress</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4 text-center">
            <p className="text-2xl font-bold text-primary">{phaseProgress.percentage}%</p>
            <p className="text-xs text-muted-foreground">Phase Complete</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4 text-center">
            <p className="text-2xl font-bold">{reviews.length}</p>
            <p className="text-xs text-muted-foreground">Annual Reviews</p>
          </CardContent>
        </Card>
      </div>

      {/* Phase Progress by Subject */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-primary" />
            Current Phase: {currentPhase.name}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-6 justify-center sm:justify-start">
            {Object.entries(currentPhase.subjects).map(([subjectKey, subject]) => {
              const subjectProgress = calculateSubjectProgress(
                currentPhase.id,
                subjectKey,
                progressMap
              );
              return (
                <ProgressRing
                  key={subjectKey}
                  percentage={subjectProgress.percentage}
                  size={80}
                  strokeWidth={8}
                  label={subject.name}
                  sublabel={`${subjectProgress.mastered}/${subjectProgress.total}`}
                />
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Skill Tree Tabs */}
      <Tabs defaultValue={currentPhase.id}>
        <TabsList className="flex flex-wrap h-auto gap-1 mb-4">
          {phases.map((phase) => {
            const pp = calculatePhaseProgress(phase.id, progressMap);
            return (
              <TabsTrigger key={phase.id} value={phase.id} className="text-xs">
                {phase.name.split(' ')[0]}
                {pp.mastered > 0 && (
                  <Badge variant="secondary" className="ml-1 text-xs px-1 py-0">
                    {pp.percentage}%
                  </Badge>
                )}
              </TabsTrigger>
            );
          })}
        </TabsList>
        {phases.map((phase) => (
          <TabsContent key={phase.id} value={phase.id}>
            <SkillTree
              phase={phase}
              progressMap={Object.fromEntries(progressMap)}
              studentId={student.id}
            />
          </TabsContent>
        ))}
      </Tabs>

      {/* Annual Reviews */}
      {reviews.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Annual Review History</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {reviews.map((review) => {
                const scores = review.subject_scores
                  ? JSON.parse(review.subject_scores)
                  : {};
                return (
                  <div
                    key={review.id}
                    className="flex items-center justify-between p-3 bg-muted rounded-lg"
                  >
                    <div>
                      <p className="font-medium">{review.year} Annual Review</p>
                      <p className="text-sm text-muted-foreground">
                        Grade Equivalent: {review.grade_equivalent}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-primary">
                        {review.overall_score}%
                      </p>
                      <p className="text-xs text-muted-foreground">Overall Score</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
