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
  createdAt: Date;
}
