'use server';

import type { Release, ReleaseFormValues } from '@/lib/types';
import { releaseFormSchema } from '@/lib/types';
import fs from 'fs/promises';
import path from 'path';

const dbPath = path.join(process.cwd(), 'src', 'data', 'releases.json');

async function readData(): Promise<Release[]> {
    try {
        const data = await fs.readFile(dbPath, 'utf-8');
        return JSON.parse(data);
    } catch (error: any) {
        if (error.code === 'ENOENT') {
            return []; // Return empty array if file doesn't exist
        }
        throw error;
    }
}

async function writeData(data: Release[]): Promise<void> {
    await fs.writeFile(dbPath, JSON.stringify(data, null, 2));
}


export async function getReleasesAction(): Promise<{ data?: Release[]; error?: string; }> {
    try {
        const releases = await readData();
        // Sort releases by date descending
        releases.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        return { data: releases };
    } catch (error) {
        console.error('Error reading releases:', error);
        return { error: 'An unexpected error occurred while fetching releases.' };
    }
}

export async function createReleaseAction(values: ReleaseFormValues): Promise<{ data?: Release; error?: string; }> {
  try {
    const validation = releaseFormSchema.safeParse(values);
    if (!validation.success) {
      return { error: 'Invalid input.' };
    }

    const { version, clientType, pipelines, customNotes } = validation.data;

    const newRelease: Release = {
      id: crypto.randomUUID(),
      version,
      clientType,
      pipelines: pipelines,
      releaseNotes: customNotes || '',
      customNotes: customNotes,
      createdAt: new Date(),
    };

    const releases = await readData();
    releases.push(newRelease);
    await writeData(releases);

    return { data: newRelease };
  } catch (error) {
    console.error('Error creating release:', error);
    return { error: 'An unexpected error occurred while creating the release. Please check the server logs and try again.' };
  }
}

export async function addNoteAction(releaseId: string, note: string): Promise<{ success: boolean, error?: string }> {
    try {
        const releases = await readData();
        const releaseIndex = releases.findIndex(r => r.id === releaseId);
        
        if (releaseIndex === -1) {
            return { success: false, error: "Release not found." };
        }

        releases[releaseIndex].customNotes = note;
        releases[releaseIndex].releaseNotes = note; // keep this in sync
        
        await writeData(releases);

        return { success: true };

    } catch (error) {
        console.error('Error adding note:', error);
        return { success: false, error: 'An unexpected error occurred while adding the note.' };
    }
}
