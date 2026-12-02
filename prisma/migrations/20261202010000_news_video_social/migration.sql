-- AlterTable
ALTER TABLE "Post" ADD COLUMN     "author" TEXT,
ADD COLUMN     "pinned" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "Recording" ADD COLUMN     "videoFile" TEXT;

-- AlterTable
ALTER TABLE "SiteContent" ADD COLUMN     "facebookUrl" TEXT,
ADD COLUMN     "instagramUrl" TEXT,
ADD COLUMN     "linkedinUrl" TEXT;


-- Existing settings row: start with PAOM's current social accounts.
UPDATE "SiteContent" SET
  "facebookUrl" = 'https://www.facebook.com/groups/PAsinObesityMedicine',
  "instagramUrl" = 'https://www.instagram.com/pasinobesitymedicine',
  "linkedinUrl" = 'https://www.linkedin.com/in/pasinobesitymedicine/';
