import Link from 'next/link';
import { getAllStudents } from '@/lib/db';
import { getSkillProgressMap } from '@/lib/db';
import { getAllPhases, getAgeFromBirthDate, getCurrentPhase, calculatePhaseProgress } from '@/lib/curriculum';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import ProgressRing from '@/components/ProgressRing';
import { Users, BookOpen, Plus, TrendingUp, Star } from 'lucide-react';
import type { Student } from '@/types';

function getAge(birthDate: string | null): number | null {
  if (!birthDate) return null;
  return getAgeFromBirthDate(birthDate);
}

async function getStudentsWithProgress() {
  const students = getAllStudents() as Student[];
  return Promise.all(
    students.map(async (student) => {
      const progressMap = getSkillProgressMap(student.id);
      const age = getAge(student.birth_date);
      const currentPhase = age !== null ? getCurrentPhase(age) : getAllPhases()[0];
      const progress = calculatePhaseProgress(currentPhase.id, progressMap);
      const masteredTotal = [...progressMap.values()].filter(p => p.status === 'mastered').length;
      return { student, age, currentPhase, progress, masteredTotal };
    })
  );
}

export default async function Dashboard() {
  const studentsData = await getStudentsWithProgress();
  const phases = getAllPhases();

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Soderlund Academy — Home School Hub</p>
        </div>
        <Link href="/students/new">
          <Button className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Add Student
          </Button>
        </Link>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Users className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{studentsData.length}</p>
                <p className="text-xs text-muted-foreground">Students</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                <Star className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {studentsData.reduce((sum, s) => sum + s.masteredTotal, 0)}
                </p>
                <p className="text-xs text-muted-foreground">Skills Mastered</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <BookOpen className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-2xl font-bold">{phases.length}</p>
                <p className="text-xs text-muted-foreground">Phases</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-100 dark:bg-amber-900/30 rounded-lg">
                <TrendingUp className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {studentsData.length > 0
                    ? Math.round(
                        studentsData.reduce((sum, s) => sum + s.progress.percentage, 0) /
                          studentsData.length
                      )
                    : 0}%
                </p>
                <p className="text-xs text-muted-foreground">Avg Progress</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Student Cards */}
      {studentsData.length === 0 ? (
        <Card className="text-center py-16">
          <CardContent>
            <GraduationCapIcon />
            <h2 className="text-xl font-semibold mt-4">No Students Yet</h2>
            <p className="text-muted-foreground mt-2 mb-6">
              Add your first student to start tracking their homeschool journey.
            </p>
            <Link href="/students/new">
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Add First Student
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {studentsData.map(({ student, age, currentPhase, progress, masteredTotal }) => (
            <Link key={student.id} href={`/students/${student.id}`}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer border-border">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{student.name}</CardTitle>
                      <p className="text-sm text-muted-foreground">
                        {age !== null ? `Age ${age}` : 'Age not set'}
                      </p>
                    </div>
                    <Badge variant="secondary">{currentPhase.name}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-4">
                    <ProgressRing
                      percentage={progress.percentage}
                      size={70}
                      strokeWidth={7}
                    />
                    <div className="flex-1 space-y-1">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Phase Progress</span>
                        <span className="font-medium">{progress.mastered}/{progress.total}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Total Mastered</span>
                        <span className="font-medium text-green-600 dark:text-green-400">{masteredTotal}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Grade Level</span>
                        <span className="font-medium">{currentPhase.gradeEquivalent}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {/* Curriculum Overview */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Curriculum Overview</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {phases.map((phase) => (
            <Link key={phase.id} href={`/curriculum?phase=${phase.id}`}>
              <Card className="hover:shadow-sm transition-shadow cursor-pointer">
                <CardContent className="pt-4 pb-4">
                  <div className="flex items-start justify-between mb-1">
                    <h3 className="font-medium text-sm">{phase.name}</h3>
                  </div>
                  <p className="text-xs text-muted-foreground">Ages {phase.ageRange}</p>
                  <p className="text-xs text-primary mt-1">{phase.gradeEquivalent}</p>
                  <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{phase.description}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

function GraduationCapIcon() {
  return (
    <div className="flex justify-center">
      <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
        <Users className="w-8 h-8 text-primary" />
      </div>
    </div>
  );
}
