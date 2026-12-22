-- AlterTable
ALTER TABLE `articles` ADD COLUMN `content_en` LONGTEXT NULL,
    ADD COLUMN `excerpt_en` VARCHAR(500) NULL,
    ADD COLUMN `title_en` VARCHAR(250) NULL;

-- AlterTable
ALTER TABLE `games` ADD COLUMN `description_en` TEXT NULL,
    ADD COLUMN `title_en` VARCHAR(200) NULL;
