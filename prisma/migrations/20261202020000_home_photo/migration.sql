-- AlterTable
ALTER TABLE "SiteContent" ADD COLUMN     "heroImageAlt" TEXT,
ADD COLUMN     "heroImageId" TEXT;

-- AddForeignKey
ALTER TABLE "SiteContent" ADD CONSTRAINT "SiteContent_heroImageId_fkey" FOREIGN KEY ("heroImageId") REFERENCES "Image"("id") ON DELETE SET NULL ON UPDATE CASCADE;

