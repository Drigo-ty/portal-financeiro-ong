# Documentação do código

## `index.html` - tela principal

**Função:** registrar entradas e saídas, mostrar os totais, listar e filtrar lançamentos e exportar CSV. Usa HTML, CSS e JavaScript puro.

### Partes
| Parte | O que faz |
|---|---|
| Cards | Mostram entradas, saídas e saldo calculados pela API |
| `formTransacao` | Envia um novo lançamento |
| `filtroProjeto` | Filtra pelo nome exato do projeto |
| Tabela | Lista os lançamentos |
| `carregar()` | Busca os dados e atualiza a tela |

### Contrato esperado da API
| Chamada | Envia | Recebe |
|---|---|---|
| `GET /api/transacoes?projeto=` | filtro opcional | `{ resumo: { entradas, saidas, saldo }, transacoes: [...] }` |
| `POST /api/transacoes` | `tipo`, `projeto`, `categoria`, `descricao`, `valor`, `data_lancamento` | status 2xx em caso de sucesso |
| `GET /api/transacoes/export.csv?projeto=` | filtro opcional | arquivo CSV |

`tipo` é `ENTRADA` ou `SAIDA`. `valor` é enviado como texto, com ponto decimal. `data_lancamento` usa `AAAA-MM-DD`.

### Cuidados
- Dados digitados são exibidos com `textContent`, para evitar execução de código na página (XSS).
- As validações da tela não substituem as do servidor.
- Não há autenticação: usar somente localmente, com dados fictícios.

### Como testar
1. Registre uma entrada e uma saída e confira o saldo.
2. Cadastre a descrição `<img src=x onerror=alert(1)>`: deve aparecer como texto.
3. Tente escolher uma data futura: o formulário não deve enviar.
4. Desligue a API e recarregue: deve aparecer a mensagem de erro (se a página for servida separadamente).

## `server.js` - API (Node.js, Express, SQLite)

**Função:** servir a tela (pasta `public/`), gravar lançamentos, calcular os totais e gerar o CSV. O banco `ong_financeiro.db` é criado na primeira execução e não deve ser versionado.

| Parte | O que faz |
|---|---|
| `CREATE TABLE` | Cria a tabela `transacoes` |
| `dataValida()` | Recusa datas inexistentes ou futuras |
| `buscarTransacoes()` | Consulta usada pela lista e pelo CSV, com o mesmo filtro |
| `GET /api/transacoes` | Lista e soma em centavos |
| `POST /api/transacoes` | Valida e grava (201; 400 se inválido) |
| `GET /api/transacoes/export.csv` | CSV com `;`, vírgula decimal e acentos corretos no Excel |

**Como rodar:** `npm install`, depois `node server.js`, e abra `http://localhost:3000`.

**Limitações:** sem login; sem edição ou exclusão; valores gravados como `REAL` (evoluir para centavos em `INTEGER`).
