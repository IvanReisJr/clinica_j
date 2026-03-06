# ADR 001: Adoção do Framework Django (Python) para o Backend

**Data:** 2026-03-06
**Status:** Aceito

## 1. Contexto Clínico e Técnico
O sistema Meditrace Health necessita gerenciar workflows complexos de aprovação de Planos de Ação e lidar com retenção de dados clínicos sigilosos de qualidade hospitalar. 
A stack antiga utilizava Supabase diretamente atrelada ao Frontend React, gerando alto acoplamento de regra de negócio no cliente que não era escalável para equipes maiores sem causar fragmentação de lógica.

## 2. Decisão
Adotaremos o ecosssitema **Python / Django + Django Rest Framework (DRF)** como tecnologia fundamental de backend (Core API).

## 3. Justificativa Estratégica
- **Maturidade Comprovada (Baterias Inclusas):** O Django provê componentes out-of-the-box (ORM robusto, `User Auth`, Middleware de Segurança contra CSRF/Clickjacking), vitais em healthcare.
- **Auditoria Facilitada:** O Django Admin oferece rapidamente uma interface para Superusuários rastrearem dados por trás dos panos. Com bibliotecas open source consolidadas (`django-simple-history`), a trilha de auditoria e obediência à LGPD é muito facilitada.
- **Python Data Science:** O processamento numérico para calcular Dashboards e Predições se beneficiará vastamente de libs como Pandas no futuro (ex: Data Pipeline de Notificações).

## 4. Consequências
- **Positivas:** Rápido tempo de lançamento (Time to Market), alta segurança garantida pela comunidade robusta. Separação nítida de concerns.
- **Negativas:** Exige desenvolvedores confortáveis com o ecossistema Python. A configuração do deploy Django com Gunicorn/Nginx demanda curva de aprendizado em Devops um pouco maior que servless (Node/Vercel).
