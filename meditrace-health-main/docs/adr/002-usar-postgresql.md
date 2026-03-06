# ADR 002: Adoção Inicial de SQLite e Futura Migração para PostgreSQL

**Data:** 2026-03-06
**Status:** Proposto / Aceito

## 1. Contexto
Inicializar e mockar um sistema relacional base de rápido deploy exige um atrito zero para o time não esbarrar em longas sessões de Devops de Infra.
O time debateu qual RDBMS usar para persistir os fluxos da Gestão da Qualidade Hospitalar (Não Conformidades, Ishikawas, Logs).

## 2. Decisão
Utilizaremos **SQLite** no ambiente Local (Desenvolvimento/PoC) e **PostgreSQL** nos ambientes de Homologação (Staging) e Produção. O isolamento do ORM do Django permitirá essa transição com impacto virtualmente nulo no código python.

## 3. Justificativa
- **Fase de Setup (SQLite):** É imbatível na velocidade de testes. Zero configuração de serviço ou conteinerização para iniciar. 
- **Limitações Evitadas em Produção:** Na clínica ou hospital de uso real, múltiplos usuários preencheram notificações simultaneamente e acessarão reports interativos. O SQLite aplica *Database-level locks* para writes, resultando fatalmente no erro `database is locked` sob concorrência.
- **Escalabilidade (PostgreSQL):** O PostgreSQL oferece alta concorrência de escritas e leituras otimizadas (MVCC), garantindo a estabilidade exigida por SLAs de sistemas corporativos de saúde.

## 4. Consequências e Passos Futuros
- **Positivas:** Início rápido da Engenharia com arquitetura maleável. Prevenção de quedas sob uso hospitalar contínuo.
- **Risco:** Dados gerados localmente em SQLite poderão não ser integralmente migrados à homônima em Postgres caso não se gerencie `fixtures` (dumpdata/loaddata) ou seeds limpas com eficiência.
- **Mitigação:** Os Dumps SQL brutos deverão ser ignorados (usar apenas JSON no `dumpdata`) ao migrarem o RDBMS no Go-live.
