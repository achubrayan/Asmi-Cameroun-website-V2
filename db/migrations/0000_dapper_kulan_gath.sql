CREATE TABLE `auditLogs` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`actorId` bigint unsigned,
	`action` varchar(180) NOT NULL,
	`entityType` varchar(120) NOT NULL,
	`entityId` varchar(80),
	`detailsJson` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `auditLogs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `collaborationRecords` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`organisationName` varchar(255) NOT NULL,
	`relationshipStage` enum('contacted','exploratory_discussion','letter_of_intent','informal_collaboration','formal_mou','confirmed_funded_partnership','implementing_partnership') NOT NULL,
	`publicNotesEn` text,
	`publicNotesFr` text,
	`logoApproved` boolean NOT NULL DEFAULT false,
	`verified` boolean NOT NULL DEFAULT false,
	`displayPublic` boolean NOT NULL DEFAULT false,
	`status` enum('draft','in_review','approved','published','archived') NOT NULL DEFAULT 'draft',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `collaborationRecords_id` PRIMARY KEY(`id`),
	CONSTRAINT `collaborationRecords_organisationName_unique` UNIQUE(`organisationName`)
);
--> statement-breakpoint
CREATE TABLE `contactEnquiries` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`name` varchar(180) NOT NULL,
	`email` varchar(320) NOT NULL,
	`category` varchar(180) NOT NULL,
	`message` text NOT NULL,
	`language` enum('en','fr') NOT NULL,
	`consentAt` timestamp NOT NULL,
	`reviewStatus` enum('new','in_review','responded','archived') NOT NULL DEFAULT 'new',
	`reviewedBy` bigint unsigned,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `contactEnquiries_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `donationPledges` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`displayName` varchar(180) NOT NULL,
	`contact` varchar(320),
	`amountFcfa` bigint NOT NULL,
	`showFirstName` boolean NOT NULL DEFAULT false,
	`consentAt` timestamp,
	`pledgeStatus` enum('pledged','confirmed','cancelled','rejected','legacy_aggregate') NOT NULL DEFAULT 'pledged',
	`confirmedAmountFcfa` bigint,
	`confirmedAt` timestamp,
	`financeReviewerId` bigint unsigned,
	`reconciliationNote` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `donationPledges_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `events` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`slugEn` varchar(180) NOT NULL,
	`slugFr` varchar(180) NOT NULL,
	`titleEn` varchar(255) NOT NULL,
	`titleFr` varchar(255) NOT NULL,
	`descriptionEn` text NOT NULL,
	`descriptionFr` text NOT NULL,
	`locationEn` varchar(255),
	`locationFr` varchar(255),
	`startsAt` timestamp NOT NULL,
	`endsAt` timestamp,
	`eventStatus` enum('upcoming','completed','postponed','cancelled') NOT NULL,
	`status` enum('draft','in_review','approved','published','archived') NOT NULL DEFAULT 'draft',
	`ownerId` bigint unsigned,
	`publishedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `events_id` PRIMARY KEY(`id`),
	CONSTRAINT `events_slugEn_unique` UNIQUE(`slugEn`),
	CONSTRAINT `events_slugFr_unique` UNIQUE(`slugFr`)
);
--> statement-breakpoint
CREATE TABLE `mediaAssets` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`storageKey` varchar(512) NOT NULL,
	`fileName` varchar(512) NOT NULL,
	`contentType` varchar(120) NOT NULL,
	`sizeBytes` bigint NOT NULL,
	`ownerId` bigint unsigned NOT NULL,
	`sourceLabel` varchar(255) NOT NULL,
	`usagePermission` varchar(255) NOT NULL,
	`consentStatus` varchar(255) NOT NULL,
	`publicationApproved` boolean NOT NULL DEFAULT false,
	`altEn` varchar(255) NOT NULL,
	`altFr` varchar(255) NOT NULL,
	`restrictions` text,
	`status` enum('draft','in_review','approved','published','archived') NOT NULL DEFAULT 'draft',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `mediaAssets_id` PRIMARY KEY(`id`),
	CONSTRAINT `mediaAssets_storageKey_unique` UNIQUE(`storageKey`)
);
--> statement-breakpoint
CREATE TABLE `newsArticles` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`slugEn` varchar(180) NOT NULL,
	`slugFr` varchar(180) NOT NULL,
	`titleEn` varchar(255) NOT NULL,
	`titleFr` varchar(255) NOT NULL,
	`excerptEn` text NOT NULL,
	`excerptFr` text NOT NULL,
	`bodyEn` text NOT NULL,
	`bodyFr` text NOT NULL,
	`categoryEn` varchar(120) NOT NULL,
	`categoryFr` varchar(120) NOT NULL,
	`imagePath` varchar(512),
	`imageAltEn` varchar(255),
	`imageAltFr` varchar(255),
	`featured` boolean NOT NULL DEFAULT false,
	`status` enum('draft','in_review','approved','published','archived') NOT NULL DEFAULT 'draft',
	`ownerId` bigint unsigned,
	`reviewedBy` bigint unsigned,
	`approvedBy` bigint unsigned,
	`publishedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `newsArticles_id` PRIMARY KEY(`id`),
	CONSTRAINT `newsArticles_slugEn_unique` UNIQUE(`slugEn`),
	CONSTRAINT `newsArticles_slugFr_unique` UNIQUE(`slugFr`)
);
--> statement-breakpoint
CREATE TABLE `newsletterSubscribers` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`email` varchar(320) NOT NULL,
	`language` enum('en','fr') NOT NULL,
	`consentAt` timestamp NOT NULL,
	`subscriptionStatus` enum('active','unsubscribed') NOT NULL DEFAULT 'active',
	`unsubscribeTokenHash` varchar(64) NOT NULL,
	`unsubscribedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `newsletterSubscribers_id` PRIMARY KEY(`id`),
	CONSTRAINT `newsletterSubscribers_email_unique` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE TABLE `pages` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`slugEn` varchar(180) NOT NULL,
	`slugFr` varchar(180) NOT NULL,
	`titleEn` varchar(255) NOT NULL,
	`titleFr` varchar(255) NOT NULL,
	`summaryEn` text NOT NULL,
	`summaryFr` text NOT NULL,
	`bodyEn` text,
	`bodyFr` text,
	`status` enum('draft','in_review','approved','published','archived') NOT NULL DEFAULT 'draft',
	`highRisk` boolean NOT NULL DEFAULT false,
	`ownerId` bigint unsigned,
	`reviewedBy` bigint unsigned,
	`approvedBy` bigint unsigned,
	`publishedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `pages_id` PRIMARY KEY(`id`),
	CONSTRAINT `pages_slugEn_unique` UNIQUE(`slugEn`),
	CONSTRAINT `pages_slugFr_unique` UNIQUE(`slugFr`)
);
--> statement-breakpoint
CREATE TABLE `partnershipEnquiries` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`organisationName` varchar(255) NOT NULL,
	`contactName` varchar(180) NOT NULL,
	`email` varchar(320) NOT NULL,
	`interest` varchar(180) NOT NULL,
	`proposal` text NOT NULL,
	`consentAt` timestamp NOT NULL,
	`reviewStatus` enum('new','in_review','responded','archived') NOT NULL DEFAULT 'new',
	`reviewedBy` bigint unsigned,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `partnershipEnquiries_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `programmeUpdates` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`programmeId` bigint unsigned NOT NULL,
	`titleEn` varchar(255) NOT NULL,
	`titleFr` varchar(255) NOT NULL,
	`bodyEn` text NOT NULL,
	`bodyFr` text NOT NULL,
	`updateDate` timestamp NOT NULL,
	`status` enum('draft','in_review','approved','published','archived') NOT NULL DEFAULT 'draft',
	`ownerId` bigint unsigned,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `programmeUpdates_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `programmes` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`slugEn` varchar(180) NOT NULL,
	`slugFr` varchar(180) NOT NULL,
	`titleEn` varchar(255) NOT NULL,
	`titleFr` varchar(255) NOT NULL,
	`summaryEn` text NOT NULL,
	`summaryFr` text NOT NULL,
	`backgroundEn` text,
	`backgroundFr` text,
	`objectivesEn` text,
	`objectivesFr` text,
	`activitiesEn` text,
	`activitiesFr` text,
	`targetGroupEn` text,
	`targetGroupFr` text,
	`geographyEn` varchar(255),
	`geographyFr` varchar(255),
	`pillar` enum('prevention','protection','advocacy','cross_cutting') NOT NULL,
	`implementationStatus` enum('concept','under_development','proposed_seeking_funding','approved_pilot','active','completed','suspended','archived') NOT NULL DEFAULT 'concept',
	`timelineEn` varchar(255),
	`timelineFr` varchar(255),
	`budgetFcfa` bigint,
	`budgetApprovedForPublication` boolean NOT NULL DEFAULT false,
	`publicIndicatorsEn` text,
	`publicIndicatorsFr` text,
	`verifiedResultsEn` text,
	`verifiedResultsFr` text,
	`responsibleFunctionEn` varchar(255),
	`responsibleFunctionFr` varchar(255),
	`featured` boolean NOT NULL DEFAULT false,
	`status` enum('draft','in_review','approved','published','archived') NOT NULL DEFAULT 'draft',
	`ownerId` bigint unsigned,
	`reviewedBy` bigint unsigned,
	`approvedBy` bigint unsigned,
	`publishedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `programmes_id` PRIMARY KEY(`id`),
	CONSTRAINT `programmes_slugEn_unique` UNIQUE(`slugEn`),
	CONSTRAINT `programmes_slugFr_unique` UNIQUE(`slugFr`)
);
--> statement-breakpoint
CREATE TABLE `publicDatasets` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`titleEn` varchar(255) NOT NULL,
	`titleFr` varchar(255) NOT NULL,
	`descriptionEn` text NOT NULL,
	`descriptionFr` text NOT NULL,
	`sourceLabel` varchar(255) NOT NULL,
	`methodology` text NOT NULL,
	`aggregationLevel` varchar(255) NOT NULL,
	`dataJson` text NOT NULL,
	`status` enum('draft','in_review','approved','published','archived') NOT NULL DEFAULT 'draft',
	`ownerId` bigint unsigned NOT NULL,
	`reviewedBy` bigint unsigned,
	`approvedBy` bigint unsigned,
	`publishedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `publicDatasets_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `publicPolicies` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`titleEn` varchar(255) NOT NULL,
	`titleFr` varchar(255) NOT NULL,
	`version` varchar(80) NOT NULL,
	`approvedAt` timestamp,
	`filePath` varchar(512) NOT NULL,
	`status` enum('draft','in_review','approved','published','archived') NOT NULL DEFAULT 'draft',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `publicPolicies_id` PRIMARY KEY(`id`),
	CONSTRAINT `publicPolicies_filePath_unique` UNIQUE(`filePath`)
);
--> statement-breakpoint
CREATE TABLE `redirects` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`legacyPath` varchar(512) NOT NULL,
	`destination` varchar(512) NOT NULL,
	`permanent` boolean NOT NULL DEFAULT true,
	`active` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `redirects_id` PRIMARY KEY(`id`),
	CONSTRAINT `redirects_legacyPath_unique` UNIQUE(`legacyPath`)
);
--> statement-breakpoint
CREATE TABLE `researchReports` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`slugEn` varchar(180) NOT NULL,
	`slugFr` varchar(180) NOT NULL,
	`titleEn` varchar(255) NOT NULL,
	`titleFr` varchar(255) NOT NULL,
	`abstractEn` text NOT NULL,
	`abstractFr` text NOT NULL,
	`methodologyEn` text,
	`methodologyFr` text,
	`sourceLabel` varchar(255),
	`downloadPath` varchar(512),
	`status` enum('draft','in_review','approved','published','archived') NOT NULL DEFAULT 'draft',
	`ownerId` bigint unsigned,
	`reviewedBy` bigint unsigned,
	`approvedBy` bigint unsigned,
	`publishedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `researchReports_id` PRIMARY KEY(`id`),
	CONSTRAINT `researchReports_slugEn_unique` UNIQUE(`slugEn`),
	CONSTRAINT `researchReports_slugFr_unique` UNIQUE(`slugFr`)
);
--> statement-breakpoint
CREATE TABLE `resources` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`slugEn` varchar(180) NOT NULL,
	`slugFr` varchar(180) NOT NULL,
	`titleEn` varchar(255) NOT NULL,
	`titleFr` varchar(255) NOT NULL,
	`summaryEn` text NOT NULL,
	`summaryFr` text NOT NULL,
	`bodyEn` text NOT NULL,
	`bodyFr` text NOT NULL,
	`categoryEn` varchar(160) NOT NULL,
	`categoryFr` varchar(160) NOT NULL,
	`downloadPath` varchar(512),
	`lastReviewedAt` timestamp,
	`referencesText` text,
	`status` enum('draft','in_review','approved','published','archived') NOT NULL DEFAULT 'draft',
	`ownerId` bigint unsigned,
	`reviewedBy` bigint unsigned,
	`approvedBy` bigint unsigned,
	`publishedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `resources_id` PRIMARY KEY(`id`),
	CONSTRAINT `resources_slugEn_unique` UNIQUE(`slugEn`),
	CONSTRAINT `resources_slugFr_unique` UNIQUE(`slugFr`)
);
--> statement-breakpoint
CREATE TABLE `siteSettings` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`settingKey` varchar(180) NOT NULL,
	`valueText` text NOT NULL,
	`publicVisible` boolean NOT NULL DEFAULT false,
	`updatedBy` bigint unsigned,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `siteSettings_id` PRIMARY KEY(`id`),
	CONSTRAINT `siteSettings_settingKey_unique` UNIQUE(`settingKey`)
);
--> statement-breakpoint
CREATE TABLE `teamProfiles` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`fullName` varchar(255) NOT NULL,
	`statutoryRoleEn` varchar(255),
	`statutoryRoleFr` varchar(255),
	`operationalRoleEn` varchar(255),
	`operationalRoleFr` varchar(255),
	`biographyEn` text,
	`biographyFr` text,
	`expertiseEn` text,
	`expertiseFr` text,
	`photoPath` varchar(512),
	`publicApproved` boolean NOT NULL DEFAULT false,
	`sortOrder` int NOT NULL DEFAULT 0,
	`status` enum('draft','in_review','approved','published','archived') NOT NULL DEFAULT 'draft',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `teamProfiles_id` PRIMARY KEY(`id`),
	CONSTRAINT `teamProfiles_fullName_unique` UNIQUE(`fullName`)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`unionId` varchar(255) NOT NULL,
	`name` varchar(255),
	`email` varchar(320),
	`avatar` text,
	`role` enum('user','admin') NOT NULL DEFAULT 'user',
	`staffRole` enum('staff','super_admin','communications_editor','programme_editor','data_reviewer','finance_reviewer','auditor') NOT NULL DEFAULT 'staff',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()),
	`lastSignInAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `users_id` PRIMARY KEY(`id`),
	CONSTRAINT `users_unionId_unique` UNIQUE(`unionId`)
);
--> statement-breakpoint
CREATE TABLE `volunteerApplications` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`name` varchar(180) NOT NULL,
	`email` varchar(320) NOT NULL,
	`location` varchar(180) NOT NULL,
	`skills` text NOT NULL,
	`preferredArea` varchar(160) NOT NULL,
	`language` enum('en','fr') NOT NULL,
	`motivation` text NOT NULL,
	`consentAt` timestamp NOT NULL,
	`reviewStatus` enum('new','in_review','accepted','declined','archived') NOT NULL DEFAULT 'new',
	`reviewedBy` bigint unsigned,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `volunteerApplications_id` PRIMARY KEY(`id`)
);
