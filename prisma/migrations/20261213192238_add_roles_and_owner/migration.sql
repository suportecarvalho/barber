-- CreateEnum
CREATE TYPE "Role" AS ENUM ('CLIENT', 'BARBERSHOP_OWNER', 'MASTER');

-- AlterTable
ALTER TABLE "Barbershop" ADD COLUMN     "ownerId" TEXT;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "role" "Role" NOT NULL DEFAULT 'CLIENT';

-- AddForeignKey
ALTER TABLE "Barbershop" ADD CONSTRAINT "Barbershop_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
