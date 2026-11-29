CREATE TABLE "categories" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(60) NOT NULL,
	"icon" varchar(40) DEFAULT 'shapes' NOT NULL,
	"color" varchar(9) DEFAULT '#7c53e8' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_default" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "categories_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "leads" (
	"id" serial PRIMARY KEY NOT NULL,
	"campaign_id" integer,
	"client_id" integer,
	"name" varchar(120) NOT NULL,
	"business" varchar(160) DEFAULT '' NOT NULL,
	"phone" varchar(30) NOT NULL,
	"email" varchar(180) DEFAULT '' NOT NULL,
	"city" varchar(80) DEFAULT '' NOT NULL,
	"interests" varchar(400) DEFAULT '' NOT NULL,
	"coupon_used" varchar(40) DEFAULT '' NOT NULL,
	"page_url" text DEFAULT '' NOT NULL,
	"message" text DEFAULT '' NOT NULL,
	"source" varchar(40) DEFAULT 'website' NOT NULL,
	"status" varchar(20) DEFAULT 'New' NOT NULL,
	"notes" text DEFAULT '' NOT NULL,
	"follow_up_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "sticker_categories" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
DROP TABLE "sticker_categories" CASCADE;--> statement-breakpoint
ALTER TABLE "workspace_settings" ALTER COLUMN "owner" SET DEFAULT 'Rohit Prajapati';--> statement-breakpoint
ALTER TABLE "workspace_settings" ALTER COLUMN "email" SET DEFAULT 'rohit@customlogicinnovation.com';--> statement-breakpoint
ALTER TABLE "qr_campaigns" ADD COLUMN "category_id" integer;--> statement-breakpoint
ALTER TABLE "qr_campaigns" ADD COLUMN "product_sku" varchar(60) DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "qr_campaigns" ADD COLUMN "coupon_code" varchar(40) DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "qr_campaigns" ADD COLUMN "offer_text" varchar(120) DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "qr_campaigns" ADD COLUMN "placement_location" varchar(120) DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "qr_campaigns" ADD COLUMN "printed_batch_qty" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "qr_campaigns" ADD COLUMN "total_scans" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "qr_campaigns" ADD COLUMN "redeemed_count" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "qr_campaigns" ADD COLUMN "expires_at" timestamp;--> statement-breakpoint
ALTER TABLE "clients" ADD COLUMN "store_domain" varchar(180) DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "scan_logs" ADD COLUMN "is_unique_visitor" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "scan_logs" ADD COLUMN "converted_to_lead" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "scan_logs" ADD COLUMN "coupon_redeemed" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "workspace_settings" ADD COLUMN "categories_seeded" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "leads" ADD CONSTRAINT "leads_campaign_id_qr_campaigns_id_fk" FOREIGN KEY ("campaign_id") REFERENCES "public"."qr_campaigns"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "leads" ADD CONSTRAINT "leads_client_id_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."clients"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "lead_status_idx" ON "leads" USING btree ("status");--> statement-breakpoint
CREATE INDEX "lead_created_idx" ON "leads" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "lead_campaign_idx" ON "leads" USING btree ("campaign_id");--> statement-breakpoint
ALTER TABLE "qr_campaigns" ADD CONSTRAINT "qr_campaigns_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "campaign_coupon_idx" ON "qr_campaigns" USING btree ("coupon_code");