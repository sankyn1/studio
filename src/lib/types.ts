import { z } from 'zod';

export interface PipelineEntry {
  id: string;
  pipelineStageName: string;
  pipelineNumber: number | string;
  lastChangesetNumber: number | string;
}

export interface Release {
  id: string;
  version: string;
  clientType: 'VCL' | 'General';
  pipelines: Omit<PipelineEntry, 'id'>[];
  releaseNotes: string;
  customNotes?: string;
  createdAt: Date;
}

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
