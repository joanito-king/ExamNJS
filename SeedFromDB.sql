-- Seed generated from db.json
SET FOREIGN_KEY_CHECKS=0;

-- users
DELETE FROM users;
INSERT INTO users (id,email,password,role,name,prenom) VALUES ('Messi','messi@clinic.com','Danty','doctor','','');
INSERT INTO users (id,email,password,role,name,prenom) VALUES (NULL,'ronaldo@clinic.com','Danty','doctor','','');
INSERT INTO users (id,email,password,role,name,prenom) VALUES ('Maina','maina@clinic.com','Danty','secretary','','');
INSERT INTO users (id,email,password,role,name,prenom) VALUES ('Pelé','pele@clinic.com','Danty','patient','','');
INSERT INTO users (id,email,password,role,name,prenom) VALUES ('Maradona','maradona@clinic.com','Danty','patient','','');
INSERT INTO users (id,email,password,role,name,prenom) VALUES ('Ronaldinho','ronaldinho@clinic.com','Danty','patient','','');
INSERT INTO users (id,email,password,role,name,prenom) VALUES ('Zidane','zidane@clinic.com','Danty','patient','','');
INSERT INTO users (id,email,password,role,name,prenom) VALUES ('Beckham','beckham@clinic.com','Danty','patient','','');
INSERT INTO users (id,email,password,role,name,prenom) VALUES ('Iniesta','iniesta@clinic.com','Danty','patient','','');
INSERT INTO users (id,email,password,role,name,prenom) VALUES ('Xavi','xavi@clinic.com','Danty','patient','','');
INSERT INTO users (id,email,password,role,name,prenom) VALUES ('Puyol','puyol@clinic.com','Danty','patient','','');
INSERT INTO users (id,email,password,role,name,prenom) VALUES ('Busquets','busquets@clinic.com','Danty','patient','','');
INSERT INTO users (id,email,password,role,name,prenom) VALUES ('Valdes','valdes@clinic.com','Danty','patient','','');
INSERT INTO users (id,email,password,role,name,prenom) VALUES ('Neymar','neymar@clinic.com','Danty','patient','','');
INSERT INTO users (id,email,password,role,name,prenom) VALUES ('Mbappé','mbappe@clinic.com','Danty','patient','','');
INSERT INTO users (id,email,password,role,name,prenom) VALUES ('Allison','allison@clinic.com','Danty','patient','','');
INSERT INTO users (id,email,password,role,name,prenom) VALUES ('VanDijk','vandijk@clinic.com','Danty','patient','','');
INSERT INTO users (id,email,password,role,name,prenom) VALUES ('Genaro','genaro@clinic.com','Danty','patient','','');
INSERT INTO users (id,email,password,role,name,prenom) VALUES ('Vinícius','vinicius@clinic.com','Danty','patient','','');
INSERT INTO users (id,email,password,role,name,prenom) VALUES ('Haaland','haaland@clinic.com','Danty','patient','','');
INSERT INTO users (id,email,password,role,name,prenom) VALUES ('Foden','foden@clinic.com','Danty','patient','','');
INSERT INTO users (id,email,password,role,name,prenom) VALUES ('Salah','salah@clinic.com','Danty','patient','','');
INSERT INTO users (id,email,password,role,name,prenom) VALUES ('Benzema','benzema@clinic.com','Danty','patient','','');
INSERT INTO users (id,email,password,role,name,prenom) VALUES ('p09','juanking@gmail.oui','Danty','patient','Juan','King');

-- doctors
DELETE FROM doctors;
INSERT INTO doctors (id,user_id,specialty,sexe,photo,deleted) VALUES ('Messi','Messi','Cardiologie','M','/uploads/e627c1093519fd9db2e42c9603046c6c',0);
INSERT INTO doctors (id,user_id,specialty,sexe,photo,deleted) VALUES ('Ronaldo','Ronaldo','Médecine Générale','M','/uploads/dd43ec5daed67e212ee85f500614ce46',0);

-- patients
DELETE FROM patients;
INSERT INTO patients (id,user_id,phone,address,deleted) VALUES ('Pelé','Pelé','0601020304','Paris',0);
INSERT INTO patients (id,user_id,phone,address,deleted) VALUES ('Maradona','Maradona','0601020305','Paris',0);
INSERT INTO patients (id,user_id,phone,address,deleted) VALUES ('Ronaldinho','Ronaldinho','0601020306','Paris',0);
INSERT INTO patients (id,user_id,phone,address,deleted) VALUES ('Zidane','Zidane','0601020307','Paris',0);
INSERT INTO patients (id,user_id,phone,address,deleted) VALUES ('Beckham','Beckham','0601020308','Paris',0);
INSERT INTO patients (id,user_id,phone,address,deleted) VALUES ('Iniesta','Iniesta','0601020309','Paris',0);
INSERT INTO patients (id,user_id,phone,address,deleted) VALUES ('Xavi','Xavi','0601020310','Paris',0);
INSERT INTO patients (id,user_id,phone,address,deleted) VALUES ('Puyol','Puyol','0601020311','Paris',0);
INSERT INTO patients (id,user_id,phone,address,deleted) VALUES ('Busquets','Busquets','0601020312','Paris',0);
INSERT INTO patients (id,user_id,phone,address,deleted) VALUES ('Valdes','Valdes','0601020313','Paris',0);
INSERT INTO patients (id,user_id,phone,address,deleted) VALUES ('Neymar','Neymar','0601020314','Paris',0);
INSERT INTO patients (id,user_id,phone,address,deleted) VALUES ('Mbappé','Mbappé','0601020315','Paris',0);
INSERT INTO patients (id,user_id,phone,address,deleted) VALUES ('Allison','Allison','0601020316','Paris',0);
INSERT INTO patients (id,user_id,phone,address,deleted) VALUES ('VanDijk','VanDijk','0601020317','Paris',0);
INSERT INTO patients (id,user_id,phone,address,deleted) VALUES ('Genaro','Genaro','0601020318','Paris',0);
INSERT INTO patients (id,user_id,phone,address,deleted) VALUES ('Vinícius','Vinícius','0601020319','Paris',0);
INSERT INTO patients (id,user_id,phone,address,deleted) VALUES ('Haaland','Haaland','0601020320','Paris',0);
INSERT INTO patients (id,user_id,phone,address,deleted) VALUES ('Foden','Foden','0601020321','Paris',0);
INSERT INTO patients (id,user_id,phone,address,deleted) VALUES ('Salah','Salah','0601020322','Paris',0);
INSERT INTO patients (id,user_id,phone,address,deleted) VALUES ('Benzema','Benzema','0601020323','Paris',0);
INSERT INTO patients (id,user_id,phone,address,deleted) VALUES ('p09','p09','','',0);

-- appointments
DELETE FROM appointments;
INSERT INTO appointments (id,patient_id,doctor_id,datetime,status,notes,motif,rejectionReason,proposedDatetime,deleted) VALUES ('a1','Pelé','Messi','2026-03-01 10:00:00','confirmed','Visite de routine','','',NULL,0);
INSERT INTO appointments (id,patient_id,doctor_id,datetime,status,notes,motif,rejectionReason,proposedDatetime,deleted) VALUES ('a2','Maradona','Messi','2026-03-05 14:00:00','confirmed','Suivi post-opératoire','','',NULL,0);
INSERT INTO appointments (id,patient_id,doctor_id,datetime,status,notes,motif,rejectionReason,proposedDatetime,deleted) VALUES ('a3','Ronaldinho','Messi','2026-03-10 15:30:00','confirmed','Consultation','','',NULL,0);
INSERT INTO appointments (id,patient_id,doctor_id,datetime,status,notes,motif,rejectionReason,proposedDatetime,deleted) VALUES ('a4','Zidane','','2026-03-02 09:00:00','confirmed','Visite de routine','','',NULL,0);
INSERT INTO appointments (id,patient_id,doctor_id,datetime,status,notes,motif,rejectionReason,proposedDatetime,deleted) VALUES ('a5','Beckham','','2026-03-07 11:00:00','confirmed','Consultation générale','','',NULL,0);
INSERT INTO appointments (id,patient_id,doctor_id,datetime,status,notes,motif,rejectionReason,proposedDatetime,deleted) VALUES ('a6','Iniesta','','2026-03-12 16:00:00','confirmed','Bilan de santé','','',NULL,0);
INSERT INTO appointments (id,patient_id,doctor_id,datetime,status,notes,motif,rejectionReason,proposedDatetime,deleted) VALUES ('a7','Xavi','Messi','2026-03-15 10:30:00','confirmed','Nouvelle demande','','',NULL,0);
INSERT INTO appointments (id,patient_id,doctor_id,datetime,status,notes,motif,rejectionReason,proposedDatetime,deleted) VALUES ('a8','Puyol','','2026-03-18 13:00:00','confirmed','Consultation','','',NULL,0);
INSERT INTO appointments (id,patient_id,doctor_id,datetime,status,notes,motif,rejectionReason,proposedDatetime,deleted) VALUES ('a10cj9','Pelé','Messi','2028-09-09 23:45:00','confirmed','jai pas d''argent c la st valentin fr','jai pas d''argent c la st valentin fr','',NULL,0);
INSERT INTO appointments (id,patient_id,doctor_id,datetime,status,notes,motif,rejectionReason,proposedDatetime,deleted) VALUES ('anwrw6','Pelé','Messi','3333-02-09 00:00:00','confirmed','','je doitvoir ma femme fr','','3333-02-09 00:00:00',0);
INSERT INTO appointments (id,patient_id,doctor_id,datetime,status,notes,motif,rejectionReason,proposedDatetime,deleted) VALUES ('a6j6cm','Pelé','Messi','2026-09-09 23:00:00','requested','','malde gorge trop profonde','',NULL,0);

SET FOREIGN_KEY_CHECKS=1;