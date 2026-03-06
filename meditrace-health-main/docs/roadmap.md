# Roadmap & Planejamento de Sprints

Lista alto nível das fases da Engenharia do Meditrace Health, permitindo rastrear onde estamos e para onde o projeto de desenvolvimento ruma a longo prazo.

## 🚀 Fase 1: Fundação & Autenticação (A Fazer)
- [ ] Configuração do boilerplate base repositório.
- [ ] Implementação de Docker / Docker Compose para ambiente unificado de Dev.
- [ ] Modelação Custom User Django e roles RBAC (Admins, Clínicos).
- [ ] Autenticação com JWT, login/logout.
- [ ] Design System em React (Componentes Genéricos Base - Formulários, Tabelas, Toasts).

## 🛡️ Fase 2: Módulo de Qualidade e Incidentes
- [ ] Backend: Modelagem do formulário mestre de Gestão de Risco e Eventos Adversos.
- [ ] Frontend: Telas de Cadastro (CRUD) do Evento Adverso com validação via lib Zod.
- [ ] Ferramenta de Análise de Causa (RCA): Formulário dos **5 Porquês**.
- [ ] Ferramenta de Análise de Causa (RCA): Formulário **Espinha de Peixe (Ishikawa)**.

## 🛠️ Fase 3: Acompanhamento de Resoluções
- [ ] Construir o Sistema de "Plano de Ação" (5W2H) atrelado ou desvinculado de incidentes.
- [ ] Backend: Endpoints específicos de Atualização de Status das Ações.
- [ ] Regras de envio de E-mail de Notificações / Auditoria.

## 📊 Fase 4: Dashboards Funcionais
- [ ] Criação do `endpoints` de agregações (Agrupagem SQL) base em SLAs / Tipos de Risco.
- [ ] Implementação visual Frontend (Recharts) do Dashboard Gerencial (TMT, Total por Categoria, Ações Atrasadas).
- [ ] Relatórios PDF (Exportáveis).

## 🚀 Fase 5: Implantação QA & Produção Homologação
- [ ] Migração finalizada para Gunicorn + Nginx + PostgreSQL.
- [ ] Cobertura de Testes End-to-End no pipeline CI/CD (Github Actions).
- [ ] Go-live Inicial e Monitoria Sensível (Sentry e Datadog local).
