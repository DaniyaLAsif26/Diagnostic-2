-- AlterTable
ALTER TABLE "users" ADD COLUMN     "address_line_1" VARCHAR(150),
ADD COLUMN     "address_line_2" VARCHAR(150),
ADD COLUMN     "dob" DATE,
ADD COLUMN     "pincode" VARCHAR(6);
