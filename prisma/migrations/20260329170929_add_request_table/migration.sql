/*
  Warnings:

  - You are about to drop the column `passkey_hash` on the `RegistrationRequest` table. All the data in the column will be lost.
  - Added the required column `passkey` to the `RegistrationRequest` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "RegistrationRequest" DROP COLUMN "passkey_hash",
ADD COLUMN     "passkey" TEXT NOT NULL;
