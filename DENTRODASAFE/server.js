const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = 3000;

// ===== Middleware =====
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// ===== Banco de dados =====
const db = new sqlite3.Database('./database.db', (err) => {
  if(err) console.error(err.message);
  else console.log('Conectado ao SQLite.');
});

// Criar tabela de usuários se não existir
db.run(`CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE,
  email TEXT UNIQUE,
  password TEXT
)`);

// ===== Rotas API =====

// Cadastro
app.post('/api/signup', (req, res) => {
  const { username, email, password } = req.body;
  if(!username || !email || !password){
    return res.json({ success: false, message: 'Preencha todos os campos!' });
  }

  const stmt = db.prepare('INSERT INTO users (username, email, password) VALUES (?, ?, ?)');
  stmt.run(username, email, password, function(err){
    if(err) return res.json({ success: false, message: 'Usuário ou email já existe!' });
    return res.json({ success: true, message: 'Cadastro realizado com sucesso!' });
  });
  stmt.finalize();
});

// Login
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  if(!username || !password){
    return res.json({ success: false, message: 'Preencha todos os campos!' });
  }

  db.get('SELECT * FROM users WHERE username = ? AND password = ?', [username, password], (err, row) => {
    if(err) return res.json({ success: false, message: 'Erro no servidor' });
    if(row) return res.json({ success: true, message: 'Login realizado com sucesso!' });
    return res.json({ success: false, message: 'Usuário ou senha incorretos!' });
  });
});

// ===== Start servidor =====
app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
