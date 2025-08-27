import {z} from 'genkit';

export const GenerateReleaseNotesInputSchema = z.object({
  clientType: z.enum(['VCL', 'General']).describe('The type of client.'),
  pipelineStageName: z.string().describe('The name of the pipeline or stage.'),
  pipelineNumber: z.number().describe('The pipeline number.'),
  lastChangesetNumber: z.number().describe('The last changeset number.'),
  version: z.string().describe('The version number for the release.'),
});
export type GenerateReleaseNotesInput = z.infer<typeof GenerateReleaseNotesInputSchema>;

export const GenerateReleaseNotesOutputSchema = z.object({
  releaseNotes: z.string().describe('The generated release notes.'),
});
export type GenerateReleaseNotesOutput = z.infer<typeof GenerateReleaseNotesOutputSchema>;
