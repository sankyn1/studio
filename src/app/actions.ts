'use server';

import { generateReleaseNotes } from '@/ai/flows/generate-release-notes';
import type { GenerateReleaseNotesInput } from '@/ai/flows/types';
import type { Release, ReleaseFormValues } from '@/lib/types';
import { releaseFormSchema } from '@/lib/types';

export async function createReleaseAction(values: ReleaseFormValues): Promise<{ data?: Release; error?: string; }> {
  try {
    const validation = releaseFormSchema.safeParse(values);
    if (!validation.success) {
      // This should ideally not be hit if client-side validation is working
      return { error: 'Invalid input.' };
    }

    const { version, clientType, pipelines } = validation.data;

    const releaseNotesPromises = pipelines.map(pipeline => {
      const aiInput: GenerateReleaseNotesInput = {
        version,
        clientType,
        pipelineStageName: pipeline.pipelineStageName,
        pipelineNumber: pipeline.pipelineNumber,
        lastChangesetNumber: pipeline.lastChangesetNumber,
      };
      return generateReleaseNotes(aiInput);
    });

    const results = await Promise.all(releaseNotesPromises);
    
    const combinedNotes = results
      .map((result, index) => {
        const pipeline = pipelines[index];
        return `## Pipeline: ${pipeline.pipelineStageName} (#${pipeline.pipelineNumber})\n\n${result.releaseNotes}`;
      })
      .join('\n\n---\n\n');

    const newRelease: Release = {
      id: crypto.randomUUID(),
      version,
      clientType,
      pipelines: pipelines,
      releaseNotes: combinedNotes,
      createdAt: new Date(),
    };

    return { data: newRelease };
  } catch (error) {
    console.error('Error generating release notes:', error);
    return { error: 'An unexpected error occurred while generating release notes. Please check the server logs and try again.' };
  }
}
