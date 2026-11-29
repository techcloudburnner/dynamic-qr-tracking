CREATE TABLE "qr_campaigns" (
	"id" serial PRIMARY KEY NOT NULL,
	"client_id" integer NOT NULL,
	"name" varchar(160) NOT NULL,
	"short_code" varchar(40) NOT NULL,
	"medium" varchar(50) NOT NULL,
	"destination" text NOT NULL,
	"status" varchar(20) DEFAULT 'Active' NOT NULL,
	"color" varchar(9) DEFAULT '#282133' NOT NULL,
	"starts_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "qr_campaigns_short_code_unique" UNIQUE("short_code")
);
--> statement-breakpoint
CREATE TABLE "clients" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(160) NOT NULL,
	"contact_name" varchar(120) DEFAULT '' NOT NULL,
	"email" varchar(180) DEFAULT '' NOT NULL,
	"phone" varchar(30) DEFAULT '' NOT NULL,
	"city" varchar(80) DEFAULT 'Indore' NOT NULL,
	"color" varchar(9) DEFAULT '#7652e8' NOT NULL,
	"share_token" varchar(64) NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "clients_share_token_unique" UNIQUE("share_token")
);
--> statement-breakpoint
CREATE TABLE "scan_logs" (
	"id" serial PRIMARY KEY NOT NULL,
	"campaign_id" integer NOT NULL,
	"visitor_hash" varchar(64) NOT NULL,
	"device" varchar(30) NOT NULL,
	"city" varchar(80) DEFAULT 'Unknown' NOT NULL,
	"user_agent" text DEFAULT '' NOT NULL,
	"referrer" text DEFAULT '' NOT NULL,
	"scanned_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sticker_categories" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(50) NOT NULL,
	"icon" varchar(40) DEFAULT 'shapes' NOT NULL,
	"color" varchar(9) DEFAULT '#7c53e8' NOT NULL,
	"is_default" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "sticker_categories_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "workspace_settings" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"name" varchar(120) DEFAULT 'Custom Logic Innovation' NOT NULL,
	"owner" varchar(120) DEFAULT 'Rohit Patel' NOT NULL,
	"email" varchar(180) DEFAULT 'rohit@customlogic.in' NOT NULL,
	"notifications" boolean DEFAULT true NOT NULL,
	"demo_seeded" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
ALTER TABLE "qr_campaigns" ADD CONSTRAINT "qr_campaigns_client_id_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."clients"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scan_logs" ADD CONSTRAINT "scan_logs_campaign_id_qr_campaigns_id_fk" FOREIGN KEY ("campaign_id") REFERENCES "public"."qr_campaigns"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "campaign_client_idx" ON "qr_campaigns" USING btree ("client_id");--> statement-breakpoint
CREATE INDEX "scan_campaign_idx" ON "scan_logs" USING btree ("campaign_id");--> statement-breakpoint
CREATE INDEX "scan_time_idx" ON "scan_logs" USING btree ("scanned_at");--> statement-breakpoint
CREATE INDEX "scan_visitor_idx" ON "scan_logs" USING btree ("visitor_hash");