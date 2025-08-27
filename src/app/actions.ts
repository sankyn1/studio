'use server';

import type { Release, ReleaseFormValues } from '@/lib/types';
import { releaseFormSchema } from '@/lib/types';

export async function createReleaseAction(values: ReleaseFormValues): Promise<{ data?: Release; error?: string; }> {
  try {
    const validation = releaseFormSchema.safeParse(values);
    if (!validation.success) {
      // This should ideally not be hit if client-side validation is working
      return { error: 'Invalid input.' };
    }

    const { version, clientType, pipelines, customNotes } = validation.data;

    const newRelease: Release = {
      id: crypto.randomUUID(),
      version,
      clientType,
      pipelines: pipelines,
      releaseNotes: customNotes || '', // Using releaseNotes to store custom notes
      customNotes: customNotes,
      createdAt: new Date(),
    };

    return { data: newRelease };
  } catch (error) {
    console.error('Error creating release:', error);
    return { error: 'An unexpected error occurred while creating the release. Please check the server logs and try again.' };
  }
}
