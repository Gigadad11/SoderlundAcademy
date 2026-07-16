'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Trash2, Settings } from 'lucide-react';

interface StudentActionsProps {
  studentId: number;
  studentName: string;
}

export default function StudentActions({ studentId, studentName }: StudentActionsProps) {
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const router = useRouter();

  async function handleDelete() {
    setDeleting(true);
    try {
      await fetch(`/api/students/${studentId}`, { method: 'DELETE' });
      router.push('/');
    } catch (e) {
      setDeleting(false);
      alert('Failed to delete student');
    }
  }

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setShowDelete(true)}
        className="gap-2 text-destructive border-destructive/50 hover:bg-destructive/10"
      >
        <Trash2 className="w-4 h-4" />
        Delete
      </Button>

      <Dialog open={showDelete} onOpenChange={setShowDelete}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Student</DialogTitle>
          </DialogHeader>
          <p className="text-muted-foreground">
            Are you sure you want to delete <strong>{studentName}</strong>? This will
            permanently remove all their progress, assessments, and reviews.
          </p>
          <div className="flex gap-3 mt-4">
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleting}
              className="flex-1"
            >
              {deleting ? 'Deleting...' : 'Yes, Delete'}
            </Button>
            <Button variant="outline" onClick={() => setShowDelete(false)}>
              Cancel
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
