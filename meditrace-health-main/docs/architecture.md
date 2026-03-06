# Arquitetura do Sistema (Architecture)

Este documento descreve as decisões e fundamentos arquiteturais adotados para o projeto **Meditrace Health**.

## 1. Visão Geral (A Bird's-Eye View)

O Meditrace atua como um sistema de suporte à Gestão da Qualidade Hospitalar em ambiente corporativo. Precisamos garantir a disponibilidade, auditoria de dados (LGPD), e escalabilidade. 
Optamos por uma arquitetura **Desacoplada API-First**:

```mermaid
graph LR
    A[Frontend React/Vite] -->|HTTPS/REST| B(Backend Django DRF)
    B --> C[(Banco de Dados Relacional)]
    B -->|Logs Audit| D[Sistema de Logs]
```

## 2. Tecnologias

### 2.1 Backend (A Camada de Inteligência)
- **Django (5.x):** Framework de alto nível base pautado em convenção sobre configuração. Inclui a base sólida do `Django Admin` para superusuários (Auditoria Base).
- **Django Rest Framework (DRF):** Serialização, views baseadas em classe (ViewSets) simplificados e Roteamento.
- **Autenticação:** JSON Web Tokens (JWT) através do `simplejwt`. Ideal para clientes single-page sem acoplar estado de sessões ao servidor.
- **Banco de Dados:**
  - `SQLite`: Ambiente local / Desenvolvimento. Rápido e de fácil setup.
  - `PostgreSQL`: Ambiente Staging e Produção. Adequado para concorrência de escritas e alta volumetria. (Ver `ADR-002`).

### 2.2 Frontend (A Camada Visual)
- **React (18.x) + Vite:** SPA componentizada e extremamente rápida graças ao *Hot Module Replacement* nativo do Vite.
- **Ecossistema:** Shadcn UI + Tailwind CSS para acelerar o desenvolvimento de interfaces com acessibilidade (a11y) embarcada.
- **Gerência de Estado Remoto:** `React Query` (cacheamento e re-fetch inteligente de requests HTTP à API Django).
- **Roteamento:** `React Router Dom` utilizando o padrão de *Layouts* (Dashboard e Rotas Públicas separados).

## 3. Padrões de Qualidade de Código (Clean Code e SOLID)
- Manutenção do princípio da **Responsabilidade Única (SRP)**:
  - *Models*: Exclusivos para definição de tabelas e metadados. Sem lógica de negócio neles.
  - *Views/ViewSets*: Apenas recebem a requisição e retornam a resposta (código HTTP e JSON serializado).
  - *Services Layer*: Toda regra de negócio (Ex: Encerrar um Plano de Ação, Fechar Não Conformidade mediante RCA preenchida) ficará em classes/funções `services` dentro dos apps, evitando "Fat Views".
- Implementação de **Soft-Delete** de registros mediante o campo `active=models.BooleanField(default=True)`, em respeito à retenção de dados clínicos (Compliance de Saúde).

## 4. Estrutura de Diretórios
- `backend/`: Código Python/Django.
  - `core/`: Utilitários compartilhados, autenticação, middlewares genéricos.
  - `quality/`: Domínio focado em Não Conformidades e Eventos Adversos.
  - `action_plans/`: Domínio 5W2H e SLA.
- `frontend/src/`: Código React TypeScript.
  - `components/`: Agrupamento atômico UI.
  - `features/`: Domínios independentes da interface de negócio (pós-separação clássica).
