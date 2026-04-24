"use server";

import { prisma } from "@/lib/prisma";

export async function logCsvUpload(params: {
  projectId: string;
  filename: string;
  rowsAttempted: number;
  rowsImported: number;
  rowsSkipped: number;
}): Promise<void> {
  await prisma.csvUploadLog.create({
    data: {
      projectId: params.projectId,
      filename: params.filename,
      rowsAttempted: params.rowsAttempted,
      rowsImported: params.rowsImported,
      rowsSkipped: params.rowsSkipped,
    },
  });
}
