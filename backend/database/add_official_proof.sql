-- Raise It: add official proof photo storage to complaints
-- Run this once on an existing database.
ALTER TABLE complaints
ADD COLUMN official_proof_photo VARCHAR(255) NULL AFTER status;
