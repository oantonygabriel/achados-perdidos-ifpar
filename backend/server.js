const express = require('express');
const cors = require('cors');
const initSqlJs = require('sql.js');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Garante que a pasta uploads existe
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Middlewares
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(uploadsDir));

// Configuração do Multer para upload de fotos
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

const dbPath = path.join(__dirname, 'database.sqlite');
let sqlDb;

function saveDB() {
  const data = sqlDb.export();
  fs.writeFileSync(dbPath, Buffer.from(data));
}

// Camada compatível com db.run / db.get / db.all
const db = {
  run(sql, params = []) {
    sqlDb.run(sql, params);
    const res = sqlDb.exec('SELECT last_insert_rowid() AS id');
    const lastID = res[0]?.values[0]?.[0] ?? null;
    saveDB();
    return { lastID };
  },
  get(sql, params = []) {
    const stmt = sqlDb.prepare(sql);
    stmt.bind(params);
    const row = stmt.step() ? stmt.getAsObject() : undefined;
    stmt.free();
    return row;
  },
  all(sql, params = []) {
    const stmt = sqlDb.prepare(sql);
    stmt.bind(params);
    const rows = [];
    while (stmt.step()) {
      rows.push(stmt.getAsObject());
    }
    stmt.free();
    return rows;
  }
};

// Inicializa o Banco de Dados SQLite (sql.js)
async function initDB() {
  const SQL = await initSqlJs();
  if (fs.existsSync(dbPath)) {
    const fileBuffer = fs.readFileSync(dbPath);
    sqlDb = new SQL.Database(fileBuffer);
  } else {
    sqlDb = new SQL.Database();
  }

  sqlDb.run(`
    CREATE TABLE IF NOT EXISTS itens (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      descricao TEXT NOT NULL,
      local TEXT NOT NULL,
      data TEXT NOT NULL,
      tipo TEXT NOT NULL,
      foto TEXT,
      aprovado INTEGER DEFAULT 0,
      devolvido INTEGER DEFAULT 0
    )
  `);
  saveDB();
  console.log('Banco de dados SQLite (sql.js) pronto!');
}

// --- ROTAS DA API REST ---

// RF01 e RF02: Cadastrar objeto perdido ou encontrado
app.post('/api/itens', upload.single('foto'), (req, res) => {
  try {
    const { nome, descricao, local, data, tipo } = req.body;
    const foto = req.file ? `/uploads/${req.file.filename}` : null;

    const result = db.run(
      `INSERT INTO itens (nome, descricao, local, data, tipo, foto, aprovado, devolvido)
       VALUES (?, ?, ?, ?, ?, ?, 0, 0)`,
      [nome, descricao, local, data, tipo, foto]
    );

    res.status(201).json({ id: result.lastID, message: 'Cadastrado! Aguardando aprovação do moderador.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// RF03, RF04, RF05: Listar anúncios aprovados (com pesquisa e filtro)
app.get('/api/itens', (req, res) => {
  try {
    const { busca, tipo } = req.query;
    let query = 'SELECT * FROM itens WHERE aprovado = 1';
    const params = [];

    if (tipo && (tipo === 'perdido' || tipo === 'encontrado')) {
      query += ' AND tipo = ?';
      params.push(tipo);
    }

    if (busca) {
      query += ' AND (nome LIKE ? OR descricao LIKE ?)';
      params.push(`%${busca}%`, `%${busca}%`);
    }

    query += ' ORDER BY id DESC';
    const itens = db.all(query, params);
    res.json(itens);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// RF09: Listar anúncios pendentes para o moderador
app.get('/api/itens/pendentes', (req, res) => {
  try {
    const itens = db.all('SELECT * FROM itens WHERE aprovado = 0 ORDER BY id DESC');
    res.json(itens);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// RF06: Visualizar detalhes de um anúncio
app.get('/api/itens/:id', (req, res) => {
  try {
    const item = db.get('SELECT * FROM itens WHERE id = ?', [req.params.id]);
    if (!item) return res.status(404).json({ error: 'Objeto não encontrado' });
    res.json(item);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// RF07: Editar anúncio
app.put('/api/itens/:id', (req, res) => {
  try {
    const { nome, descricao, local, data, tipo } = req.body;
    db.run(
      `UPDATE itens SET nome = ?, descricao = ?, local = ?, data = ?, tipo = ? WHERE id = ?`,
      [nome, descricao, local, data, tipo, req.params.id]
    );
    res.json({ message: 'Anúncio atualizado com sucesso!' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// RF09: Aprovar anúncio
app.patch('/api/itens/:id/aprovar', (req, res) => {
  try {
    db.run('UPDATE itens SET aprovado = 1 WHERE id = ?', [req.params.id]);
    res.json({ message: 'Anúncio aprovado e publicado!' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// RF08: Marcar objeto como devolvido
app.patch('/api/itens/:id/devolver', (req, res) => {
  try {
    db.run('UPDATE itens SET devolvido = 1 WHERE id = ?', [req.params.id]);
    res.json({ message: 'Objeto marcado como devolvido!' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// RF07: Excluir anúncio
app.delete('/api/itens/:id', (req, res) => {
  try {
    db.run('DELETE FROM itens WHERE id = ?', [req.params.id]);
    res.json({ message: 'Anúncio excluído!' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

initDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
  });
});