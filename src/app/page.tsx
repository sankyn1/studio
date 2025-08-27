"use client";

import { useState, useEffect, useCallback } from 'react';
import type { Release, PipelineStage } from '@/lib/types';
import { ReleaseForm } from '@/components/release-form';
import { ReleaseHistory } from '@/components/release-history';
import { GitBranchPlus, Settings } from 'lucide-react';
import { pipelineStagesMaster as defaultPipelineStages } from '@/lib/pipeline-stages';
import { ManagePipelinesDialog } from '@/components/manage-pipelines-dialog';
import { Button } from '@/components/ui/button';
import { getReleasesAction, addNoteAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardHeader, CardContent } from '@/components/ui/card';


export default function Home() {
  const [releases, setReleases] = useState<Release[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pipelineStages, setPipelineStages] = useState<PipelineStage[]>([]);
  const [isManagePipelinesOpen, setManagePipelinesOpen] = useState(false);
  const { toast } = useToast();

  const fetchReleases = useCallback(async () => {
    setIsLoading(true);
    const result = await getReleasesAction();
    if (result.data) {
      setReleases(result.data);
    } else if (result.error) {
      toast({ variant: 'destructive', title: 'Error fetching releases', description: result.error });
    }
    setIsLoading(false);
  }, [toast]);

  useEffect(() => {
    fetchReleases();
  }, [fetchReleases]);

  useEffect(() => {
    try {
      const storedPipelines = localStorage.getItem('pipelineStages');
      if (storedPipelines) {
        setPipelineStages(JSON.parse(storedPipelines));
      } else {
        setPipelineStages(defaultPipelineStages);
      }
    } catch (error) {
        console.error("Failed to parse pipelines from localStorage", error);
        setPipelineStages(defaultPipelineStages);
    }
  }, []);

  const handleUpdatePipelines = (updatedPipelines: PipelineStage[]) => {
    setPipelineStages(updatedPipelines);
    localStorage.setItem('pipelineStages', JSON.stringify(updatedPipelines));
  };


  const handleReleaseCreated = (newRelease: Release) => {
    fetchReleases(); // Refetch all releases to ensure we have the latest sorted list
  };

  const handleNoteAdded = async (releaseId: string, note: string) => {
    const result = await addNoteAction(releaseId, note);
    if(result.success) {
      fetchReleases(); // Refetch to update the UI
      toast({ title: 'Note saved successfully!' });
    } else {
      toast({ variant: 'destructive', title: 'Error saving note', description: result.error });
    }
  };
  
  const getPreviousRelease = (currentIndex: number): Release | undefined => {
    // Releases are sorted descending, so the previous release is at the next index
    if (currentIndex < releases.length - 1) {
      return releases[currentIndex + 1];
    }
    return undefined;
  };

  return (
    <>
      <div className="min-h-screen bg-background text-foreground">
        <div className="container mx-auto p-4 sm:p-6 lg:p-8">
          <header className="mb-8">
            <div className="flex justify-between items-start">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <GitBranchPlus className="w-8 h-8 text-primary" />
                  <h1 className="text-3xl font-bold tracking-tight text-foreground">
                    Release Hub
                  </h1>
                </div>
                <p className="text-muted-foreground">
                  Create and manage your releases.
                </p>
              </div>
              <Button variant="outline" onClick={() => setManagePipelinesOpen(true)}>
                <Settings className="mr-2 h-4 w-4" />
                Manage Pipelines
              </Button>
            </div>
          </header>

          <main className="grid gap-8 md:grid-cols-2">
            <div className="md:col-span-1">
              <ReleaseForm onReleaseCreated={handleReleaseCreated} pipelineStages={pipelineStages} />
            </div>
            <div className="md:col-span-1">
              {isLoading ? (
                <Card>
                  <CardHeader>
                    <Skeleton className="h-6 w-1/2" />
                    <Skeleton className="h-4 w-3/4" />
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                  </CardContent>
                </Card>
              ) : (
                <ReleaseHistory 
                  releases={releases} 
                  onNoteAdded={handleNoteAdded} 
                  getPreviousRelease={getPreviousRelease}
                />
              )}
            </div>
          </main>
        </div>
      </div>
      <ManagePipelinesDialog
        isOpen={isManagePipelinesOpen}
        onClose={() => setManagePipelinesOpen(false)}
        pipelines={pipelineStages}
        onSave={handleUpdatePipelines}
      />
    </>
  );
}
