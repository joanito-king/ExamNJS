-- Schéma SQL pour l'application WeHealth
-- Cardinalités : users 1—1 doctors/patients ; doctors 1—N appointments ; patients 1—N appointments

CREATE TABLE users (
  id VARCHAR(100) PRIMARY KEY,
  email VARCHAR(255) UNIQUE,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL,
  name VARCHAR(100),
  prenom VARCHAR(100)
);

CREATE TABLE doctors (
  id VARCHAR(100) PRIMARY KEY,
  user_id VARCHAR(100) UNIQUE,
  specialty VARCHAR(100),
  sexe CHAR(1),
  photo VARCHAR(255),
  deleted BOOLEAN DEFAULT FALSE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE patients (
  id VARCHAR(100) PRIMARY KEY,
  user_id VARCHAR(100) UNIQUE,
  phone VARCHAR(30),
  address VARCHAR(255),
  deleted BOOLEAN DEFAULT FALSE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE appointments (
  id VARCHAR(50) PRIMARY KEY,
  patient_id VARCHAR(100) NOT NULL,
  doctor_id VARCHAR(100) NOT NULL,
  datetime DATETIME,
  status VARCHAR(50),
  notes TEXT,
  motif TEXT,
  rejectionReason TEXT,
  proposedDatetime DATETIME,
  deleted BOOLEAN DEFAULT FALSE,
  FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
  FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE
);

-- Quelques exemples d'insertion basés sur le contenu actuel
INSERT INTO users (id, email, password, role, name, prenom) VALUES
('Maina','maina@clinic.com','Danty','secretary','Maina',''),
('Messi','messi@clinic.com','Danty','doctor','Messi','Lionel'),
('Ronaldo','ronaldo@clinic.com','Danty','doctor','Ronaldo','Cristiano'),
('Pelé','pele@clinic.com','Danty','patient','Pelé','Santos'),
('Maradona','maradona@clinic.com','Danty','patient','Maradona','Diego'),
('Neymar','neymar@clinic.com','Danty','patient','Neymar','Santos');

INSERT INTO doctors (id, user_id, specialty, sexe, photo, deleted) VALUES
('Messi','Messi','Cardiologie','M','/uploads/e627c1093519fd9db2e42c9603046c6c', FALSE),
('Ronaldo','Ronaldo','Médecine Générale','M','', FALSE);

INSERT INTO patients (id, user_id, phone, address, deleted) VALUES
('Pelé','Pelé','0601020304','Paris', FALSE),
('Maradona','Maradona','0601020305','Paris', FALSE),
('Neymar','Neymar','0601020314','Paris', FALSE);

INSERT INTO appointments (id, patient_id, doctor_id, datetime, status, notes, motif, deleted) VALUES
('a1','Pelé','Messi','2026-03-01 10:00:00','confirmed','Visite de routine','', FALSE),
('a2','Maradona','Messi','2026-03-05 14:00:00','confirmed','Suivi post-opératoire','', FALSE);

-- Remarque : pour la mise en production, hacher les mots de passe et utiliser des types/contraintes adaptés au SGBD choisi (MySQL/Postgres).