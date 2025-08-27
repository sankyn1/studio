'use client';

import type { Release } from './types';
import * as XLSX from 'xlsx';

export function exportReleasesToCsv(releases: Release[]) {
  const flattenedData = releases.flatMap(release => 
    release.pipelines.map(pipeline => ({
      'Release ID': release.id,
      'Release Version': release.version,
      'Client Type': release.clientType,
      'Created At': new Date(release.createdAt).toLocaleString(),
      'Pipeline Name': pipeline.pipelineStageName,
      'Pipeline Version': pipeline.pipelineVersion,
      'Changeset #': pipeline.lastChangesetNumber,
      'Custom Notes': release.customNotes || '',
    }))
  );

  const worksheet = XLSX.utils.json_to_sheet(flattenedData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Releases');

  // Auto-fit columns
  const cols = [
    { wch: 36 }, // Release ID
    { wch: 15 }, // Release Version
    { wch: 12 }, // Client Type
    { wch: 20 }, // Created At
    { wch: 50 }, // Pipeline Name
    { wch: 18 }, // Pipeline Version
    { wch: 12 }, // Changeset #
    { wch: 50 }, // Custom Notes
  ];
  worksheet['!cols'] = cols;

  XLSX.writeFile(workbook, 'release_history.xlsx');
}
