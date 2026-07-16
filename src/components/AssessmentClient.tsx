'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import type { CurriculumPhase, Student, Skill } from '@/types';
import { ArrowLeft, ArrowRight, CheckCircle, XCircle, MinusCircle, ClipboardCheck } from 'lucide-react';

interface AssessmentClientProps {
  student: Student;
  phases: CurriculumPhase[];
  defaultPhaseId: string;
}

type SkillResult = 'pass' | 'partial' | 'not_yet';

interface SkillWithResult {
  fullId: string;
  skill: Skill;
  subjectKey: string;
  result?: SkillResult;
}

export default function AssessmentClient({
  student,
  phases,
  defaultPhaseId,
}: AssessmentClientProps) {
  const [selectedPhaseId, setSelectedPhaseId] = useState(defaultPhaseId);
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [step, setStep] = useState<'setup' | 'testing' | 'summary'>('setup');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [results, setResults] = useState<Record<string, SkillResult>>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const phase = phases.find((p) => p.id === selectedPhaseId)!;
  const subjects = phase ? Object.entries(phase.subjects) : [];

  // Build skill list
  const skillsToAssess: SkillWithResult[] = selectedSubject
    ? (phase.subjects[selectedSubject]?.skills || []).map((skill) => ({
        fullId: `${phase.id}.${selectedSubject}.${skill.id}`,
        skill,
        subjectKey: selectedSubject,
      }))
    : subjects.flatMap(([subjectKey, subject]) =>
        subject.skills.map((skill) => ({
          fullId: `${phase.id}.${subjectKey}.${skill.id}`,
          skill,
          subjectKey,
        }))
      );

  const currentSkill = skillsToAssess[currentIndex];
  const progress = ((currentIndex) / skillsToAssess.length) * 100;

  function recordResult(result: SkillResult) {
    setResults((prev) => ({ ...prev, [currentSkill.fullId]: result }));
    if (currentIndex < skillsToAssess.length - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      setStep('summary');
    }
  }

  async function saveResults() {
    setSaving(true);
    const today = new Date().toISOString().split('T')[0];

    // Save each skill progress
    for (const [skillId, result] of Object.entries(results)) {
      const status =
        result === 'pass' ? 'mastered' :
        result === 'partial' ? 'in_progress' :
        'not_started';

      await fetch('/api/skills', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId: student.id, skillId, status }),
      });
    }

    // Save assessment record
    const passCount = Object.values(results).filter((r) => r === 'pass').length;
    const score = Math.round((passCount / skillsToAssess.length) * 100);

    await fetch('/api/assessments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studentId: student.id,
        date: today,
        phase: phase.id,
        subject: selectedSubject || 'all',
        score,
      }),
    });

    setSaving(false);
    setSaved(true);
  }

  const passCount = Object.values(results).filter((r) => r === 'pass').length;
  const partialCount = Object.values(results).filter((r) => r === 'partial').length;
  const failCount = Object.values(results).filter((r) => r === 'not_yet').length;
  const score = skillsToAssess.length > 0
    ? Math.round((passCount / skillsToAssess.length) * 100)
    : 0;

  if (step === 'setup') {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <Link href={`/students/${student.id}`} className="flex items-center gap-2 text-muted-foreground hover:text-foreground text-sm">
          <ArrowLeft className="w-4 h-4" />
          Back to {student.name}
        </Link>

        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <ClipboardCheck className="w-6 h-6 text-primary" />
            Assessment
          </h1>
          <p className="text-muted-foreground text-sm">for {student.name}</p>
        </div>

        <Card>
          <CardHeader><CardTitle>Select Phase</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {phases.map((p) => (
                <button
                  key={p.id}
                  onClick={() => { setSelectedPhaseId(p.id); setSelectedSubject(null); }}
                  className={`p-3 rounded-lg border text-left transition-colors ${
                    selectedPhaseId === p.id
                      ? 'border-primary bg-primary/10'
                      : 'border-border hover:bg-accent'
                  }`}
                >
                  <p className="font-medium text-sm">{p.name}</p>
                  <p className="text-xs text-muted-foreground">Ages {p.ageRange}</p>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Select Subject (optional)</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setSelectedSubject(null)}
                className={`p-3 rounded-lg border text-left transition-colors ${
                  !selectedSubject ? 'border-primary bg-primary/10' : 'border-border hover:bg-accent'
                }`}
              >
                <p className="font-medium text-sm">All Subjects</p>
                <p className="text-xs text-muted-foreground">
                  {Object.values(phase.subjects).reduce((s, sub) => s + sub.skills.length, 0)} skills
                </p>
              </button>
              {subjects.map(([key, subject]) => (
                <button
                  key={key}
                  onClick={() => setSelectedSubject(key)}
                  className={`p-3 rounded-lg border text-left transition-colors ${
                    selectedSubject === key ? 'border-primary bg-primary/10' : 'border-border hover:bg-accent'
                  }`}
                >
                  <p className="font-medium text-sm">{subject.name}</p>
                  <p className="text-xs text-muted-foreground">{subject.skills.length} skills</p>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Button
          onClick={() => { setStep('testing'); setCurrentIndex(0); setResults({}); }}
          className="w-full"
          disabled={skillsToAssess.length === 0}
        >
          Start Assessment ({skillsToAssess.length} skills)
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    );
  }

  if (step === 'testing' && currentSkill) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setStep('setup')}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Exit
          </button>
          <span className="text-sm text-muted-foreground">
            {currentIndex + 1} / {skillsToAssess.length}
          </span>
        </div>

        <Progress value={progress} className="h-2" />

        <Card>
          <CardHeader>
            <div className="flex flex-wrap gap-2 items-center mb-2">
              <Badge>{phase.subjects[currentSkill.subjectKey]?.name}</Badge>
              <Badge variant="outline">{currentSkill.skill.assessmentType}</Badge>
              {currentSkill.skill.milestoneAge && (
                <Badge variant="secondary">Age {currentSkill.skill.milestoneAge}</Badge>
              )}
            </div>
            <CardTitle>{currentSkill.skill.name}</CardTitle>
            <p className="text-sm text-muted-foreground">{currentSkill.skill.description}</p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <p className="font-medium text-sm mb-3">Assessment Prompts:</p>
              <ul className="space-y-2">
                {currentSkill.skill.assessmentPrompts.map((prompt, i) => (
                  <li key={i} className="flex gap-2 text-sm">
                    <span className="text-primary font-medium shrink-0">{i + 1}.</span>
                    {prompt}
                  </li>
                ))}
              </ul>
            </div>

            {currentSkill.skill.resources && currentSkill.skill.resources.length > 0 && (
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-1">Resources:</p>
                <div className="flex flex-wrap gap-1">
                  {currentSkill.skill.resources.map((r, i) => (
                    <span key={i} className="text-xs bg-accent px-2 py-0.5 rounded">
                      {r}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-border">
              <Button
                onClick={() => recordResult('pass')}
                className="bg-green-600 hover:bg-green-700 text-white flex-col h-auto py-3 gap-1"
              >
                <CheckCircle className="w-5 h-5" />
                <span className="text-xs">Pass</span>
              </Button>
              <Button
                onClick={() => recordResult('partial')}
                variant="outline"
                className="flex-col h-auto py-3 gap-1 border-amber-400 text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/20"
              >
                <MinusCircle className="w-5 h-5" />
                <span className="text-xs">Partial</span>
              </Button>
              <Button
                onClick={() => recordResult('not_yet')}
                variant="outline"
                className="flex-col h-auto py-3 gap-1 border-red-300 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
              >
                <XCircle className="w-5 h-5" />
                <span className="text-xs">Not Yet</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Previous results */}
        {Object.keys(results).length > 0 && (
          <div className="flex flex-wrap gap-1">
            {skillsToAssess.slice(0, currentIndex).map((s, i) => {
              const r = results[s.fullId];
              return (
                <div
                  key={i}
                  className={`w-3 h-3 rounded-full ${
                    r === 'pass' ? 'bg-green-500' :
                    r === 'partial' ? 'bg-amber-400' :
                    'bg-red-400'
                  }`}
                  title={`${s.skill.name}: ${r}`}
                />
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // Summary
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Assessment Complete!</h1>

      <Card>
        <CardContent className="pt-6">
          <div className="text-center mb-6">
            <p className="text-5xl font-bold text-primary">{score}%</p>
            <p className="text-muted-foreground">Overall Score</p>
          </div>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <p className="text-2xl font-bold text-green-600">{passCount}</p>
              <p className="text-xs text-muted-foreground">Passed</p>
            </div>
            <div className="p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
              <p className="text-2xl font-bold text-amber-600">{partialCount}</p>
              <p className="text-xs text-muted-foreground">Partial</p>
            </div>
            <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
              <p className="text-2xl font-bold text-red-600">{failCount}</p>
              <p className="text-xs text-muted-foreground">Not Yet</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Result breakdown */}
      <Card>
        <CardHeader><CardTitle>Results by Skill</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-1 max-h-64 overflow-y-auto">
            {skillsToAssess.map((s) => {
              const r = results[s.fullId];
              return (
                <div key={s.fullId} className="flex items-center gap-2 text-sm py-1">
                  {r === 'pass' ? <CheckCircle className="w-4 h-4 text-green-500 shrink-0" /> :
                   r === 'partial' ? <MinusCircle className="w-4 h-4 text-amber-500 shrink-0" /> :
                   <XCircle className="w-4 h-4 text-red-400 shrink-0" />}
                  <span className="truncate">{s.skill.name}</span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-3">
        {saved ? (
          <Link href={`/students/${student.id}`} className="flex-1">
            <Button className="w-full">
              View {student.name}'s Profile
            </Button>
          </Link>
        ) : (
          <Button onClick={saveResults} disabled={saving} className="flex-1">
            {saving ? 'Saving...' : 'Save Results'}
          </Button>
        )}
        <Button
          variant="outline"
          onClick={() => { setStep('setup'); setResults({}); }}
        >
          New Assessment
        </Button>
      </div>
    </div>
  );
}
