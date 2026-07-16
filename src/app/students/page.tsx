import Link from 'next/link';
import { getAllStudents } from '@/lib/db';
import { getSkillProgressMap } from '@/lib/db';
import { getAgeFromBirthDate, getCurrentPhase, calculatePhaseProgress } from '@/lib/curriculum';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, User } from 'lucide-react';
import type { Student } from '@/types';
import ProgressRing from '@/components/ProgressRing';

export default async function StudentsPage() {
  const students = getAllStudents() as Student[];

  const studentsWithProgress = students.map((student) => {
    const progressMap = getSkillProgressMap(student.id);
    const age = student.birth_date ? getAgeFromBirthDate(student.birth_date) : null;
    const currentPhase = age !== null ? getCurrentPhase(age) : getCurrentPhase(0);
    const progress = calculatePhaseProgress(currentPhase.id, progressMap);
    return { student, age, currentPhase, progress };
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Students</h1>
          <p className="text-muted-foreground text-sm">{students.length} enrolled</p>
        </div>
        <Link href="/students/new">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Add Student
          </Button>
        </Link>
      </div>

      {students.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <User className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <h2 className="font-semibold text-lg">No Students Yet</h2>
            <p className="text-muted-foreground mb-4">Add your first student to get started.</p>
            <Link href="/students/new">
              <Button><Plus className="w-4 h-4 mr-2" />Add Student</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {studentsWithProgress.map(({ student, age, currentPhase, progress }) => (
            <Link key={student.id} href={`/students/${student.id}`}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="pt-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                      <User className="w-6 h-6 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold truncate">{student.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {age !== null ? `Age ${age}` : 'Age not set'}
                      </p>
                      <Badge variant="secondary" className="text-xs mt-1">
                        {currentPhase.gradeEquivalent}
                      </Badge>
                    </div>
                    <ProgressRing percentage={progress.percentage} size={55} strokeWidth={6} />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
