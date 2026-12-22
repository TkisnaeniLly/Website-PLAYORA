-- CreateTable
CREATE TABLE `game_sources` (
    `id` CHAR(36) NOT NULL,
    `game_id` CHAR(36) NOT NULL,
    `provider` VARCHAR(50) NOT NULL,
    `external_id` VARCHAR(100) NOT NULL,
    `rawg_slug` VARCHAR(220) NULL,
    `imported_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `game_sources_game_id_idx`(`game_id`),
    UNIQUE INDEX `game_sources_provider_external_id_key`(`provider`, `external_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `stores` (
    `id` CHAR(36) NOT NULL,
    `external_id` VARCHAR(20) NOT NULL,
    `name` VARCHAR(100) NOT NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `stores_external_id_key`(`external_id`),
    INDEX `stores_name_idx`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `game_offers` (
    `id` CHAR(36) NOT NULL,
    `game_id` CHAR(36) NOT NULL,
    `store_id` CHAR(36) NOT NULL,
    `deal_id` VARCHAR(120) NOT NULL,
    `price` DECIMAL(10, 2) NOT NULL,
    `normal_price` DECIMAL(10, 2) NOT NULL,
    `savings_percent` INTEGER NOT NULL DEFAULT 0,
    `is_on_sale` BOOLEAN NOT NULL DEFAULT false,
    `currency` CHAR(3) NOT NULL DEFAULT 'USD',
    `deal_url` VARCHAR(500) NULL,
    `last_changed_at` DATETIME(3) NULL,
    `fetched_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `game_offers_deal_id_key`(`deal_id`),
    INDEX `game_offers_store_id_idx`(`store_id`),
    INDEX `game_offers_is_on_sale_savings_percent_idx`(`is_on_sale`, `savings_percent`),
    INDEX `game_offers_fetched_at_idx`(`fetched_at`),
    UNIQUE INDEX `game_offers_game_id_store_id_key`(`game_id`, `store_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `game_import_runs` (
    `id` CHAR(36) NOT NULL,
    `provider` VARCHAR(50) NOT NULL,
    `status` ENUM('RUNNING', 'SUCCESS', 'PARTIAL', 'FAILED') NOT NULL DEFAULT 'RUNNING',
    `items_requested` INTEGER NOT NULL DEFAULT 0,
    `items_created` INTEGER NOT NULL DEFAULT 0,
    `items_updated` INTEGER NOT NULL DEFAULT 0,
    `items_skipped` INTEGER NOT NULL DEFAULT 0,
    `items_failed` INTEGER NOT NULL DEFAULT 0,
    `error_message` TEXT NULL,
    `started_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `finished_at` DATETIME(3) NULL,

    INDEX `game_import_runs_provider_started_at_idx`(`provider`, `started_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `game_sources` ADD CONSTRAINT `game_sources_game_id_fkey` FOREIGN KEY (`game_id`) REFERENCES `games`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `game_offers` ADD CONSTRAINT `game_offers_game_id_fkey` FOREIGN KEY (`game_id`) REFERENCES `games`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `game_offers` ADD CONSTRAINT `game_offers_store_id_fkey` FOREIGN KEY (`store_id`) REFERENCES `stores`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
