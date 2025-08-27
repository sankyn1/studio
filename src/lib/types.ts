import { z } from 'zod';

const pipelineEntrySchema = z.object({
  pipelineStageName: z.string().min(1, 'Pipeline/Stage name is required.'),
  pipelineVersion: z.string().min(1, "Pipeline Version is required."),
  lastChangesetNumber: z.coerce.number({ required_error: "Changeset is required", invalid_type_error: "Must be a number" }).positive('Must be a positive number.'),
});

export const releaseFormSchema = z.object({
  version: z.string().min(1, 'Version is required.'),
  clientType: z.enum(['VCL', 'General'], { required_error: 'Client type is required.' }),
  pipelines: z.array(pipelineEntrySchema).min(1, 'At least one pipeline entry is required.'),
  customNotes: z.string().optional(),
});

export type ReleaseFormValues = z.infer<typeof releaseFormSchema>;

export interface PipelineStage {
    id: string;
    name: string;
}

export interface PipelineEntry {
  pipelineStageName: string;
  pipelineVersion: string;
  lastChangesetNumber: number;
}

export interface Release {
  id: string;
  version: string;
  clientType: 'VCL' | 'General';
  pipelines: PipelineEntry[];
  releaseNotes: string;
  customNotes?: string;
  createdAt: Date;
}
