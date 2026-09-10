/*M!999999\- enable the sandbox mode */ 
-- MariaDB dump 10.19  Distrib 10.11.14-MariaDB, for debian-linux-gnu (x86_64)
--
-- Host: localhost    Database: raiseit_db
-- ------------------------------------------------------
-- Server version	10.11.14-MariaDB-0ubuntu0.24.04.1

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `complaints`
--

DROP TABLE IF EXISTS `complaints`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `complaints` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `complaint_id` varchar(30) NOT NULL,
  `citizen_id` int(11) NOT NULL,
  `photo` varchar(255) DEFAULT NULL,
  `category` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `latitude` decimal(10,8) DEFAULT NULL,
  `longitude` decimal(11,8) DEFAULT NULL,
  `manual_location` varchar(255) DEFAULT NULL,
  `assigned_officer_id` int(11) DEFAULT NULL,
  `status` enum('Pending','In Progress','Resolved','Rejected') DEFAULT 'Pending',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `complaint_id` (`complaint_id`),
  KEY `citizen_id` (`citizen_id`),
  KEY `assigned_officer_id` (`assigned_officer_id`),
  CONSTRAINT `complaints_ibfk_1` FOREIGN KEY (`citizen_id`) REFERENCES `citizens` (`id`),
  CONSTRAINT `complaints_ibfk_2` FOREIGN KEY (`assigned_officer_id`) REFERENCES `government_officers` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=36 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `complaints`
--

LOCK TABLES `complaints` WRITE;
/*!40000 ALTER TABLE `complaints` DISABLE KEYS */;
INSERT INTO `complaints` VALUES
(28,'RI-2026-1788164415561',7,'1788164415552-923638159-drainage.jpeg','AI_PENDING',NULL,15.53633750,79.96904620,NULL,NULL,'Pending','2026-08-31 08:20:15','2026-08-31 08:20:15'),
(29,'RI-2026-1788626411524',9,'1788626411491-708042937-streetlight.jpg','AI_PENDING',NULL,NULL,NULL,'santhanuthalapadu, prakasam, andhrapradesh',NULL,'Pending','2026-09-05 16:40:11','2026-09-05 16:40:11'),
(30,'RI-2026-1788626626707',9,'1788626626701-83770683-drainage2.jpeg','AI_PENDING',NULL,NULL,NULL,'macherla, palnadu, andhrapradesh',NULL,'Pending','2026-09-05 16:43:46','2026-09-05 16:43:46'),
(31,'RI-2026-1788626886117',9,'1788626886112-921098864-streetlight.jpg','AI_PENDING','street light damage',NULL,NULL,'macherla, palnadu, andhrapradesh',NULL,'Pending','2026-09-05 16:48:06','2026-09-05 16:48:06'),
(32,'RI-2026-1788626950573',9,'1788626950565-176012138-streetlight.jpg','AI_PENDING','street light',NULL,NULL,'macherla, palnadu, andhrapradesh',NULL,'Pending','2026-09-05 16:49:10','2026-09-05 16:49:10');
/*!40000 ALTER TABLE `complaints` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-09-08 18:44:05
