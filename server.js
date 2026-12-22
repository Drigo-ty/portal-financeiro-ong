const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Banco SQLite local (criado automaticamente na primeira execução)
const db = new sqlite3.Database(path.join(__dirname, 'ong_financeiro.db'));

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS transacoes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tipo TEXT NOT NULL CHECK(tipo IN ('ENTRADA', 'SAIDA')),
      projeto TEXT NOT NULL,
      categoria TEXT NOT NULL,
      descricao TEXT NOT NULL,
      valor REAL NOT NULL CHECK(valor > 0),
      data_lancamento TEXT NOT NULL
    )
  `);
});

const texto = (v) => (typeof v === 'string' ? v.trim() : '');
const centavos = (v) => Math.round(v * 100);

// Aceita apenas datas reais (AAAA-MM-DD) que não estejam no futuro
function dataValida(d) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
  const data = new Date(`${d}T00:00:00Z`);
  if (Number.isNaN(data.getTime()) || data.toISOString().slice(0, 10) !== d) return false;
  const agora = new Date();
  const hoje = new Date(agora - agora.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  return d <= hoje;
}

// Mesma consulta para a tela e para o CSV
function buscarTransacoes(projeto, callback) {
  const params = [];
  let sql = 'SELECT * FROM transacoes';

  if (texto(projeto)) {
    sql += ' WHERE projeto = ?';
    params.push(texto(projeto));
  }

  sql += ' ORDER BY data_lancamento DESC, id DESC';
  db.all(sql, params, callback);
}

// Listar transações + resumo de prestação de contas
app.get('/api/transacoes', (req, res) => {
  buscarTransacoes(req.query.projeto, (err, rows) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ erro: 'Falha ao buscar transações.' });
    }

    // Soma em centavos (inteiros) para não acumular erro de arredondamento
    const total = (tipo) =>
      rows.filter((r) => r.tipo === tipo).reduce((soma, r) => soma + centavos(r.valor), 0);
    const entradas = total('ENTRADA');
    const saidas = total('SAIDA');

    res.json({
      resumo: {
        entradas: entradas / 100,
        saidas: saidas / 100,
        saldo: (entradas - saidas) / 100
      },
      transacoes: rows
    });
  });
});

// Registrar nova doação (ENTRADA) ou despesa (SAIDA)
app.post('/api/transacoes', (req, res) => {
  const body = req.body || {};
  const { tipo, data_lancamento } = body;
  const projeto = texto(body.projeto);
  const categoria = texto(body.categoria);
  const descricao = texto(body.descricao);

  if (!['ENTRADA', 'SAIDA'].includes(tipo) || !projeto || !categoria || !descricao) {
    return res.status(400).json({ erro: 'Dados obrigatórios inválidos.' });
  }

  const valor = Number(body.valor);
  if (!Number.isFinite(valor) || centavos(valor) <= 0) {
    return res.status(400).json({ erro: 'O valor deve ser maior que zero.' });
  }

  if (typeof data_lancamento !== 'string' || !dataValida(data_lancamento)) {
    return res.status(400).json({ erro: 'Data inválida ou futura.' });
  }

  const sql = `
    INSERT INTO transacoes (tipo, projeto, categoria, descricao, valor, data_lancamento)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  db.run(
    sql,
    [tipo, projeto, categoria, descricao, centavos(valor) / 100, data_lancamento],
    function (err) {
      if (err) {
        console.error(err);
        return res.status(500).json({ erro: 'Falha ao salvar transação.' });
      }
      res.status(201).json({ id: this.lastID, mensagem: 'Transação registrada.' });
    }
  );
});

// Texto seguro para CSV: escapa aspas e impede que o Excel execute fórmulas
function celula(v) {
  let s = String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

// Exportar CSV para prestação de contas (formato do Excel em português)
app.get('/api/transacoes/export.csv', (req, res) => {
  buscarTransacoes(req.query.projeto, (err, rows) => {
    if (err) {
      console.error(err);
      return res.status(500).send('Erro ao gerar CSV');
    }

    const header = 'id;tipo;projeto;categoria;descricao;valor;data_lancamento';
    const lines = rows.map((r) =>
      [
        r.id,
        r.tipo,
        celula(r.projeto),
        celula(r.categoria),
        celula(r.descricao),
        r.valor.toFixed(2).replace('.', ','),
        r.data_lancamento
      ].join(';')
    );

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="prestacao-contas-ong.csv"');
    res.send('\uFEFF' + [header, ...lines].join('\r\n'));
  });
});

// Só aceita conexões do próprio computador (o sistema ainda não tem login)
app.listen(PORT, '127.0.0.1', () => {
  console.log(`Portal rodando em http://localhost:${PORT}`);
});