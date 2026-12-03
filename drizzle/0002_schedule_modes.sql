CREATE TYPE "public"."schedule_mode" AS ENUM('apos_feito', 'data_fixa');--> statement-breakpoint
ALTER TABLE "maintenances" ADD COLUMN "schedule_mode" "schedule_mode" DEFAULT 'apos_feito' NOT NULL;--> statement-breakpoint
ALTER TABLE "maintenances" ADD COLUMN "anchor_date" date;--> statement-breakpoint
ALTER TABLE "maintenances" ADD COLUMN "weekend_only" boolean DEFAULT false NOT NULL;