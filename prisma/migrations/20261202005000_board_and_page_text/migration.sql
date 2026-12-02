-- CreateTable
CREATE TABLE "BoardMember" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "title" TEXT,
    "credentials" TEXT,
    "bio" TEXT,
    "imageId" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BoardMember_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PageText" (
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PageText_pkey" PRIMARY KEY ("key")
);

-- AddForeignKey
ALTER TABLE "BoardMember" ADD CONSTRAINT "BoardMember_imageId_fkey" FOREIGN KEY ("imageId") REFERENCES "Image"("id") ON DELETE SET NULL ON UPDATE CASCADE;


-- Carry over text already edited under Site content into the new per-page text (skip values still at the original default).
INSERT INTO "PageText" ("key", "value", "updatedAt")
SELECT k, v, CURRENT_TIMESTAMP FROM (
  SELECT 'home.heroTitle' AS k, "heroTitle" AS v FROM "SiteContent" WHERE "id" = 1
  UNION ALL SELECT 'home.heroText', "heroText" FROM "SiteContent" WHERE "id" = 1
  UNION ALL SELECT 'about.mission', "aboutMission" FROM "SiteContent" WHERE "id" = 1
) t
WHERE v NOT IN (
  'The professional home for PAs in obesity medicine.',
  'Live and recorded webinars, CME, clinic resources, and a national community of PAs who treat obesity.',
  'The vision and mission of PAOM is to represent PAs practicing or interested in obesity medicine, so as to maximize the benefit of their services to the public, ensure their professional growth, personal excellence, and recognition, and support their efforts to improve the quality, accessibility, and cost-effectiveness of patient-centered health care for patients with obesity.'
)
ON CONFLICT ("key") DO NOTHING;
