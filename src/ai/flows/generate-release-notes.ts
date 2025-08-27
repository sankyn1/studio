'use server';

/**
 * @fileOverview Generates release notes based on pipeline details and changeset numbers.
 *
 * - generateReleaseNotes - A function to generate release notes.
 */

import {ai} from '@/ai/genkit';
import {GenerateReleaseNotesInputSchema, GenerateReleaseNotesOutputSchema, type GenerateReleaseNotesInput, type GenerateReleaseNotesOutput} from '@/ai/flows/types';


export async function generateReleaseNotes(input: GenerateReleaseNotesInput): Promise<GenerateReleaseNotesOutput> {
  return generateReleaseNotesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateReleaseNotesPrompt',
  input: {schema: GenerateReleaseNotesInputSchema},
  output: {schema: GenerateReleaseNotesOutputSchema},
  prompt: `You are a release note generator. You will take the following information and generate release notes.

  Client Type: {{{clientType}}}
  Pipeline/Stage Name: {{{pipelineStageName}}}
  Pipeline Number: {{{pipelineNumber}}}
  Last Changeset Number: {{{lastChangesetNumber}}}
  Version: {{{version}}}

  Based on this information, generate comprehensive release notes, tailored to the specific changes in each release.
  Consider key changes by referencing commit messages in specified changeset numbers and include any relevant JIRA tickets or issue numbers.
  Be sure to incorporate all the details above in your release notes.
  `,
});

const generateReleaseNotesFlow = ai.defineFlow(
  {
    name: 'generateReleaseNotesFlow',
    inputSchema: GenerateReleaseNotesInputSchema,
    outputSchema: GenerateReleaseNotesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
