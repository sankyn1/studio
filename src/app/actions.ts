'use server';

import { z } from 'zod';
import { generateReleaseNotes } from '@/ai/flows/generate-release-notes';
import type { GenerateReleaseNotesInput } from '@/ai/flows/types';
import type { Release } from '@/lib/types';

export const releaseFormSchema = z.object({
  version: z.string().min(1, 'Version is required.'),
  clientType: z.enum(['VCL', 'General'], { required_error: 'Client type is required.' }),
  pipelines: z.array(z.object({
    pipelineStageName: z.string().min(1, 'Pipeline/Stage name is required.'),
    pipelineNumber: z.coerce.number({ invalid_type_error: "Must be a number" }).positive('Must be a positive number.'),
    lastChangesetNumber: z.coerce.number({ invalid_type_error: "Must be a number" }).positive('Must be a positive number.'),
  })).min(1, 'At least one pipeline entry is required.'),
});

export type ReleaseFormValues = z.infer<typeof releaseFormSchema>;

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
