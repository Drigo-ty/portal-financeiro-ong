# Portal Financeiro ONG

**Registro de doações e despesas por projeto, para prestação de contas de ONGs.**

![Status](https://img.shields.io/badge/status-MVP%20em%20desenvolvimento-yellow)
![Node.js](https://img.shields.io/badge/Node.js-Express%204-339933)
![SQLite](https://img.shields.io/badge/SQLite-3-003B57)
![JavaScript](https://img.shields.io/badge/front--end-HTML%20%2B%20JavaScript-F7DF1E)
![Scrum](https://img.shields.io/badge/gest%C3%A3o-Scrum-blue)

## Problema

ONGs precisam mostrar quanto entrou, em que foi gasto e quanto resta, sem depender de planilhas soltas.

## O que já funciona
- Lançamento de entradas (doações) e saídas (despesas) por projeto
- Totais de entradas, saídas e saldo
- Filtro pelo nome exato do projeto
- Exportação em CSV compatível com Excel em português

## Próximos passos
- Cadastro de projetos
- Doador, forma de pagamento e fornecedor
- Filtro por período
- Testes automatizados e autenticação

> A aplicação ainda não tem login. Use somente localmente e com dados fictícios.

## Como rodar

Requer Node.js e npm.

```bash
npm install
npm start
```

Abra `http://localhost:3000`. Se o npm bloquear o script do `sqlite3`, rode `npm install-scripts approve sqlite3` e `npm rebuild sqlite3`.

## Gestão do projeto

Projeto individual de portfólio, no qual acumulo os papéis de Product Owner, Scrum Master e Developer.

- [Definition of Ready e Definition of Done](docs/scrum/dod-dor.md)
- [Documentação do código](docs/codigo.md)

## Estrutura

```
server.js          API e banco de dados
public/index.html  tela
docs/              documentação
```
