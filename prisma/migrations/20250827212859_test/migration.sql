-- CreateTable
CREATE TABLE "ProcessingTask" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "projectId" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "progress" INTEGER NOT NULL,
    "processedFiles" INTEGER NOT NULL,
    "totalFiles" INTEGER NOT NULL,
    "generatedReports" INTEGER NOT NULL,
    "completed" BOOLEAN NOT NULL DEFAULT false,
    "startTime" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endTime" DATETIME,
    "error" TEXT,
    CONSTRAINT "ProcessingTask_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
