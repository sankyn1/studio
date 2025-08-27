"use client";

import type { Release } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ReleaseDetailsDialog } from "./release-details-dialog";
import { ScrollArea } from "./ui/scroll-area";
import { Button } from "./ui/button";
import { Pencil, FileDown } from "lucide-react";
import { useState } from "react";
import { AddNoteDialog } from "./add-note-dialog";
import { exportReleasesToCsv } from "@/lib/export-releases";


interface ReleaseHistoryProps {
  releases: Release[];
  onNoteAdded: (releaseId: string, note: string) => void;
  getPreviousRelease: (currentIndex: number) => Release | undefined;
}

export function ReleaseHistory({ releases, onNoteAdded, getPreviousRelease }: ReleaseHistoryProps) {
  const [editingRelease, setEditingRelease] = useState<Release | null>(null);

  const handleExport = () => {
    exportReleasesToCsv(releases);
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Release History</CardTitle>
              <CardDescription>A log of all previously created releases.</CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={handleExport} disabled={releases.length === 0}>
              <FileDown className="mr-2 h-4 w-4" />
              Export to Excel
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {releases.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-lg">
              <p className="text-muted-foreground">No releases have been created yet.</p>
              <p className="text-sm text-muted-foreground/80">Your created releases will appear here.</p>
            </div>
          ) : (
            <ScrollArea className="h-[calc(100vh-24rem)]">
              <Table>
                <TableHeader className="sticky top-0 bg-card z-10">
                  <TableRow>
                    <TableHead>Version</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {releases.map((release, index) => (
                    <TableRow key={release.id}>
                      <TableCell className="font-medium">{release.version}</TableCell>
                      <TableCell>
                        <Badge variant={release.clientType === 'VCL' ? 'secondary' : 'outline'}>
                          {release.clientType}
                        </Badge>
                      </TableCell>
                      <TableCell>{new Date(release.createdAt).toLocaleDateString()}</TableCell>
                      <TableCell className="text-right space-x-2">
                         <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setEditingRelease(release)}>
                          <Pencil className="h-4 w-4" />
                         </Button>
                         <ReleaseDetailsDialog release={release} previousRelease={getPreviousRelease(index)} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
          )}
        </CardContent>
      </Card>
       {editingRelease && (
          <AddNoteDialog
            release={editingRelease}
            isOpen={!!editingRelease}
            onClose={() => setEditingRelease(null)}
            onNoteAdded={onNoteAdded}
          />
        )}
    </>
  );
}
