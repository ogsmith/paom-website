-- AlterTable
ALTER TABLE "Event" ADD COLUMN     "emailMembers" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "emailedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "Post" ADD COLUMN     "emailMembers" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "emailedAt" TIMESTAMP(3),
ADD COLUMN     "imageAlt" TEXT,
ADD COLUMN     "imageId" TEXT;

-- CreateTable
CREATE TABLE "Image" (
    "id" TEXT NOT NULL,
    "mime" TEXT NOT NULL,
    "size" INTEGER NOT NULL,
    "data" BYTEA NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Image_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Post" ADD CONSTRAINT "Post_imageId_fkey" FOREIGN KEY ("imageId") REFERENCES "Image"("id") ON DELETE SET NULL ON UPDATE CASCADE;


-- Content that existed before automatic announcements counts as already announced,
-- so turning this feature on doesn't email members about old posts and events.
UPDATE "Post" SET "emailedAt" = CURRENT_TIMESTAMP WHERE "status" = 'PUBLISHED';
UPDATE "Event" SET "emailedAt" = CURRENT_TIMESTAMP;
