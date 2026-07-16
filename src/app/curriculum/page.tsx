import { getAllPhases } from '@/lib/curriculum';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { BookOpen, Eye, MessageSquare, PenLine, Lightbulb } from 'lucide-react';

const assessmentIcons: Record<string, React.ReactNode> = {
  observation: <Eye className="w-3 h-3" />,
  verbal: <MessageSquare className="w-3 h-3" />,
  written: <PenLine className="w-3 h-3" />,
  project: <Lightbulb className="w-3 h-3" />,
};

const assessmentColors: Record<string, string> = {
  observation: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  verbal: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  written: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  project: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
};

export default function CurriculumPage({
  searchParams,
}: {
  searchParams: Promise<{ phase?: string }>;
}) {
  const phases = getAllPhases();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-primary" />
          Curriculum Browser
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Browse all {phases.length} phases, from Early Foundations through 10th-11th Grade
        </p>
      </div>

      <Tabs defaultValue="phase0">
        <TabsList className="flex flex-wrap h-auto gap-1 mb-6">
          {phases.map((phase) => (
            <TabsTrigger key={phase.id} value={phase.id} className="text-xs sm:text-sm">
              <span className="hidden sm:inline">{phase.name}</span>
              <span className="sm:hidden">{phase.id.replace('phase', 'P')}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        {phases.map((phase) => {
          const totalSkills = Object.values(phase.subjects).reduce(
            (sum, s) => sum + s.skills.length,
            0
          );
          return (
            <TabsContent key={phase.id} value={phase.id}>
              <div className="space-y-4">
                {/* Phase header */}
                <Card className="bg-gradient-to-r from-primary/5 to-accent/20">
                  <CardContent className="pt-4 pb-4">
                    <div className="flex flex-wrap gap-4 items-center justify-between">
                      <div>
                        <h2 className="text-xl font-bold">{phase.name}</h2>
                        <p className="text-muted-foreground text-sm mt-1">{phase.description}</p>
                      </div>
                      <div className="flex gap-3 text-center">
                        <div>
                          <p className="text-lg font-bold text-primary">Ages {phase.ageRange}</p>
                          <p className="text-xs text-muted-foreground">Age Range</p>
                        </div>
                        <div className="border-l border-border pl-3">
                          <p className="text-lg font-bold">{phase.gradeEquivalent}</p>
                          <p className="text-xs text-muted-foreground">Grade Equiv.</p>
                        </div>
                        <div className="border-l border-border pl-3">
                          <p className="text-lg font-bold">{totalSkills}</p>
                          <p className="text-xs text-muted-foreground">Skills</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Subjects */}
                <Accordion defaultValue={Object.keys(phase.subjects)}>
                  {Object.entries(phase.subjects).map(([subjectKey, subject]) => (
                    <AccordionItem key={subjectKey} value={subjectKey}>
                      <AccordionTrigger className="hover:no-underline">
                        <div className="flex items-center gap-3">
                          <span className="font-semibold">{subject.name}</span>
                          <Badge variant="secondary">
                            {subject.skills.length} skills
                          </Badge>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent>
                        <div className="grid sm:grid-cols-2 gap-3 pt-2">
                          {subject.skills.map((skill) => (
                            <div
                              key={skill.id}
                              className="p-3 rounded-lg border border-border bg-card"
                            >
                              <div className="flex flex-wrap items-center gap-2 mb-2">
                                <h4 className="font-medium text-sm">{skill.name}</h4>
                                <span
                                  className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full ${assessmentColors[skill.assessmentType]}`}
                                >
                                  {assessmentIcons[skill.assessmentType]}
                                  {skill.assessmentType}
                                </span>
                                {skill.milestoneAge && (
                                  <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                                    Age {skill.milestoneAge}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-muted-foreground mb-2">
                                {skill.description}
                              </p>
                              {skill.assessmentPrompts.length > 0 && (
                                <div>
                                  <p className="text-xs font-medium text-foreground mb-1">Assessment:</p>
                                  <ul className="text-xs text-muted-foreground space-y-0.5">
                                    {skill.assessmentPrompts.slice(0, 2).map((prompt, i) => (
                                      <li key={i} className="flex gap-1">
                                        <span className="text-primary">•</span>
                                        {prompt}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                              {skill.resources && skill.resources.length > 0 && (
                                <div className="mt-2">
                                  <p className="text-xs font-medium text-foreground mb-1">Resources:</p>
                                  <div className="flex flex-wrap gap-1">
                                    {skill.resources.map((r, i) => (
                                      <span
                                        key={i}
                                        className="text-xs bg-accent px-1.5 py-0.5 rounded"
                                      >
                                        {r}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
}
