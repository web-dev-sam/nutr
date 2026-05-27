CREATE TABLE "foods" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"protein_per100g" real NOT NULL,
	"kcal_per100g" real NOT NULL,
	"fiber_per100g" real,
	"fat_per100g" real,
	"carb_per100g" real
);
--> statement-breakpoint
CREATE TABLE "food_logs" (
	"id" serial PRIMARY KEY NOT NULL,
	"date" date NOT NULL,
	"food_id" integer,
	"name" text NOT NULL,
	"protein_per100g" real NOT NULL,
	"kcal_per100g" real NOT NULL,
	"fiber_per100g" real,
	"fat_per100g" real,
	"carb_per100g" real,
	"amount_eaten" real NOT NULL,
	"container_start" real,
	"container_end" real,
	"start_auto_filled" boolean,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_settings" (
	"id" text PRIMARY KEY DEFAULT 'default' NOT NULL,
	"weight" real,
	"height" real,
	"age" integer,
	"gender" real,
	"activity" real,
	"goal" real,
	"protein_goal" real,
	"fiber_goal" real DEFAULT 25 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "food_logs" ADD CONSTRAINT "food_logs_food_id_foods_id_fk" FOREIGN KEY ("food_id") REFERENCES "public"."foods"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "food_logs_date_idx" ON "food_logs" USING btree ("date");
