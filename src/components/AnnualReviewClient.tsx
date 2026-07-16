'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { CurriculumPhase, Student, AnnualReview } from '@/types';
import { ArrowLeft, Printer, CheckCircle } from 'lucide-react';

interface AnnualReviewClientProps {
  student: Student;
  reviews: AnnualReview[];
  currentPhase: CurriculumPhase;
  suggestedSubjectScores: Record<string, number>;
  suggestedOverall: number;
}

const gradeEquivalents = [
  'Pre-K', 'Kindergarten', '1st Grade', '2nd Grade', '3rd Grade',
  '4th Grade', '5th Grade', '6th Grade', '7th Grade', '8th Grade',
  '9th Grade', '10th Grade', '11th Grade',
];

export default function AnnualReviewClient({
  student,
  reviews,
  currentPhase,
  suggestedSubjectScores,
  suggestedOverall,
}: AnnualReviewClientProps) {
  const currentYear = new Date().getFullYear();
  const [gradeEquivalent, setGradeEquivalent] = useState(currentPhase.gradeEquivalent);
  const [subjectScores, setSubjectScores] = useState<Record<string, number>>(suggestedSubjectScores);
  const [overallScore, setOverallScore] = useState(suggestedOverall);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const lastReview = reviews[0];

  function getTrackStatus(score: number): { label: string; color: string } {
    if (score >= 80) return { label: 'Ahead', color: 'text-green-600' };
    if (score >= 60) return { label: 'On Track', color: 'text-blue-600' };
    return { label: 'Needs Focus', color: 'text-red-600' };
  }

  async function saveReview() {
    setSaving(true);
    await fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studentId: student.id,
        year: currentYear,
        gradeEquivalent,
        overallScore,
        subjectScores,
        notes,
      }),
    });
    setSaving(false);
    setSaved(true);
  }

  const overallStatus = getTrackStatus(overallScore);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link href={`/students/${student.id}`} className="flex items-center gap-2 text-muted-foreground hover:text-foreground text-sm no-print">
        <ArrowLeft className="w-4 h-4" />
        Back to {student.name}
      </Link>

      {/* Print header */}
      <div className="print:block">
        <h1 className="text-2xl font-bold">
          {student.name} — Annual Review {currentYear}
        </h1>
        <p className="text-muted-foreground text-sm">Soderlund Academy • Home School Annual Assessment</p>
      </div>

      {/* Grade Equivalent */}
      <Card>
        <CardHeader>
          <CardTitle>Grade Equivalent</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {gradeEquivalents.map((grade) => (
              <button
                key={grade}
                onClick={() => setGradeEquivalent(grade)}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  gradeEquivalent === grade
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground hover:bg-accent'
                }`}
              >
                {grade}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Subject Scores */}
      <Card>
        <CardHeader>
          <CardTitle>Subject Scores</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          {Object.entries(currentPhase.subjects).map(([key, subject]) => {
            const score = subjectScores[key] ?? 0;
            const status = getTrackStatus(score);
            return (
              <div key={key}>
                <div className="flex items-center justify-between mb-2">
                  <label className="font-medium text-sm">{subject.name}</label>
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-bold ${status.color}`}>{status.label}</span>
                    <span className="text-lg font-bold text-primary">{score}%</span>
                  </div>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={score}
                  onChange={(e) => {
                    const newScore = Number(e.target.value);
                    setSubjectScores((prev) => ({ ...prev, [key]: newScore }));
                    const scores = { ...subjectScores, [key]: newScore };
                    const avg = Math.round(
                      Object.values(scores).reduce((s, v) => s + v, 0) /
                        Object.values(scores).length
                    );
                    setOverallScore(avg);
                  }}
                  className="w-full accent-primary"
                />
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Overall Score */}
      <Card className="border-primary/30">
        <CardContent className="pt-6 pb-6">
          <div className="text-center">
            <p className="text-5xl font-bold text-primary">{overallScore}%</p>
            <p className="text-muted-foreground">Overall Score</p>
            <Badge className={`mt-2 ${overallStatus.label === 'Ahead' ? 'bg-green-100 text-green-700' : overallStatus.label === 'On Track' ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-700'}`}>
              {overallStatus.label}
            </Badge>
          </div>

          {/* Comparison with last year */}
          {lastReview && (
            <div className="mt-4 p-3 bg-muted rounded-lg text-center">
              <p className="text-sm text-muted-foreground">
                Last year ({lastReview.year}): {lastReview.overall_score}%
                {' '}
                <span className={overallScore >= (lastReview.overall_score || 0) ? 'text-green-600' : 'text-red-500'}>
                  ({overallScore - (lastReview.overall_score || 0) >= 0 ? '+' : ''}{overallScore - (lastReview.overall_score || 0)}%)
                </span>
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Notes */}
      <Card>
        <CardHeader><CardTitle>Notes & Observations</CardTitle></CardHeader>
        <CardContent>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Annual observations, achievements, goals for next year..."
            className="w-full h-32 px-3 py-2 rounded-md border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none text-sm"
          />
        </CardContent>
      </Card>

      {/* Previous Reviews */}
      {reviews.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Review History</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-2">
              {reviews.map((review) => {
                const scores = review.subject_scores ? JSON.parse(review.subject_scores) : {};
                return (
                  <div key={review.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div>
                      <p className="font-medium text-sm">{review.year}</p>
                      <p className="text-xs text-muted-foreground">{review.grade_equivalent}</p>
                    </div>
                    <p className="text-lg font-bold text-primary">{review.overall_score}%</p>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Actions */}
      <div className="flex gap-3 no-print">
        {saved ? (
          <div className="flex items-center gap-2 text-green-600">
            <CheckCircle className="w-5 h-5" />
            Review saved!
          </div>
        ) : (
          <Button onClick={saveReview} disabled={saving} className="flex-1">
            {saving ? 'Saving...' : `Save ${currentYear} Review`}
          </Button>
        )}
        <Button variant="outline" onClick={() => window.print()}>
          <Printer className="w-4 h-4 mr-2" />
          Print
        </Button>
      </div>
    </div>
  );
}
