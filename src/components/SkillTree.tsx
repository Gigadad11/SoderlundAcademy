'use client';

import { useState, useTransition } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import type { CurriculumPhase, SkillStatus } from '@/types';
import { CheckCircle, Circle, Clock, Filter } from 'lucide-react';

interface SkillTreeProps {
  phase: CurriculumPhase;
  progressMap: Record<string, any>;
  studentId: number;
}

const statusConfig = {
  mastered: { label: 'Mastered', color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400', icon: CheckCircle },
  in_progress: { label: 'In Progress', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400', icon: Clock },
  not_started: { label: 'Not Started', color: 'bg-muted text-muted-foreground', icon: Circle },
};

type FilterStatus = 'all' | SkillStatus;

export default function SkillTree({ phase, progressMap, studentId }: SkillTreeProps) {
  const [filter, setFilter] = useState<FilterStatus>('all');
  const [updating, setUpdating] = useState<string | null>(null);
  const [localProgress, setLocalProgress] = useState<Record<string, any>>({...progressMap});
  const [isPending, startTransition] = useTransition();

  function getStatus(skillFullId: string): SkillStatus {
    return localProgress[skillFullId]?.status || 'not_started';
  }

  async function cycleStatus(skillFullId: string) {
    const current = getStatus(skillFullId);
    const next: SkillStatus =
      current === 'not_started' ? 'in_progress' :
      current === 'in_progress' ? 'mastered' :
      'not_started';

    setUpdating(skillFullId);
    // Optimistic update
    setLocalProgress(prev => ({
      ...prev,
      [skillFullId]: { ...prev[skillFullId], status: next, skill_id: skillFullId }
    }));

    try {
      await fetch('/api/skills', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId, skillId: skillFullId, status: next }),
      });
    } catch (e) {
      // Revert on error
      setLocalProgress(prev => ({
        ...prev,
        [skillFullId]: { ...prev[skillFullId], status: current }
      }));
    }
    setUpdating(null);
  }

  const assessmentTypeColors: Record<string, string> = {
    observation: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
    verbal: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
    written: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    project: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  };

  return (
    <div className="space-y-4">
      {/* Filter */}
      <div className="flex flex-wrap gap-2 items-center">
        <Filter className="w-4 h-4 text-muted-foreground" />
        {(['all', 'not_started', 'in_progress', 'mastered'] as FilterStatus[]).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
              filter === f
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-accent'
            }`}
          >
            {f === 'all' ? 'All' : statusConfig[f].label}
          </button>
        ))}
      </div>

      {/* Subjects */}
      <Accordion defaultValue={Object.keys(phase.subjects)}>
        {Object.entries(phase.subjects).map(([subjectKey, subject]) => {
          const filteredSkills = filter === 'all'
            ? subject.skills
            : subject.skills.filter(skill => {
                const fullId = `${phase.id}.${subjectKey}.${skill.id}`;
                return getStatus(fullId) === filter;
              });

          if (filteredSkills.length === 0) return null;

          const subjectMastered = subject.skills.filter(skill => {
            const fullId = `${phase.id}.${subjectKey}.${skill.id}`;
            return getStatus(fullId) === 'mastered';
          }).length;

          return (
            <AccordionItem key={subjectKey} value={subjectKey}>
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center gap-3">
                  <span className="font-semibold">{subject.name}</span>
                  <Badge variant="secondary" className="text-xs">
                    {subjectMastered}/{subject.skills.length}
                  </Badge>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-2 pt-1">
                  {filteredSkills.map((skill) => {
                    const fullId = `${phase.id}.${subjectKey}.${skill.id}`;
                    const status = getStatus(fullId);
                    const config = statusConfig[status];
                    const Icon = config.icon;
                    const isUpdating = updating === fullId;

                    return (
                      <div
                        key={skill.id}
                        className="p-3 rounded-lg border border-border bg-card hover:bg-accent/30 transition-colors"
                      >
                        <div className="flex items-start gap-3">
                          <button
                            onClick={() => cycleStatus(fullId)}
                            disabled={isUpdating}
                            className="mt-0.5 shrink-0 transition-opacity hover:opacity-70"
                            title={`Click to cycle: ${status} → ${status === 'mastered' ? 'not_started' : status === 'in_progress' ? 'mastered' : 'in_progress'}`}
                          >
                            <Icon
                              className={`w-5 h-5 ${
                                status === 'mastered' ? 'text-green-600 dark:text-green-400' :
                                status === 'in_progress' ? 'text-blue-600 dark:text-blue-400' :
                                'text-muted-foreground'
                              } ${isUpdating ? 'opacity-50' : ''}`}
                            />
                          </button>
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                              <p className="font-medium text-sm">{skill.name}</p>
                              <span className={`text-xs px-2 py-0.5 rounded-full ${config.color}`}>
                                {config.label}
                              </span>
                              <span className={`text-xs px-2 py-0.5 rounded-full ${assessmentTypeColors[skill.assessmentType]}`}>
                                {skill.assessmentType}
                              </span>
                              {skill.milestoneAge && (
                                <span className="text-xs text-muted-foreground">
                                  Target: age {skill.milestoneAge}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground">{skill.description}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </AccordionContent>
            </AccordionItem>
          );
        })}
      </Accordion>
    </div>
  );
}
