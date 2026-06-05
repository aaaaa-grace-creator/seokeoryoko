-- AlterTable: 비회원 댓글 (guestName) 지원
ALTER TABLE "Comment" ALTER COLUMN "userId" DROP NOT NULL;
ALTER TABLE "Comment" ADD COLUMN "guestName" TEXT;
