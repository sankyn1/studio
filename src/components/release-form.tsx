"use client";

import { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createReleaseAction } from "@/app/actions";
import type { Release, ReleaseFormValues, PipelineStage } from "@/lib/types";
import { releaseFormSchema } from "@/lib/types";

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
import { useToast } from "@/hooks/use-toast";
import { Loader2, PlusCircle } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Textarea } from "./ui/textarea";

interface ReleaseFormProps {
    onReleaseCreated: (release: Release) => void;
    pipelineStages: PipelineStage[];
}

export function ReleaseForm({ onReleaseCreated, pipelineStages }: ReleaseFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const form = useForm<ReleaseFormValues>({
    resolver: zodResolver(releaseFormSchema),
    defaultValues: {
      version: "",
      clientType: undefined,
      pipelines: [],
      customNotes: "",
    },
  });

  const { fields, replace } = useFieldArray({
    control: form.control,
    name: "pipelines",
  });

  const handleAddNewRelease = () => {
    const defaultPipelines = pipelineStages.map(p => ({
      pipelineStageName: p.name,
      pipelineVersion: "",
      lastChangesetNumber: "" as any
    }));
    replace(defaultPipelines);
    form.reset({
      version: "",
      clientType: form.getValues("clientType"), 
      pipelines: defaultPipelines,
      customNotes: "",
    });
  };

  async function onSubmit(values: ReleaseFormValues) {
    setIsSubmitting(true);
    const result = await createReleaseAction(values);
    setIsSubmitting(false);

    if (result.error) {
      toast({ variant: "destructive", title: "Error creating release", description: result.error });
    } else if (result.data) {
      onReleaseCreated(result.data);
      form.reset({
        version: "",
        clientType: undefined,
        pipelines: [],
        customNotes: ""
      });
      toast({ title: "Success!", description: "Release has been recorded." });
    }
  }

  return (
    <>
      <Card>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Create Release</CardTitle>
                  <CardDescription>Fill in the details to create a new release.</CardDescription>
                </div>
                 <Button type="button" onClick={handleAddNewRelease} size="sm" disabled={pipelineStages.length === 0}>
                   <PlusCircle className="mr-2" /> New Release
                </Button>
              </div>
            </CardHeader>
            {fields.length > 0 && (
              <>
                <CardContent className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="version"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Version</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., 1.6.14" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="clientType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Client Type</FormLabel>
                          <FormControl>
                            <RadioGroup
                              onValueChange={field.onChange}
                              value={field.value}
                              className="flex space-x-4 pt-2"
                            >
                              <FormItem className="flex items-center space-x-2 space-y-0">
                                <FormControl><RadioGroupItem value="VCL" /></FormControl>
                                <FormLabel className="font-normal">VCL</FormLabel>
                              </FormItem>
                              <FormItem className="flex items-center space-x-2 space-y-0">
                                <FormControl><RadioGroupItem value="General" /></FormControl>
                                <FormLabel className="font-normal">General</FormLabel>
                              </FormItem>
                            </RadioGroup>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div>
                    <Label className="text-base font-medium">Pipelines</Label>
                    <div className="mt-2 border rounded-lg">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Pipeline Name</TableHead>
                            <TableHead className="w-[180px]">Pipeline Version</TableHead>
                            <TableHead className="w-[150px]">Changeset #</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {fields.map((field, index) => (
                            <TableRow key={field.id}>
                              <TableCell className="font-medium break-all">{field.pipelineStageName}</TableCell>
                               <TableCell>
                                <FormField
                                  control={form.control}
                                  name={`pipelines.${index}.pipelineVersion`}
                                  render={({ field }) => (
                                    <FormItem>
                                      <FormControl>
                                        <Input placeholder="e.g. 1.0.0" {...field} />
                                      </FormControl>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />
                              </TableCell>
                              <TableCell>
                                <FormField
                                  control={form.control}
                                  name={`pipelines.${index}.lastChangesetNumber`}
                                  render={({ field }) => (
                                    <FormItem>
                                      <FormControl>
                                        <Input type="number" placeholder="12345" {...field} />
                                      </FormControl>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                     {form.formState.errors.pipelines && (
                         <p className="text-sm font-medium text-destructive mt-2">{form.formState.errors.pipelines.message}</p>
                      )}
                  </div>
                  
                  <FormField
                      control={form.control}
                      name="customNotes"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Notes</FormLabel>
                          <FormControl>
                             <Textarea placeholder="Add any custom notes for this release..." {...field} rows={4}/>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                </CardContent>
                <CardFooter>
                  <Button type="submit" className="w-full" disabled={isSubmitting}>
                    {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {isSubmitting ? 'Saving...' : 'Save Release'}
                  </Button>
                </CardFooter>
              </>
            )}
            {fields.length === 0 && (
                <CardContent>
                    <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-lg">
                        <p className="text-muted-foreground">
                            {pipelineStages.length > 0 ? `Click "New Release" to get started.` : `Please add pipeline stages first.`}
                        </p>
                         {pipelineStages.length === 0 && <p className="text-sm text-muted-foreground/80">Use the "Manage Pipelines" button to add your build pipelines.</p>}
                    </div>
                </CardContent>
            )}
          </form>
        </Form>
      </Card>
    </>
  );
}
