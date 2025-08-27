"use client";

import { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createReleaseAction } from "@/app/actions";
import type { Release, ReleaseFormValues } from "@/lib/types";
import { releaseFormSchema } from "@/lib/types";
import { pipelineStagesMaster } from "@/lib/pipeline-stages";


import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, Loader2 } from "lucide-react";
import { ReleaseDetailsDialog } from "./release-details-dialog";
import { Separator } from "./ui/separator";

const defaultPipeline = {
  pipelineStageName: "",
  pipelineNumber: "" as any,
  lastChangesetNumber: "" as any,
};

export function ReleaseForm({ onReleaseCreated }: { onReleaseCreated: (release: Release) => void }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [generatedRelease, setGeneratedRelease] = useState<Release | null>(null);
  const { toast } = useToast();

  const form = useForm<ReleaseFormValues>({
    resolver: zodResolver(releaseFormSchema),
    defaultValues: {
      version: "",
      clientType: undefined,
      pipelines: [],
    },
  });

  const { fields, append, remove, update } = useFieldArray({
    control: form.control,
    name: "pipelines",
  });

  const selectedStageNames = fields.map(field => field.pipelineStageName);

  async function onSubmit(values: ReleaseFormValues) {
    setIsSubmitting(true);
    setGeneratedRelease(null);
    const result = await createReleaseAction(values);
    setIsSubmitting(false);

    if (result.error) {
      toast({ variant: "destructive", title: "Error creating release", description: result.error });
    } else if (result.data) {
      onReleaseCreated(result.data);
      setGeneratedRelease(result.data);
      form.reset({
        version: "",
        clientType: undefined,
        pipelines: [],
      });
      toast({ title: "Success!", description: "Release notes generated and recorded." });
    }
  }

  return (
    <>
      <Card>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardHeader>
              <CardTitle>Create Release</CardTitle>
              <CardDescription>Fill in the details below to generate new release notes.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="version"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Version</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., 2.1.0" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="clientType"
                  render={({ field }) => (
                    <FormItem className="space-y-3">
                      <FormLabel>Client Type</FormLabel>
                      <FormControl>
                        <RadioGroup
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          className="flex space-x-4"
                        >
                          <FormItem className="flex items-center space-x-2 space-y-0">
                            <FormControl>
                              <RadioGroupItem value="VCL" />
                            </FormControl>
                            <FormLabel className="font-normal">VCL</FormLabel>
                          </FormItem>
                          <FormItem className="flex items-center space-x-2 space-y-0">
                            <FormControl>
                              <RadioGroupItem value="General" />
                            </FormControl>
                            <FormLabel className="font-normal">General</FormLabel>
                          </FormItem>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <Separator />

              <div>
                <Label className="text-base font-medium">Pipelines / Stages</Label>
                <div className="space-y-4 mt-2">
                  {fields.map((field, index) => (
                    <div key={field.id} className="p-4 border rounded-lg bg-secondary/50 space-y-3 relative">
                       <FormField
                          control={form.control}
                          name={`pipelines.${index}.pipelineStageName`}
                          render={({ field }) => (
                            <FormItem>
                               <FormLabel>Name: {field.value}</FormLabel>
                              <FormControl>
                                <Input type="hidden" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                         <FormField
                          control={form.control}
                          name={`pipelines.${index}.pipelineNumber`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Number</FormLabel>
                              <FormControl>
                                <Input type="number" placeholder="12345" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                         <FormField
                          control={form.control}
                          name={`pipelines.${index}.lastChangesetNumber`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Last Changeset</FormLabel>
                              <FormControl>
                                <Input type="number" placeholder="67890" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute top-1 right-1 h-7 w-7 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => remove(index)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                   {fields.length < pipelineStagesMaster.length && (
                    <FormField
                      name="pipeline-selector"
                      render={() => (
                        <FormItem>
                          <FormLabel>Add a pipeline stage</FormLabel>
                          <Select
                            onValueChange={(value) => {
                              if (value && !selectedStageNames.includes(value)) {
                                append({ ...defaultPipeline, pipelineStageName: value });
                              }
                            }}
                            value=""
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select a stage to add..." />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {pipelineStagesMaster.map((stage) => (
                                <SelectItem
                                  key={stage.id}
                                  value={stage.name}
                                  disabled={selectedStageNames.includes(stage.name)}
                                >
                                  {stage.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}
                  {form.formState.errors.pipelines && !fields.length && (
                     <p className="text-sm font-medium text-destructive">{form.formState.errors.pipelines.message}</p>
                  )}
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isSubmitting ? 'Generating...' : 'Generate Release Notes'}
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>
      {generatedRelease && (
        <ReleaseDetailsDialog
          release={generatedRelease}
          open={!!generatedRelease}
          onOpenChange={(isOpen) => !isOpen && setGeneratedRelease(null)}
        />
      )}
    </>
  );
}
