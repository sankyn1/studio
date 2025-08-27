"use client";

import type { Release } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ReleaseDetailsDialog } from "./release-details-dialog";
import { ScrollArea } from "./ui/scroll-area";

export function ReleaseHistory({ releases }: { releases: Release[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Release History</CardTitle>
        <CardDescription>A log of all previously generated releases.</CardDescription>
      </CardHeader>
      <CardContent>
        {releases.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-lg">
            <p className="text-muted-foreground">No releases have been created yet.</p>
            <p className="text-sm text-muted-foreground/80">Your generated releases will appear here.</p>
          </div>
        ) : (
          <ScrollArea className="h-[450px] lg:h-[calc(100vh-22rem)]">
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
                {releases.map((release) => (
                  <TableRow key={release.id}>
                    <TableCell className="font-medium">{release.version}</TableCell>
                    <TableCell>
                      <Badge variant={release.clientType === 'VCL' ? 'secondary' : 'outline'}>
                        {release.clientType}
                      </Badge>
                    </TableCell>
                    <TableCell>{new Date(release.createdAt).toLocaleDateString()}</TableCell>
                    <TableCell className="text-right">
                       <ReleaseDetailsDialog release={release} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}
