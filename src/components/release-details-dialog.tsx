"use client";

import type { Release } from "@/lib/types";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
  DialogFooter,
} from "@/components/ui/dialog";
import { Badge } from "./ui/badge";
import { ScrollArea } from "./ui/scroll-area";
import { Copy } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { ComponentProps } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { cn } from "@/lib/utils";


interface ReleaseDetailsDialogProps extends ComponentProps<typeof Dialog> {
  release: Release;
  previousRelease?: Release;
}

export function ReleaseDetailsDialog({ release, previousRelease, ...props }: ReleaseDetailsDialogProps) {
    const { toast } = useToast();

    const handleCopy = () => {
        let textToCopy = `Version: ${release.version}\nClient: ${release.clientType}\n\nPipelines:\n`;
        textToCopy += release.pipelines.map(p => `- ${p.pipelineStageName} (v${p.pipelineVersion}): Changeset ${p.lastChangesetNumber}`).join('\n');
        
        if (release.customNotes) {
            textToCopy += `\n\nNotes:\n${release.customNotes}`;
        }
        navigator.clipboard.writeText(textToCopy);
        toast({ title: "Copied to clipboard!" });
    };

  const content = (
    <DialogContent className="max-w-4xl">
      <DialogHeader>
        <DialogTitle>Release Details: Version {release.version}</DialogTitle>
        <DialogDescription>
          Created on {new Date(release.createdAt).toLocaleString()} for client type: <Badge variant="outline">{release.clientType}</Badge>
        </DialogDescription>
      </DialogHeader>
      <ScrollArea className="max-h-[70vh] pr-6">
        <div className="space-y-6 my-4">
            <div className="relative">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="font-semibold">Pipelines Included</h3>
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={handleCopy}>
                      <Copy className="h-4 w-4" />
                  </Button>
                </div>
                <div className="border rounded-lg">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Pipeline Name</TableHead>
                                <TableHead className="text-right">Version</TableHead>
                                <TableHead className="text-right">Changeset Number</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {release.pipelines.map((p, i) => {
                                const prevPipeline = previousRelease?.pipelines.find(
                                    (prevP) => prevP.pipelineStageName === p.pipelineStageName
                                );
                                const hasChanged = prevPipeline ? prevPipeline.lastChangesetNumber !== p.lastChangesetNumber : false;

                                return (
                                <TableRow key={i}>
                                    <TableCell className="break-all">{p.pipelineStageName}</TableCell>
                                    <TableCell className="text-right font-mono">{p.pipelineVersion}</TableCell>
                                    <TableCell className={cn("text-right font-mono", hasChanged && "text-accent-foreground bg-accent/20")}>
                                        {p.lastChangesetNumber}
                                    </TableCell>
                                </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </div>
            </div>

            {release.customNotes && (
              <div>
                  <h3 className="font-semibold mb-2">Notes</h3>
                  <pre className="p-4 bg-secondary rounded-md text-sm text-secondary-foreground whitespace-pre-wrap font-sans break-words">
                      {release.customNotes}
                  </pre>
              </div>
            )}
        </div>
      </ScrollArea>
      <DialogFooter>
        <DialogClose asChild>
          <Button type="button" variant="secondary">
            Close
          </Button>
        </DialogClose>
      </DialogFooter>
    </DialogContent>
  );

  if (props.open !== undefined) {
    return <Dialog {...props}>{content}</Dialog>;
  }
  
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">View Details</Button>
      </DialogTrigger>
      {content}
    </Dialog>
  );
}
