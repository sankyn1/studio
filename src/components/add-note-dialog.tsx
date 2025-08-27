import { useState } from 'react';
import type { Release } from '@/lib/types';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { useToast } from '@/hooks/use-toast';

interface AddNoteDialogProps {
  release: Release;
  isOpen: boolean;
  onClose: () => void;
  onNoteAdded: (releaseId: string, note: string) => void;
}

export function AddNoteDialog({ release, isOpen, onClose, onNoteAdded }: AddNoteDialogProps) {
  const [note, setNote] = useState(release.customNotes || '');
  const { toast } = useToast();

  const handleSave = () => {
    onNoteAdded(release.id, note);
    toast({ title: 'Note saved successfully!' });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add/Edit Note for Release {release.version}</DialogTitle>
          <DialogDescription>
            Add a custom note to this release. This will be visible in the details view.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="note" className="text-right">
              Note
            </Label>
            <Textarea
              id="note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="col-span-3"
              rows={5}
            />
          </div>
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
          </DialogClose>
          <Button type="button" onClick={handleSave}>
            Save Note
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
