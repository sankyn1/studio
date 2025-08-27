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
import { Separator } from "./ui/separator";
import { Copy } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { ComponentProps } from "react";

interface ReleaseDetailsDialogProps extends ComponentProps<typeof Dialog> {
  release: Release;
}

export function ReleaseDetailsDialog({ release, ...props }: ReleaseDetailsDialogProps) {
    const { toast } = useToast();

    const handleCopy = () => {
        let textToCopy = release.releaseNotes;
        if (release.customNotes) {
            textToCopy += `\n\n--- Custom Notes ---\n\n${release.customNotes}`;
        }
        navigator.clipboard.writeText(textToCopy);
        toast({ title: "Copied to clipboard!" });
    };

  const content = (
    <DialogContent className="max-w-2xl">
      <DialogHeader>
        <DialogTitle>Release Details: Version {release.version}</DialogTitle>
        <DialogDescription>
          Generated on {new Date(release.createdAt).toLocaleString()} for client type: <Badge variant="outline">{release.clientType}</Badge>
        </DialogDescription>
      </DialogHeader>
      <ScrollArea className="max-h-[60vh] pr-6">
        <div className="space-y-4 my-4">
            <h3 className="font-semibold">Pipelines Included</h3>
            <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                {release.pipelines.map((p, i) => (
                    <li key={i}>{p.pipelineStageName} (#{p.pipelineNumber}) - Changeset: {p.lastChangesetNumber}</li>
                ))}
            </ul>

            <Separator />
            
            <div className="relative">
                <h3 className="font-semibold mb-2">Generated Release Notes</h3>
                <Button variant="ghost" size="icon" className="absolute top-0 right-0 h-7 w-7" onClick={handleCopy}>
                    <Copy className="h-4 w-4" />
                </Button>
                <pre className="p-4 bg-secondary rounded-md text-sm text-secondary-foreground whitespace-pre-wrap font-code break-words">
                    {release.releaseNotes}
                </pre>
            </div>

            {release.customNotes && (
              <>
                <Separator />
                <div>
                    <h3 className="font-semibold mb-2">Custom Notes</h3>
                    <pre className="p-4 bg-secondary rounded-md text-sm text-secondary-foreground whitespace-pre-wrap font-code break-words">
                        {release.customNotes}
                    </pre>
                </div>
              </>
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

  // If 'open' and 'onOpenChange' are passed, it's a controlled dialog
  if (props.open !== undefined) {
    return <Dialog {...props}>{content}</Dialog>;
  }
  
  // Otherwise, it's a self-contained dialog with a trigger
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">View Details</Button>
      </DialogTrigger>
      {content}
    </Dialog>
  );
}
