const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3');
const { open } = require('sqlite');
const multer = require('multer');
const path = require('path');

const app = express();
const PORT = 3000;

// Middlewares
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Configuração do Multer para upload de fotos
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

let db;

// Inicializa o Banco de Dados SQLite
async function initDB() {
  db = await open({
    filename: './database.sqlite',
    driver: sqlite3.Database
  });

  await db.exec(`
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
  console.log('Banco de dados SQLite pronto!');
}

initDB();

// --- ROTAS DA API REST ---

// RF01 e RF02: Cadastrar objeto perdido ou encontrado
app.post('/api/itens', upload.single('foto'), async (req, res) => {
  try {
    const { nome, descricao, local, data, tipo } = req.body;
    const foto = req.file ? `/uploads/${req.file.filename}` : null;

    const result = await db.run(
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
app.get('/api/itens', async (req, res) => {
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
    const itens = await db.all(query, params);
    res.json(itens);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// RF09: Listar anúncios pendentes para o moderador
app.get('/api/itens/pendentes', async (req, res) => {
  try {
    const itens = await db.all('SELECT * FROM itens WHERE aprovado = 0 ORDER BY id DESC');
    res.json(itens);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// RF06: Visualizar detalhes de um anúncio
app.get('/api/itens/:id', async (req, res) => {
  try {
    const item = await db.get('SELECT * FROM itens WHERE id = ?', [req.params.id]);
    if (!item) return res.status(404).json({ error: 'Objeto não encontrado' });
    res.json(item);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// RF07: Editar anúncio
app.put('/api/itens/:id', async (req, res) => {
  try {
    const { nome, descricao, local, data, tipo } = req.body;
    await db.run(
      `UPDATE itens SET nome = ?, descricao = ?, local = ?, data = ?, tipo = ? WHERE id = ?`,
      [nome, descricao, local, data, tipo, req.params.id]
    );
    res.json({ message: 'Anúncio atualizado com sucesso!' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// RF09: Aprovar anúncio
app.patch('/api/itens/:id/aprovar', async (req, res) => {
  try {
    await db.run('UPDATE itens SET aprovado = 1 WHERE id = ?', [req.params.id]);
    res.json({ message: 'Anúncio aprovado e publicado!' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// RF08: Marcar objeto como devolvido
app.patch('/api/itens/:id/devolver', async (req, res) => {
  try {
    await db.run('UPDATE itens SET devolvido = 1 WHERE id = ?', [req.params.id]);
    res.json({ message: 'Objeto marcado como devolvido!' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// RF07: Excluir anúncio
app.delete('/api/itens/:id', async (req, res) => {
  try {
    await db.run('DELETE FROM itens WHERE id = ?', [req.params.id]);
    res.json({ message: 'Anúncio excluído!' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});