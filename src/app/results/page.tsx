import { getAllStudents, getAssessments } from '@/lib/db';
import { getPhase } from '@/lib/curriculum';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ClipboardCheck, TrendingUp } from 'lucide-react';
import Link from 'next/link';
import type { Student, Assessment } from '@/types';

export default async function ResultsPage() {
  const students = getAllStudents() as Student[];

  const allResults = students.flatMap((student) => {
    const assessments = getAssessments(student.id) as Assessment[];
    return assessments.map((a) => ({ assessment: a, student }));
  });

  // Sort by date desc
  allResults.sort((a, b) => new Date(b.assessment.created_at).getTime() - new Date(a.assessment.created_at).getTime());

  const avgScore = allResults.length > 0
    ? Math.round(allResults.reduce((sum, r) => sum + (r.assessment.score || 0), 0) / allResults.length)
    : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <ClipboardCheck className="w-6 h-6 text-primary" />
          Assessment Results
        </h1>
        <p className="text-muted-foreground text-sm">
          {allResults.length} total assessments across {students.length} students
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-4 pb-4 text-center">
            <p className="text-2xl font-bold">{allResults.length}</p>
            <p className="text-xs text-muted-foreground">Total Assessments</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4 text-center">
            <p className="text-2xl font-bold text-primary">{avgScore}%</p>
            <p className="text-xs text-muted-foreground">Average Score</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4 text-center">
            <p className="text-2xl font-bold">{students.length}</p>
            <p className="text-xs text-muted-foreground">Students</p>
          </CardContent>
        </Card>
      </div>

      {/* Per student */}
      {students.map((student) => {
        const studentAssessments = getAssessments(student.id) as Assessment[];
        if (studentAssessments.length === 0) return null;
        const studentAvg = Math.round(
          studentAssessments.reduce((s, a) => s + (a.score || 0), 0) / studentAssessments.length
        );

        return (
          <div key={student.id}>
            <div className="flex items-center gap-3 mb-3">
              <h2 className="font-semibold text-lg">{student.name}</h2>
              <Badge variant="secondary">{studentAvg}% avg</Badge>
              <Link
                href={`/test/${student.id}`}
                className="ml-auto text-sm text-primary hover:underline"
              >
                New Assessment →
              </Link>
            </div>
            <div className="space-y-2">
              {studentAssessments.map((assessment) => {
                const phase = assessment.phase ? getPhase(assessment.phase) : null;
                const scoreColor =
                  (assessment.score || 0) >= 80 ? 'text-green-600 dark:text-green-400' :
                  (assessment.score || 0) >= 60 ? 'text-amber-600 dark:text-amber-400' :
                  'text-red-600 dark:text-red-400';

                return (
                  <Card key={assessment.id}>
                    <CardContent className="py-3">
                      <div className="flex flex-wrap items-center gap-3 justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-sm">
                              {phase?.name || assessment.phase || 'Assessment'}
                            </p>
                            {assessment.subject && assessment.subject !== 'all' && (
                              <Badge variant="outline" className="text-xs">
                                {phase?.subjects[assessment.subject]?.name || assessment.subject}
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground">{assessment.date}</p>
                          {assessment.notes && (
                            <p className="text-xs text-muted-foreground mt-1">{assessment.notes}</p>
                          )}
                        </div>
                        <div className="text-right">
                          <p className={`text-xl font-bold ${scoreColor}`}>
                            {assessment.score ?? '—'}%
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        );
      })}

      {allResults.length === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <TrendingUp className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <h2 className="font-semibold">No Assessments Yet</h2>
            <p className="text-muted-foreground mt-2 mb-4">
              Run an assessment to track student progress.
            </p>
            {students.length > 0 && (
              <Link href={`/test/${students[0].id}`}>
                <button className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors text-sm">
                  Start First Assessment
                </button>
              </Link>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
