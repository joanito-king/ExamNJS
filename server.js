const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const nodemailer = require('nodemailer');
const cors = require('cors');
const multer = require('multer');

const upload = multer({ dest: 'public/uploads/' });
const DB_PATH = path.join(__dirname, 'db.json');

function readDB(){
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
}

function writeDB(data){
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
}

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// Simple login
app.post('/api/login', (req, res) => {
  const {email, password} = req.body;
  const db = readDB();
  const user = db.users.find(u => (u.email === email || u.id === email) && u.password === password);
  if(!user) return res.status(401).json({error: 'Invalid credentials'});
  res.json({user});
});

// CRUD patients (secretary)
app.get('/api/patients', (req, res) => {
  const db = readDB();
  res.json(db.patients);
});

app.post('/api/patients', (req, res) => {
  const db = readDB();
  const p = req.body;
  db.patients.push(p);
  db.users.push({id:p.id,role:'patient',name:p.name,prenom:p.prenom,email:p.email,password:p.password||'Danty'});
  writeDB(db);
  res.json(p);
});

app.put('/api/patients/:id', (req, res) => {
  const id = req.params.id;
  const db = readDB();
  const i = db.patients.findIndex(x=>x.id===id);
  if(i===-1) return res.status(404).json({error:'not found'});
  
  // Check if patient ID is being changed
  const oldId = db.patients[i].id;
  const newId = req.body.id;
  
  if(oldId !== newId) {
    // Update all appointments that reference this patient
    db.appointments.forEach(a => {
      if(a.patientId === oldId) {
        a.patientId = newId;
      }
    });
    
    // Update users table
    const ui = db.users.findIndex(u => u.id === oldId && u.role === 'patient');
    if(ui !== -1) {
      db.users[ui].id = newId;
    }
  }
  
  db.patients[i] = req.body;
  writeDB(db);
  res.json(db.patients[i]);
});

app.delete('/api/patients/:id', (req, res) => {
  const id = req.params.id;
  const db = readDB();
  const i = db.patients.findIndex(x=>x.id===id);
  if(i===-1) return res.status(404).json({error:'not found'});
  db.patients[i].deleted = true;
  writeDB(db);
  res.json({ok:true});
});

app.put('/api/patients/:id/restore', (req, res) => {
  const id = req.params.id;
  const db = readDB();
  const i = db.patients.findIndex(x=>x.id===id);
  if(i===-1) return res.status(404).json({error:'not found'});
  db.patients[i].deleted = false;
  writeDB(db);
  res.json(db.patients[i]);
});

// Appointments
app.get('/api/appointments', (req, res) => {
  const db = readDB();
  res.json(db.appointments);
});

app.post('/api/appointments', (req, res) => {
  const db = readDB();
  const a = req.body;
  a.status = a.status || 'requested';
  a.notes = a.notes || '';
  a.motif = a.motif || '';
  a.rejectionReason = a.rejectionReason || '';
  a.proposedDatetime = a.proposedDatetime || '';
  a.deleted = a.deleted || false;
  if(!a.id) a.id = 'a'+Math.random().toString(36).substring(2,7);
  db.appointments.push(a);
  writeDB(db);
  res.json(a);
});

app.put('/api/appointments/:id', (req, res) => {
  const id = req.params.id;
  const db = readDB();
  const i = db.appointments.findIndex(x=>x.id===id);
  if(i===-1) return res.status(404).json({error:'not found'});
  db.appointments[i] = Object.assign(db.appointments[i], req.body);
  writeDB(db);
  res.json(db.appointments[i]);
});

app.delete('/api/appointments/:id', (req, res) => {
  const id = req.params.id;
  const db = readDB();
  const i = db.appointments.findIndex(x=>x.id===id);
  if(i===-1) return res.status(404).json({error:'not found'});
  db.appointments[i].deleted = true;
  writeDB(db);
  res.json({ok:true});
});

app.put('/api/appointments/:id/restore', (req, res) => {
  const id = req.params.id;
  const db = readDB();
  const i = db.appointments.findIndex(x=>x.id===id);
  if(i===-1) return res.status(404).json({error:'not found'});
  db.appointments[i].deleted = false;
  writeDB(db);
  res.json(db.appointments[i]);
});

// Doctors CRUD & credential update triggers email
app.get('/api/doctors', (req, res)=>{
  const db = readDB();
  res.json(db.doctors);
});

app.post('/api/doctors', (req, res)=>{
  const db = readDB();
  const d = req.body;
  db.doctors.push(d);
  // also add to users for login
  db.users.push({id:d.id,role:'doctor',name:d.name,prenom:d.prenom,email:d.email,password:d.password});
  writeDB(db);
  res.json(d);
});

app.put('/api/doctors/:id', async (req, res)=>{
  const id = req.params.id;
  const db = readDB();
  const i = db.doctors.findIndex(d=>d.id===id);
  if(i===-1) return res.status(404).json({error:'not found'});
  const old = db.doctors[i];
  
  // Check if doctor ID is being changed
  const oldId = db.doctors[i].id;
  const newId = req.body.id;
  
  if(oldId !== newId) {
    // Update all appointments that reference this doctor
    db.appointments.forEach(a => {
      if(a.doctorId === oldId) {
        a.doctorId = newId;
      }
    });
    
    // Update users table
    const ui = db.users.findIndex(u => u.id === oldId && u.role === 'doctor');
    if(ui !== -1) {
      db.users[ui].id = newId;
    }
  }
  
  // Merge new data with existing to preserve all fields
  db.doctors[i] = Object.assign({}, db.doctors[i], req.body);
  // also update users entry if present
  const ui = db.users.findIndex(u=>u.id===newId || u.email===old.email);
  if(ui!==-1){
    if(req.body.email) db.users[ui].email = req.body.email;
    if(req.body.password) db.users[ui].password = req.body.password;
  }
  writeDB(db);

  // Send email with new credentials via nodemailer test account if credentials changed
  if(req.body.email || req.body.password){
    try{
      let testAccount = await nodemailer.createTestAccount();
      let transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass
        }
      });
      const info = await transporter.sendMail({
        from: 'Clinic <no-reply@clinic.local>',
        to: req.body.email || old.email,
        subject: 'Nouvelles identifiants',
        text: `Vos nouveaux identifiants:\nID: ${req.body.id || id}\nEmail: ${req.body.email || old.email}\nPassword: ${req.body.password || old.password}`
      });
      console.log('Preview URL: ' + nodemailer.getTestMessageUrl(info));
    }catch(e){
      console.error('mail error', e);
    }
  }

  res.json(db.doctors[i]);
});

app.delete('/api/doctors/:id', (req, res)=>{
  const id = req.params.id;
  const db = readDB();
  const i = db.doctors.findIndex(d=>d.id===id);
  if(i===-1) return res.status(404).json({error:'not found'});
  db.doctors[i].deleted = true;
  writeDB(db);
  res.json({ok:true});
});

app.put('/api/doctors/:id/restore', (req, res) => {
  const id = req.params.id;
  const db = readDB();
  const i = db.doctors.findIndex(d=>d.id===id);
  if(i===-1) return res.status(404).json({error:'not found'});
  db.doctors[i].deleted = false;
  writeDB(db);
  res.json(db.doctors[i]);
});

// Search across users by name/prenom/email/id
app.get('/api/search', (req,res)=>{
  const q = (req.query.q || '').toLowerCase();
  const db = readDB();
  if(!q) return res.json({results:[]});
  const results = [];
  ['users','patients','doctors'].forEach(k=>{
    (db[k]||[]).forEach(item=>{
      if((item.name && item.name.toLowerCase().includes(q)) ||
         (item.prenom && item.prenom.toLowerCase().includes(q)) ||
         (item.email && item.email.toLowerCase().includes(q)) ||
         (item.id && item.id.toLowerCase().includes(q))) results.push({type:k,item});
    });
  });
  res.json({results});
});

// Upload photo
app.post('/api/upload-photo', upload.single('photo'), (req, res) => {
  if(!req.file) return res.status(400).json({error:'no file'});
  const photoPath = '/uploads/' + req.file.filename;
  res.json({photo: photoPath});
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=>console.log('Server started on ' + PORT));
