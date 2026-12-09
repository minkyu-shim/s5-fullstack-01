-- CreateEnum
CREATE TYPE "AscentStyle" AS ENUM ('FLASH', 'REDPOINT', 'ATTEMPT');

-- CreateTable
CREATE TABLE "Gym" (
    "id" SERIAL NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "description" TEXT NOT NULL,

    CONSTRAINT "Gym_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Route" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "grade" TEXT NOT NULL,
    "color" TEXT NOT NULL,
    "wall" TEXT NOT NULL,
    "setAt" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "removedAt" DATE,
    "ascentCount" INTEGER NOT NULL DEFAULT 0,
    "gymId" INTEGER NOT NULL,

    CONSTRAINT "Route_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Ascent" (
    "id" SERIAL NOT NULL,
    "climberName" TEXT NOT NULL,
    "style" "AscentStyle" NOT NULL,
    "date" DATE NOT NULL,
    "comment" TEXT,
    "routeId" INTEGER NOT NULL,

    CONSTRAINT "Ascent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Gym_slug_key" ON "Gym"("slug");

-- CreateIndex
CREATE INDEX "Route_gymId_idx" ON "Route"("gymId");

-- CreateIndex
CREATE INDEX "Ascent_routeId_idx" ON "Ascent"("routeId");

-- AddForeignKey
ALTER TABLE "Route" ADD CONSTRAINT "Route_gymId_fkey" FOREIGN KEY ("gymId") REFERENCES "Gym"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Ascent" ADD CONSTRAINT "Ascent_routeId_fkey" FOREIGN KEY ("routeId") REFERENCES "Route"("id") ON DELETE CASCADE ON UPDATE CASCADE;
