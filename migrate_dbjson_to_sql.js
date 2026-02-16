const fs = require('fs');
const path = require('path');

function esc(s){
  if(s === null || s === undefined) return 'NULL';
  return "'" + String(s).replace(/'/g, "''") + "'";
}

const dbPath = path.join(__dirname, 'db.json');
const outPath = path.join(__dirname, 'SeedFromDB.sql');
const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
let out = [];

out.push('-- Seed generated from db.json');
out.push("SET FOREIGN_KEY_CHECKS=0;\n");

// Users
if(Array.isArray(db.users) && db.users.length){
  out.push('-- users');
  out.push('DELETE FROM users;');
  db.users.forEach(u=>{
    const id = esc(u.id);
    const email = esc(u.email||'');
    const password = esc(u.password||'');
    const role = esc(u.role||'');
    const name = esc(u.name||'');
    const prenom = esc(u.prenom||'');
    out.push(`INSERT INTO users (id,email,password,role,name,prenom) VALUES (${id},${email},${password},${role},${name},${prenom});`);
  });
  out.push('');
}

// Doctors
if(Array.isArray(db.doctors) && db.doctors.length){
  out.push('-- doctors');
  out.push('DELETE FROM doctors;');
  db.doctors.forEach(d=>{
    const id = esc(d.id);
    const user_id = esc(d.id);
    const specialty = esc(d.specialty||'');
    const sexe = esc(d.sexe||'');
    const photo = esc(d.photo||'');
    const deleted = (d.deleted ? 1 : 0);
    out.push(`INSERT INTO doctors (id,user_id,specialty,sexe,photo,deleted) VALUES (${id},${user_id},${specialty},${sexe},${photo},${deleted});`);
  });
  out.push('');
}

// Patients
if(Array.isArray(db.patients) && db.patients.length){
  out.push('-- patients');
  out.push('DELETE FROM patients;');
  db.patients.forEach(p=>{
    const id = esc(p.id);
    const user_id = esc(p.id);
    const phone = esc(p.phone||'');
    const address = esc(p.address||'');
    const deleted = (p.deleted ? 1 : 0);
    out.push(`INSERT INTO patients (id,user_id,phone,address,deleted) VALUES (${id},${user_id},${phone},${address},${deleted});`);
  });
  out.push('');
}

// Appointments
if(Array.isArray(db.appointments) && db.appointments.length){
  out.push('-- appointments');
  out.push('DELETE FROM appointments;');
  db.appointments.forEach(a=>{
    const id = esc(a.id||('a_'+Math.random().toString(36).slice(2,8)));
    const patient_id = esc(a.patientId||a.patient_id||'');
    const doctor_id = esc(a.doctorId||a.doctor_id||'');
    // convert ISO -> SQL DATETIME if present
    const dtRaw = a.datetime || a.datetime || '';
    let datetime = 'NULL';
    if(dtRaw){
      // try to extract YYYY-MM-DD HH:MM:SS
      const d = new Date(dtRaw);
      if(!isNaN(d.getTime())){
        const pad = n => String(n).padStart(2,'0');
        const sqlDt = d.getFullYear() + '-' + pad(d.getMonth()+1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
        datetime = esc(sqlDt);
      }else{
        datetime = esc(dtRaw);
      }
    }
    const status = esc(a.status||'');
    const notes = esc(a.notes||'');
    const motif = esc(a.motif||'');
    const rejectionReason = esc(a.rejectionReason||'');
    let proposedDatetime = 'NULL';
    if(a.proposedDatetime){
      const pd = new Date(a.proposedDatetime);
      if(!isNaN(pd.getTime())){
        const pad = n => String(n).padStart(2,'0');
        const sq = pd.getFullYear() + '-' + pad(pd.getMonth()+1) + '-' + pad(pd.getDate()) + ' ' + pad(pd.getHours()) + ':' + pad(pd.getMinutes()) + ':' + pad(pd.getSeconds());
        proposedDatetime = esc(sq);
      }else proposedDatetime = esc(a.proposedDatetime);
    }
    const deleted = (a.deleted ? 1 : 0);
    out.push(`INSERT INTO appointments (id,patient_id,doctor_id,datetime,status,notes,motif,rejectionReason,proposedDatetime,deleted) VALUES (${id},${patient_id},${doctor_id},${datetime},${status},${notes},${motif},${rejectionReason},${proposedDatetime},${deleted});`);
  });
  out.push('');
}

out.push('SET FOREIGN_KEY_CHECKS=1;');

fs.writeFileSync(outPath, out.join('\n'));
console.log('SeedFromDB.sql generated at', outPath);
