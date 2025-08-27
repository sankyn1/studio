import { useState, useEffect } from 'react';
import type { PipelineStage } from '@/lib/types';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { Trash2, Plus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface ManagePipelinesDialogProps {
  isOpen: boolean;
  onClose: () => void;
  pipelines: PipelineStage[];
  onSave: (pipelines: PipelineStage[]) => void;
}

export function ManagePipelinesDialog({ isOpen, onClose, pipelines, onSave }: ManagePipelinesDialogProps) {
  const [localPipelines, setLocalPipelines] = useState<PipelineStage[]>([]);
  const [newPipelineName, setNewPipelineName] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen) {
      setLocalPipelines(pipelines);
    }
  }, [isOpen, pipelines]);

  const handleAddPipeline = () => {
    if (newPipelineName.trim() === '') {
      toast({ variant: 'destructive', title: 'Error', description: 'Pipeline name cannot be empty.' });
      return;
    }
    if (localPipelines.some(p => p.name === newPipelineName.trim())) {
        toast({ variant: 'destructive', title: 'Error', description: 'Pipeline name must be unique.' });
        return;
    }
    const newPipeline: PipelineStage = {
      id: crypto.randomUUID(),
      name: newPipelineName.trim(),
    };
    setLocalPipelines([...localPipelines, newPipeline]);
    setNewPipelineName('');
  };

  const handleRemovePipeline = (id: string) => {
    setLocalPipelines(localPipelines.filter(p => p.id !== id));
  };

  const handleSave = () => {
    onSave(localPipelines);
    toast({ title: 'Pipelines saved successfully!' });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Manage Pipelines</DialogTitle>
          <DialogDescription>
            Add, edit, or remove pipeline stages from your master list.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
            {localPipelines.map((pipeline, index) => (
              <div key={pipeline.id} className="flex items-center gap-2">
                <Input
                  value={pipeline.name}
                  onChange={(e) => {
                    const updatedPipelines = [...localPipelines];
                    updatedPipelines[index].name = e.target.value;
                    setLocalPipelines(updatedPipelines);
                  }}
                  className="flex-grow"
                />
                <Button variant="ghost" size="icon" onClick={() => handleRemovePipeline(pipeline.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2 pt-4 border-t">
             <Input
                id="new-pipeline"
                value={newPipelineName}
                onChange={(e) => setNewPipelineName(e.target.value)}
                placeholder="Enter new pipeline name"
                className="flex-grow"
                onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddPipeline();
                    }
                }}
              />
              <Button type="button" onClick={handleAddPipeline}>
                <Plus className="mr-2 h-4 w-4" /> Add
              </Button>
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="button" onClick={handleSave}>
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
