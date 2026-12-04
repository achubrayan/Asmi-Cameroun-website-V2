CREATE TABLE `notificationDeliveries` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`dedupeKey` varchar(190) NOT NULL,
	`submissionKind` varchar(80) NOT NULL,
	`submissionId` bigint unsigned NOT NULL,
	`notificationType` enum('administrative_alert','subscriber_confirmation') NOT NULL,
	`recipient` varchar(320) NOT NULL,
	`subject` varchar(255) NOT NULL,
	`textBody` text NOT NULL,
	`status` enum('pending','sent','failed','retry_scheduled') NOT NULL DEFAULT 'pending',
	`transport` varchar(80) NOT NULL DEFAULT 'not_configured',
	`attempts` int NOT NULL DEFAULT 0,
	`maxAttempts` int NOT NULL DEFAULT 3,
	`nextAttemptAt` timestamp,
	`providerMessageId` varchar(255),
	`lastError` text,
	`sentAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `notificationDeliveries_id` PRIMARY KEY(`id`),
	CONSTRAINT `notificationDeliveries_dedupeKey_unique` UNIQUE(`dedupeKey`)
);
--> statement-breakpoint
CREATE TABLE `pageBlocks` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`pageId` bigint unsigned NOT NULL,
	`blockKey` varchar(120) NOT NULL,
	`blockType` enum('hero','rich_text','pillars','cta','image','links') NOT NULL,
	`sortOrder` int NOT NULL DEFAULT 0,
	`visible` boolean NOT NULL DEFAULT true,
	`configEn` text NOT NULL,
	`configFr` text NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `pageBlocks_id` PRIMARY KEY(`id`),
	CONSTRAINT `pageBlocks_page_key_unique` UNIQUE(`pageId`,`blockKey`)
);
--> statement-breakpoint
ALTER TABLE `publicDatasets` ADD `categoryEn` varchar(160) DEFAULT 'Approved evidence' NOT NULL;--> statement-breakpoint
ALTER TABLE `publicDatasets` ADD `categoryFr` varchar(160) DEFAULT 'Données approuvées' NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `disabledAt` timestamp;--> statement-breakpoint
ALTER TABLE `users` ADD `sessionRevokedAt` timestamp;