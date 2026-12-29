ALTER TABLE `teachers` ADD `version` integer DEFAULT 1 NOT NULL;
--> statement-breakpoint
ALTER TABLE `teachers` ADD `updated_at` text DEFAULT '1970-01-01T00:00:00.000Z' NOT NULL;
--> statement-breakpoint
UPDATE `teachers` SET `updated_at` = `created_at` WHERE `updated_at` = '1970-01-01T00:00:00.000Z';
--> statement-breakpoint
ALTER TABLE `media_assets` ADD `status` text DEFAULT 'active' NOT NULL;
--> statement-breakpoint
ALTER TABLE `media_assets` ADD `version` integer DEFAULT 1 NOT NULL;
--> statement-breakpoint
ALTER TABLE `media_assets` ADD `purge_token` text;
--> statement-breakpoint
ALTER TABLE `praise_letters` ADD `deleted_at` text;
