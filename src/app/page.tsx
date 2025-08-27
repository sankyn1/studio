"use client";

import { useState } from 'react';
import type { Release } from '@/lib/types';
import { ReleaseForm } from '@/components/release-form';
import { ReleaseHistory } from '@/components/release-history';
import { GitBranchPlus } from 'lucide-react';

export default function Home() {
  const [releases, setReleases] = useState<Release[]>([]);

  const handleReleaseCreated = (newRelease: Release) => {
    setReleases(prevReleases => [newRelease, ...prevReleases]);
  };

  const handleNoteAdded = (releaseId: string, note: string) => {
    setReleases(prevReleases =>
      prevReleases.map(r =>
        r.id === releaseId ? { ...r, customNotes: note, releaseNotes: note } : r
      )
    );
  };
  
  const getPreviousRelease = (currentIndex: number): Release | undefined => {
    if (currentIndex < releases.length - 1) {
      return releases[currentIndex + 1];
    }
    return undefined;
  };


  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="container mx-auto p-4 sm:p-6 lg:p-8">
        <header className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <GitBranchPlus className="w-8 h-8 text-primary" />
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              Release Hub
            </h1>
          </div>
          <p className="text-muted-foreground">
            Create and manage your releases.
          </p>
        </header>

        <main className="grid gap-8 md:grid-cols-2">
          <div className="md:col-span-1">
            <ReleaseForm onReleaseCreated={handleReleaseCreated} />
          </div>
          <div className="md:col-span-1">
            <ReleaseHistory 
              releases={releases} 
              onNoteAdded={handleNoteAdded} 
              getPreviousRelease={getPreviousRelease}
            />
          </div>
        </main>
      </div>
    </div>
  );
}
