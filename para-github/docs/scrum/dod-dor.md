# Definition of Ready e Definition of Done

## Definition of Ready (DoR)

> O Guia do Scrum não exige DoR. Aqui ela é um acordo de trabalho, usado como apoio ao refinamento, não como barreira burocrática.

Uma história pode entrar na Sprint quando:

- [ ] Está escrita como "Como [usuário], quero [ação], para [benefício]"
- [ ] Tem critérios de aceite verificáveis
- [ ] Está estimada em Story Points
- [ ] Tem no máximo 8 pontos (acima disso, dividir)
- [ ] Dependências estão identificadas e não bloqueiam o início
- [ ] Regras de negócio e campos necessários estão claros

## Definition of Done (DoD)

Uma história está concluída quando:

- [ ] Todos os critérios de aceite foram atendidos
- [ ] Código integrado à `main` por Pull Request ligado à Issue (`Closes #n`)
- [ ] Autorrevisão do diff feita no PR (ou revisão por colega, se houver)
- [ ] Testes das regras de negócio escritos e passando
- [ ] Projeto compila e sobe do zero, com as migrações aplicadas
- [ ] Entradas inválidas retornam erro claro (HTTP 400/404)
- [ ] Nenhuma senha ou dado real versionado
- [ ] README ou documentação atualizados, se o uso mudou
