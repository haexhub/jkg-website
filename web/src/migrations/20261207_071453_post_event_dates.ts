import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "posts_event_dates" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"start_date" timestamp(3) with time zone,
  	"end_date" timestamp(3) with time zone,
  	"all_day" boolean,
  	"location" varchar,
  	"title" varchar,
  	"highlight" boolean
  );
  
  CREATE TABLE "_posts_v_version_event_dates" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"start_date" timestamp(3) with time zone,
  	"end_date" timestamp(3) with time zone,
  	"all_day" boolean,
  	"location" varchar,
  	"title" varchar,
  	"highlight" boolean,
  	"_uuid" varchar
  );
  
  ALTER TABLE "pages_blocks_kepler" ALTER COLUMN "text" SET DEFAULT 'Kepler entdeckte, dass die Planeten auf Ellipsen um die Sonne laufen – nahe der Sonne schneller, weiter draußen langsamer, und je größer die Bahn, desto länger dauert ein Umlauf. Die Animation zeigt unser Sonnensystem auf seinen echten Bahnen, ausgehend von der heutigen Stellung der Planeten.';
  ALTER TABLE "_pages_v_blocks_kepler" ALTER COLUMN "text" SET DEFAULT 'Kepler entdeckte, dass die Planeten auf Ellipsen um die Sonne laufen – nahe der Sonne schneller, weiter draußen langsamer, und je größer die Bahn, desto länger dauert ein Umlauf. Die Animation zeigt unser Sonnensystem auf seinen echten Bahnen, ausgehend von der heutigen Stellung der Planeten.';
  ALTER TABLE "events" ADD COLUMN "source_row" varchar;
  ALTER TABLE "events" ADD COLUMN "wp_id" numeric;
  ALTER TABLE "_events_v" ADD COLUMN "version_source_row" varchar;
  ALTER TABLE "_events_v" ADD COLUMN "version_wp_id" numeric;
  ALTER TABLE "posts_event_dates" ADD CONSTRAINT "posts_event_dates_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_version_event_dates" ADD CONSTRAINT "_posts_v_version_event_dates_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "posts_event_dates_order_idx" ON "posts_event_dates" USING btree ("_order");
  CREATE INDEX "posts_event_dates_parent_id_idx" ON "posts_event_dates" USING btree ("_parent_id");
  CREATE INDEX "_posts_v_version_event_dates_order_idx" ON "_posts_v_version_event_dates" USING btree ("_order");
  CREATE INDEX "_posts_v_version_event_dates_parent_id_idx" ON "_posts_v_version_event_dates" USING btree ("_parent_id");
  CREATE INDEX "events_source_row_idx" ON "events" USING btree ("source_row");
  CREATE INDEX "events_wp_id_idx" ON "events" USING btree ("wp_id");
  CREATE INDEX "_events_v_version_version_source_row_idx" ON "_events_v" USING btree ("version_source_row");
  CREATE INDEX "_events_v_version_version_wp_id_idx" ON "_events_v" USING btree ("version_wp_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "posts_event_dates" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_posts_v_version_event_dates" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "posts_event_dates" CASCADE;
  DROP TABLE "_posts_v_version_event_dates" CASCADE;
  DROP INDEX "events_source_row_idx";
  DROP INDEX "events_wp_id_idx";
  DROP INDEX "_events_v_version_version_source_row_idx";
  DROP INDEX "_events_v_version_version_wp_id_idx";
  ALTER TABLE "pages_blocks_kepler" ALTER COLUMN "text" SET DEFAULT 'Kepler entdeckte, dass Planeten auf Ellipsen um die Sonne laufen – nahe der Sonne schneller, weiter draußen langsamer. Die gelbe Fläche zeigt sein zweites Gesetz: In gleichen Zeiten überstreicht der Fahrstrahl gleiche Flächen.';
  ALTER TABLE "_pages_v_blocks_kepler" ALTER COLUMN "text" SET DEFAULT 'Kepler entdeckte, dass Planeten auf Ellipsen um die Sonne laufen – nahe der Sonne schneller, weiter draußen langsamer. Die gelbe Fläche zeigt sein zweites Gesetz: In gleichen Zeiten überstreicht der Fahrstrahl gleiche Flächen.';
  ALTER TABLE "events" DROP COLUMN "source_row";
  ALTER TABLE "events" DROP COLUMN "wp_id";
  ALTER TABLE "_events_v" DROP COLUMN "version_source_row";
  ALTER TABLE "_events_v" DROP COLUMN "version_wp_id";`)
}
