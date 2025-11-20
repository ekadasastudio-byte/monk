const express = require('express');
const Database = require('better-sqlite3');
const bodyParser = require('body-parser');
const cors = require('cors');
const PDFDocument = require('pdfkit');
const { Parser } = require('json2csv');
const fs = require('fs');

const db = new Database('./tu_sekolah.db', { verbose: console.log });
const app = express();
app.use(cors());
app.use(bodyParser.json());

// --- Students ---
app.get('/api/students', (req,res)=>{
  const rows = db.prepare('SELECT * FROM students ORDER BY id DESC').all();
  res.json(rows);
});
app.get('/api/students/:id', (req,res)=>{
  const row = db.prepare('SELECT * FROM students WHERE id = ?').get(req.params.id);
  res.json(row);
});
app.post('/api/students', (req,res)=>{
  const s = req.body;
  const stmt = db.prepare('INSERT INTO students (nis,name,nik,birthdate,kelas,alamat,orangtua,kontak,foto) VALUES (?,?,?,?,?,?,?,?,?)');
  const info = stmt.run(s.nis,s.name,s.nik,s.birthdate,s.kelas,s.alamat,s.orangtua,s.kontak,s.foto || null);
  res.json({id: info.lastInsertRowid});
});
app.put('/api/students/:id', (req,res)=>{
  const s = req.body;
  db.prepare('UPDATE students SET nis=?,name=?,nik=?,birthdate=?,kelas=?,alamat=?,orangtua=?,kontak=?,foto=? WHERE id=?')
    .run(s.nis,s.name,s.nik,s.birthdate,s.kelas,s.alamat,s.orangtua,s.kontak,s.foto || null, req.params.id);
  res.json({ok:true});
});
app.delete('/api/students/:id',(req,res)=>{
  db.prepare('DELETE FROM students WHERE id=?').run(req.params.id);
  res.json({ok:true});
});

// --- Teachers ---
app.get('/api/teachers', (req,res)=>{
  res.json(db.prepare('SELECT * FROM teachers ORDER BY id DESC').all());
});
app.post('/api/teachers',(req,res)=>{
  const t = req.body;
  const info = db.prepare('INSERT INTO teachers (nip,name,jabatan,mapel,status,kontak) VALUES (?,?,?,?,?,?)')
    .run(t.nip,t.name,t.jabatan,t.mapel,t.status,t.kontak);
  res.json({id: info.lastInsertRowid});
});
app.put('/api/teachers/:id',(req,res)=>{
  const t = req.body;
  db.prepare('UPDATE teachers SET nip=?,name=?,jabatan=?,mapel=?,status=?,kontak=? WHERE id=?')
    .run(t.nip,t.name,t.jabatan,t.mapel,t.status,t.kontak, req.params.id);
  res.json({ok:true});
});
app.delete('/api/teachers/:id',(req,res)=>{
  db.prepare('DELETE FROM teachers WHERE id=?').run(req.params.id);
  res.json({ok:true});
});

// --- Attendance ---
app.get('/api/attendance', (req,res)=>{
  const rows = db.prepare('SELECT attendance.*, students.name as student_name FROM attendance LEFT JOIN students ON attendance.student_id = students.id ORDER BY date DESC').all();
  res.json(rows);
});
app.post('/api/attendance',(req,res)=>{
  const a = req.body;
  const info = db.prepare('INSERT INTO attendance (student_id,date,status,notes) VALUES (?,?,?,?)')
    .run(a.student_id,a.date,a.status,a.notes || null);
  res.json({id: info.lastInsertRowid});
});

// --- Letters ---
app.get('/api/letters',(req,res)=>{
  res.json(db.prepare('SELECT * FROM letters ORDER BY tanggal DESC').all());
});
app.post('/api/letters',(req,res)=>{
  const l = req.body;
  const info = db.prepare('INSERT INTO letters (type,nomor,tanggal,perihal,pengirim_penerima,file) VALUES (?,?,?,?,?,?)')
    .run(l.type,l.nomor,l.tanggal,l.perihal,l.pengirim_penerima,l.file || null);
  res.json({id: info.lastInsertRowid});
});

// --- Inventory ---
app.get('/api/inventory',(req,res)=>{
  res.json(db.prepare('SELECT * FROM inventory ORDER BY id DESC').all());
});
app.post('/api/inventory',(req,res)=>{
  const i = req.body;
  const info = db.prepare('INSERT INTO inventory (kode,nama,jumlah,kondisi,lokasi,keterangan) VALUES (?,?,?,?,?,?)')
    .run(i.kode,i.nama,i.jumlah || 0,i.kondisi,i.lokasi,i.keterangan || null);
  res.json({id: info.lastInsertRowid});
});

// --- Export CSV ---
app.get('/api/export/:table',(req,res)=>{
  const table = req.params.table;
  const allowed = ['students','teachers','attendance','letters','inventory'];
  if(!allowed.includes(table)) return res.status(400).send('Table not allowed');
  const rows = db.prepare('SELECT * FROM ' + table).all();
  const parser = new Parser();
  const csv = parser.parse(rows);
  res.header('Content-Type','text/csv');
  res.attachment(table + '.csv');
  res.send(csv);
});

// --- Export PDF (simple listing of a table) ---
app.get('/api/export_pdf/:table',(req,res)=>{
  const table = req.params.table;
  const allowed = ['students','teachers','attendance','letters','inventory'];
  if(!allowed.includes(table)) return res.status(400).send('Table not allowed');
  const rows = db.prepare('SELECT * FROM ' + table).all();

  const doc = new PDFDocument({margin:30, size:'A4'});
  res.setHeader('Content-disposition','attachment; filename=' + table + '.pdf');
  res.setHeader('Content-type','application/pdf');
  doc.pipe(res);
  doc.fontSize(16).text('Export - ' + table.toUpperCase(), {align:'center'});
  doc.moveDown();

  rows.forEach((r, idx)=>{
    doc.fontSize(10).text((idx+1) + '. ' + JSON.stringify(r));
    doc.moveDown(0.2);
  });
  doc.end();
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, ()=> console.log('Server running on http://localhost:' + PORT));
