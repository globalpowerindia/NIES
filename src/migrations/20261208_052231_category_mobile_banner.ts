import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "categories" ADD COLUMN "mobile_banner_image_id" integer;
  ALTER TABLE "categories" ADD CONSTRAINT "categories_mobile_banner_image_id_media_id_fk" FOREIGN KEY ("mobile_banner_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "categories_mobile_banner_image_idx" ON "categories" USING btree ("mobile_banner_image_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "categories" DROP CONSTRAINT "categories_mobile_banner_image_id_media_id_fk";
  
  DROP INDEX "categories_mobile_banner_image_idx";
  ALTER TABLE "categories" DROP COLUMN "mobile_banner_image_id";`)
}
