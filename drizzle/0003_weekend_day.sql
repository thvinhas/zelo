CREATE TYPE "public"."weekend_day" AS ENUM('qualquer', 'sabado', 'domingo');--> statement-breakpoint
ALTER TABLE "maintenances" ADD COLUMN "weekend_day" "weekend_day" DEFAULT 'qualquer' NOT NULL;