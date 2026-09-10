/*M!999999\- enable the sandbox mode */ 
-- MariaDB dump 10.19  Distrib 10.6.23-MariaDB, for debian-linux-gnu (x86_64)
--
-- Host: localhost    Database: raiseit_db
-- ------------------------------------------------------
-- Server version	10.6.23-MariaDB-0ubuntu0.22.04.1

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
-- Table structure for table `citizens`
--

DROP TABLE IF EXISTS `citizens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `citizens` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `citizen_token` varchar(100) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `citizen_token` (`citizen_token`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `citizens`
--

LOCK TABLES `citizens` WRITE;
/*!40000 ALTER TABLE `citizens` DISABLE KEYS */;
INSERT INTO `citizens` VALUES (1,'CIT-1786873060009-8859','2026-08-16 09:37:40'),(2,'CIT-1786873221616-4051','2026-08-16 09:40:21'),(3,'CIT-1786873593387-2899','2026-08-16 09:46:33'),(4,'CIT-1786873615032-9214','2026-08-16 09:46:55'),(5,'CIT-1786873906652-95644','2026-08-16 09:51:46'),(6,'CIT-1786874115905-50023','2026-08-16 09:55:15'),(7,'CIT-1786874390355-13799','2026-08-16 09:59:50'),(8,'CIT-1788106084367-80053','2026-08-30 16:08:04');
/*!40000 ALTER TABLE `citizens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `complaint_updates`
--

DROP TABLE IF EXISTS `complaint_updates`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `complaint_updates` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `complaint_id` int(11) NOT NULL,
  `officer_id` int(11) NOT NULL,
  `status` enum('Pending','In Progress','Resolved','Rejected') NOT NULL,
  `remark` text DEFAULT NULL,
  `resolution_photo` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `complaint_id` (`complaint_id`),
  KEY `officer_id` (`officer_id`),
  CONSTRAINT `complaint_updates_ibfk_1` FOREIGN KEY (`complaint_id`) REFERENCES `complaints` (`id`) ON DELETE CASCADE,
  CONSTRAINT `complaint_updates_ibfk_2` FOREIGN KEY (`officer_id`) REFERENCES `government_officers` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `complaint_updates`
--

LOCK TABLES `complaint_updates` WRITE;
/*!40000 ALTER TABLE `complaint_updates` DISABLE KEYS */;
/*!40000 ALTER TABLE `complaint_updates` ENABLE KEYS */;
UNLOCK TABLES;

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
) ENGINE=InnoDB AUTO_INCREMENT=29 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `complaints`
--

LOCK TABLES `complaints` WRITE;
/*!40000 ALTER TABLE `complaints` DISABLE KEYS */;
INSERT INTO `complaints` VALUES (28,'RI-2026-1788164415561',7,'1788164415552-923638159-drainage.jpeg','AI_PENDING',NULL,15.53633750,79.96904620,NULL,NULL,'Pending','2026-08-31 08:20:15','2026-08-31 08:20:15');
/*!40000 ALTER TABLE `complaints` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `government_officers`
--

DROP TABLE IF EXISTS `government_officers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `government_officers` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password` varchar(255) NOT NULL,
  `department` varchar(100) DEFAULT NULL,
  `designation` varchar(100) DEFAULT NULL,
  `village` varchar(100) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `is_verified` tinyint(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `government_officers`
--

LOCK TABLES `government_officers` WRITE;
/*!40000 ALTER TABLE `government_officers` DISABLE KEYS */;
/*!40000 ALTER TABLE `government_officers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notifications`
--

DROP TABLE IF EXISTS `notifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `notifications` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `citizen_id` int(11) DEFAULT NULL,
  `officer_id` int(11) DEFAULT NULL,
  `complaint_id` int(11) DEFAULT NULL,
  `message` text NOT NULL,
  `is_read` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `citizen_id` (`citizen_id`),
  KEY `officer_id` (`officer_id`),
  KEY `complaint_id` (`complaint_id`),
  CONSTRAINT `notifications_ibfk_1` FOREIGN KEY (`citizen_id`) REFERENCES `citizens` (`id`) ON DELETE CASCADE,
  CONSTRAINT `notifications_ibfk_2` FOREIGN KEY (`officer_id`) REFERENCES `government_officers` (`id`) ON DELETE CASCADE,
  CONSTRAINT `notifications_ibfk_3` FOREIGN KEY (`complaint_id`) REFERENCES `complaints` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notifications`
--

LOCK TABLES `notifications` WRITE;
/*!40000 ALTER TABLE `notifications` DISABLE KEYS */;
/*!40000 ALTER TABLE `notifications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `officials`
--

DROP TABLE IF EXISTS `officials`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `officials` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `fullname` varchar(150) NOT NULL,
  `email` varchar(150) NOT NULL,
  `mobile` varchar(15) NOT NULL,
  `department` varchar(150) NOT NULL,
  `designation` varchar(150) NOT NULL,
  `district` varchar(100) NOT NULL,
  `mandal` varchar(100) NOT NULL,
  `village` varchar(150) NOT NULL,
  `password` varchar(255) NOT NULL,
  `email_verified` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `profile_photo` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `officials`
--

LOCK TABLES `officials` WRITE;
/*!40000 ALTER TABLE `officials` DISABLE KEYS */;
INSERT INTO `officials` VALUES (1,'Test Official','testofficial@gmail.com','9876543210','Village Revenue Officer','Village Revenue Officer','Guntur','Test Mandal','Test Village','$2b$10$NmGdmLd4gI.c6Z1LPzCIauipdZUOiHhomqInRtKkKhbMkQzJZRfVm',0,'2026-08-19 10:28:28',NULL),(2,'shaik rejvana','rejvanashaik089@gmail.com','6300361639','Panchayat','Village Development Officer','Prakasam','santhanuthalapadu','santhanuthalapadu','$2b$10$KA3ozXu5qX8c7w2ED0si0uGDlvlrVVHUT6bwhahNnmm9uCTfjHRkS',0,'2026-08-19 10:32:03',NULL),(3,'shaik rejvana','rejvanashaik088@gmail.com','6300361639','Panchayat','Village Development Officer','Prakasam','santhanuthalapadu','santhanuthalapadu','$2b$10$m0boXf3NqKw2fSBndr8LkOXQErRwPC9aZrdIB51ZzfG.85gBysJC.',0,'2026-08-19 10:34:54',NULL),(4,'Atla siva parvathi','xcvbnm@gmail.com','6300361639','Water Supply','Village Revenue Officer','Bapatla','baptla','santhanuthalapadu','$2b$10$hPbtZCa8odkkebaeji9xueEb9kilHQWg1EtjfJh/9MyG3o97rWRTe',0,'2026-08-19 10:42:59',NULL),(5,'sowmya','dfghjkl@gmail.con','8500844187','Electricity','Public Health Officer','Prakasam','prakasam','santhanuthalapadu','$2b$10$KCTXN3KR9lgPqysE5NPhAe0R5u4Fn4wuaT18fZo2/XF6ZOaRjnrjG',0,'2026-08-19 14:32:28',NULL),(6,'karumanchi kavya','o220727@rguktong.ac.in','9876543212','Water Supply','Water Supply Officer','Bapatla','inkollu','pusapadu','$2b$10$8bFVR3lADgfc7PR3cPtM/uDdahqdy/o81iGMfwDjYFVw1ySRH2Qa.',0,'2026-08-19 15:12:16',NULL),(7,'Test Official','test@gmail.com','9876543210','Revenue','VRO','Prakasam','Ongole','Test Village','$2b$10$V3Idzpb8jG7bACuX3rJBg.fNQBEmaaXuWp8FlttvEnLqUdu3YXVVO',1,'2026-08-27 09:55:49',NULL),(8,'Atla siva parvathi','rftgyhjk@gmail.com','8500844187','Sanitation','Electrical Maintenance Officer','Bapatla','baptla','santhanuthalapadu','$2b$10$KzBd9nkYo3culRMC53J.rOX499MxYnWbxOXN0j/YPj1rIi1VwemNe',0,'2026-08-27 10:01:23',NULL),(9,'shaik rejvana','xcvbnmy@gmail.com','6300361639','Panchayat','Assistant Engineer','Prakasam','baptla','w2qe3r45ty6u7i8','$2b$10$bFXOPLfWh1MFzQr1jB4hfuo/11UMLDwAaDTIwfNDf7t75LjS2Oofe',0,'2026-08-30 17:25:33',NULL),(10,'karumanchi kavya','xcvbnmk@gmail.com','6300361639','Sanitation','Public Health Officer','Guntur','santhanuthalapadu','pusapadu','$2b$10$MgsiatEJNp79Vbg9TptgYe.ZvYKtum55zkpAmfG4ssnUUPBwqPEy6',0,'2026-08-30 17:28:37',NULL),(11,'shaik rejvana','o2207279@rguktong.ac.in','7997887267','Electricity','Ward Secretary','Prakasam','santhanuthalapadu','santhanuthalapadu','$2b$10$CR0Vj/sFkoftdMACIf5VYOV9BS7VsBk8wSPksVjcUpZjQLY.bw73C',0,'2026-08-31 08:28:00',NULL);
/*!40000 ALTER TABLE `officials` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-09-05 18:55:49
