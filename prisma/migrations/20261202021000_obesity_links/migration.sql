-- CreateTable
CREATE TABLE "ObesityLink" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "group" TEXT NOT NULL,
    "description" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ObesityLink_pkey" PRIMARY KEY ("id")
);


-- Starter links so the page isn't empty. Admins can edit or delete them.
INSERT INTO "ObesityLink" ("id", "title", "url", "group", "description", "sortOrder", "updatedAt") VALUES
  ('starter_oma',  'Obesity Medicine Association', 'https://obesitymedicine.org/', 'Professional organizations', 'Clinical resources, the Obesity Algorithm, and education for obesity medicine clinicians.', 1, now()),
  ('starter_tos',  'The Obesity Society', 'https://www.obesity.org/', 'Professional organizations', 'Research, guidelines and ObesityWeek.', 2, now()),
  ('starter_abom', 'American Board of Obesity Medicine', 'https://www.abom.org/', 'Professional organizations', 'Certification in obesity medicine.', 3, now()),
  ('starter_aapa', 'AAPA', 'https://www.aapa.org/', 'Professional organizations', 'The national professional society for PAs.', 4, now()),
  ('starter_oac',  'Obesity Action Coalition', 'https://www.obesityaction.org/', 'For patients', 'Education, support and advocacy for people living with obesity.', 1, now()),
  ('starter_cdc',  'CDC: Overweight and Obesity', 'https://www.cdc.gov/obesity/', 'Data and public health', 'U.S. data, causes and public health programs.', 1, now());
