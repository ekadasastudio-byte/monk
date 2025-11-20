const Database = require('better-sqlite3');
const db = new Database('./tu_sekolah.db');

// Drop tables if exist
db.exec(`
PRAGMA foreign_keys = ON;
DROP TABLE IF EXISTS attendance;
DROP TABLE IF EXISTS inventory;
DROP TABLE IF EXISTS letters;
DROP TABLE IF EXISTS teachers;
DROP TABLE IF EXISTS students;
`);

// Create tables
db.exec(`
CREATE TABLE students (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nis TEXT UNIQUE,
  name TEXT,
  nik TEXT,
  birthdate TEXT,
  kelas TEXT,
  alamat TEXT,
  orangtua TEXT,
  kontak TEXT,
  foto TEXT
);

CREATE TABLE teachers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nip TEXT UNIQUE,
  name TEXT,
  jabatan TEXT,
  mapel TEXT,
  status TEXT,
  kontak TEXT
);

CREATE TABLE attendance (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER,
  date TEXT,
  status TEXT,
  notes TEXT,
  FOREIGN KEY(student_id) REFERENCES students(id) ON DELETE CASCADE
);

CREATE TABLE letters (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  type TEXT, -- masuk/keluar
  nomor TEXT,
  tanggal TEXT,
  perihal TEXT,
  pengirim_penerima TEXT,
  file TEXT
);

CREATE TABLE inventory (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kode TEXT,
  nama TEXT,
  jumlah INTEGER,
  kondisi TEXT,
  lokasi TEXT,
  keterangan TEXT
);
`);

// Seed sample data
const insert = db.prepare;
insert('INSERT INTO students (nis,name,nik,birthdate,kelas,alamat,orangtua,kontak) VALUES (?,?,?,?,?,?,?,?)')
.run('2023001','Agus Santoso','317xxxx','2009-05-10','7A','Jl. Merdeka','Budi Santoso, Siti','081234567890');
insert('INSERT INTO students (nis,name,nik,birthdate,kelas,alamat,orangtua,kontak) VALUES (?,?,?,?,?,?,?,?)')
.run('2023002','Siti Aminah','317yyyy','2010-02-20','7B','Jl. Kenanga','Rini Aminah','081298765432');

const t = insert = db.prepare;
insert = db.prepare('INSERT INTO teachers (nip,name,jabatan,mapel,status,kontak) VALUES (?,?,?,?,?,?)');
insert.run('1988001','Dewi Lestari','Wali Kelas','Matematika','PNS','081111111');
insert.run('1988002','Rudi Hartono','Guru BK','Bimbingan','Honorer','082222222');

console.log('Database created at ./tu_sekolah.db with sample data.');
db.close();
