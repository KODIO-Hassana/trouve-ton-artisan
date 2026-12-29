-- ============================================================
-- Script de création de la base de données : trouve_ton_artisan
-- Projet TP DWWM (CEF) - Trouve Ton Artisan en Auvergne-Rhône-Alpes
-- Moteur : InnoDB | Encodage : utf8mb4
-- ============================================================

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

/*!40101 SET NAMES utf8mb4 */;

-- ------------------------------------------------------------
-- 1. Table `categorie` (créée en premier car référencée par `specialite`)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `categorie` (
  `id_categorie` int(11) NOT NULL AUTO_INCREMENT,
  `nom_categorie` varchar(255) NOT NULL,
  PRIMARY KEY (`id_categorie`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ------------------------------------------------------------
-- 2. Table `specialite` (reliée à une catégorie)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `specialite` (
  `id_specialite` int(11) NOT NULL AUTO_INCREMENT,
  `nom_specialite` varchar(255) NOT NULL,
  `id_categorie` int(11) NOT NULL,
  PRIMARY KEY (`id_specialite`),
  KEY `id_categorie` (`id_categorie`),
  CONSTRAINT `specialite_ibfk_1`
    FOREIGN KEY (`id_categorie`) REFERENCES `categorie` (`id_categorie`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ------------------------------------------------------------
-- 3. Table `artisan` (reliée à une spécialité)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `artisan` (
  `id_artisan` int(11) NOT NULL AUTO_INCREMENT,
  `nom_artisan` varchar(255) NOT NULL,
  `note_artisan` float NOT NULL,
  `ville_artisan` varchar(255) NOT NULL,
  `description_artisan` text NOT NULL,
  `email_artisan` varchar(255) NOT NULL,
  `site_web_artisan` varchar(255) DEFAULT NULL,
  `is_top_artisan` tinyint(1) NOT NULL DEFAULT 0,
  `id_specialite` int(11) NOT NULL,
  `image` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id_artisan`),
  KEY `id_specialite` (`id_specialite`),
  CONSTRAINT `artisan_ibfk_1`
    FOREIGN KEY (`id_specialite`) REFERENCES `specialite` (`id_specialite`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ------------------------------------------------------------
-- 4. Table `utilisateur` (comptes pour l'authentification sécurisée)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `utilisateur` (
  `id_utilisateur` int(11) NOT NULL AUTO_INCREMENT,
  `nom_utilisateur` varchar(100) NOT NULL,
  `email_utilisateur` varchar(255) NOT NULL,
  -- Stocke le mot de passe haché avec bcrypt (jamais en clair)
  `mot_de_passe` varchar(255) NOT NULL,
  -- Contrôle des droits d'accès (admin ou utilisateur standard)
  `role` enum('admin','utilisateur') NOT NULL DEFAULT 'utilisateur',
  `date_creation` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_utilisateur`),
  UNIQUE KEY `uniq_email_utilisateur` (`email_utilisateur`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ------------------------------------------------------------
-- 5. Table `message` (messages envoyés depuis le formulaire de contact)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `message` (
  `id_message` int(11) NOT NULL AUTO_INCREMENT,
  `nom_expediteur` varchar(100) NOT NULL,
  `email_expediteur` varchar(255) NOT NULL,
  `objet` varchar(255) NOT NULL,
  `contenu` text NOT NULL,
  `date_envoi` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  -- 0 = message non lu, 1 = message lu dans le tableau de bord admin
  `est_lu` tinyint(1) NOT NULL DEFAULT 0,
  -- Optionnel : NULL si contact général, ou ID de l'artisan contacté
  `id_artisan` int(11) DEFAULT NULL,
  PRIMARY KEY (`id_message`),
  KEY `idx_message_artisan` (`id_artisan`),
  -- Si un artisan est supprimé, on garde l'historique du message avec id_artisan à NULL
  CONSTRAINT `message_ibfk_1`
    FOREIGN KEY (`id_artisan`) REFERENCES `artisan` (`id_artisan`)
    ON DELETE SET NULL
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

COMMIT;