# Guia de Contribuição (CONTRIBUTING)

Agradecemos o seu interesse em contribuir com a evolução do sistema Meditrace Health. Este é um projeto corporativo de saúde, portanto, a governança do código precisa ser estrita.

## 📌 Padrões de Código (Code Style)
- **Backend (Python/Django):** 
  - Siga a documentação [PEP 8](https://peps.python.org/pep-0008/).
  - Utilize `black` para formatação.
  - Utilize `flake8` para linting.
  - Documente os métodos utilizando Docstrings (Padrão Sphinx ou Google).
- **Frontend (React):**
  - Escreva código com TypeScript rigoroso (`strict: true`).
  - Utilize `eslint` e `prettier` configurados no projeto.
  - Utilize Functional Components e Hooks. Padrão de pastas Feature-based.

## 🚀 Fluxo de Trabalho (Git Flow Simplificado)
1. **Branch Principal:** `main` (Código estável, ambiente de produção).
2. **Branch de Desenvolvimento:** `develop` (Integração das features, ambiente de homologação).
3. **Branches de Trabalho:** 
   - `feature/nome-da-funcionalidade` (Para novas features)
   - `bugfix/nome-do-bug` (Para correções de bugs não críticos)
   - `hotfix/nome-do-bug` (Para bugs críticos em produção a partir da main)

## ✅ Pull Requests (MR/PR)
1. Certifique-se de que sua branch está atualizada com a `develop`.
2. Todos os PRs devem conter:
   - Descrição clara do que foi resolvido (issue associada).
   - Indicação se há migrações de banco de dados (`makemigrations`).
   - Cobertura de testes unitários para o código novo/alterado (mín. de 80%).
3. Nenhuma PR pode ser mesclada (`merged`) com testes ou lint quebrados.

## 🛠️ Relatando Bugs
Para bugs estruturais, utilize o arquivo `docs/bugs.md` caso ainda não haja um gerenciador de chamados (Jira/Trello) formal, e crie uma Issue/Card com passos detalhados para a reprodução (Steps to Reproduce).
