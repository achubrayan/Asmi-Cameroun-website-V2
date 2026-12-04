ALTER TABLE `collaborationRecords` ADD `ownerId` bigint unsigned;--> statement-breakpoint
ALTER TABLE `collaborationRecords` ADD `reviewedBy` bigint unsigned;--> statement-breakpoint
ALTER TABLE `collaborationRecords` ADD `approvedBy` bigint unsigned;--> statement-breakpoint
ALTER TABLE `collaborationRecords` ADD `publishedAt` timestamp;--> statement-breakpoint
ALTER TABLE `events` ADD `reviewedBy` bigint unsigned;--> statement-breakpoint
ALTER TABLE `events` ADD `approvedBy` bigint unsigned;--> statement-breakpoint
ALTER TABLE `publicPolicies` ADD `ownerId` bigint unsigned;--> statement-breakpoint
ALTER TABLE `publicPolicies` ADD `reviewedBy` bigint unsigned;--> statement-breakpoint
ALTER TABLE `publicPolicies` ADD `approvedBy` bigint unsigned;--> statement-breakpoint
ALTER TABLE `publicPolicies` ADD `publishedAt` timestamp;--> statement-breakpoint
ALTER TABLE `siteSettings` ADD `draftValueText` text;--> statement-breakpoint
ALTER TABLE `siteSettings` ADD `status` enum('draft','in_review','approved','published','archived') DEFAULT 'published' NOT NULL;--> statement-breakpoint
ALTER TABLE `siteSettings` ADD `ownerId` bigint unsigned;--> statement-breakpoint
ALTER TABLE `siteSettings` ADD `reviewedBy` bigint unsigned;--> statement-breakpoint
ALTER TABLE `siteSettings` ADD `approvedBy` bigint unsigned;--> statement-breakpoint
ALTER TABLE `siteSettings` ADD `publishedAt` timestamp;--> statement-breakpoint
ALTER TABLE `teamProfiles` ADD `ownerId` bigint unsigned;--> statement-breakpoint
ALTER TABLE `teamProfiles` ADD `reviewedBy` bigint unsigned;--> statement-breakpoint
ALTER TABLE `teamProfiles` ADD `approvedBy` bigint unsigned;--> statement-breakpoint
ALTER TABLE `teamProfiles` ADD `publishedAt` timestamp;