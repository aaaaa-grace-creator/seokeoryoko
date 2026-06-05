-- AlterTable: 커뮤니티 글 상단 고정
ALTER TABLE "BoardPost" ADD COLUMN "isPinned" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "BoardPost" ADD COLUMN "pinnedAt" TIMESTAMP(3);

CREATE INDEX "BoardPost_isPinned_pinnedAt_idx" ON "BoardPost"("isPinned", "pinnedAt");
