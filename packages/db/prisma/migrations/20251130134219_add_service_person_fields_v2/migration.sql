/*
  Warnings:

  - Added the required column `city` to the `service_persons` table without a default value. This is not possible if the table is not empty.
  - Added the required column `pincode` to the `service_persons` table without a default value. This is not possible if the table is not empty.
  - Added the required column `state` to the `service_persons` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "service_persons" ADD COLUMN     "city" TEXT NOT NULL,
ADD COLUMN     "pincode" TEXT NOT NULL,
ADD COLUMN     "service_types" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "state" TEXT NOT NULL;
