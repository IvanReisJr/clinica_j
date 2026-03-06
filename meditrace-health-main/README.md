# Meditrace Health - Gestão de Qualidade Hospitalar

![Status](https://img.shields.io/badge/status-active-success.svg)
![Python](https://img.shields.io/badge/python-3.11+-blue.svg)
![Django](https://img.shields.io/badge/django-5.0+-green.svg)
![React](https://img.shields.io/badge/react-18.x-61dafb.svg)

Sistema corporativo de apoio à gestão de qualidade hospitalar. Permite o registro, análise e acompanhamento de não conformidades, planos de ação e análise de causa raiz, incluindo dashboards de indicadores da qualidade clínica para tomadas de decisão estratégicas.

## 🎯 Objetivos do Sistema
- Registro padronizado de Não Conformidades (Eventos Adversos, Quase Falhas, etc).
- Análise de Causa Raiz (Ishikawa, 5 Porquês, Protocolo de Londres).
- Gestão de Planos de Ação (5W2H) para correção e prevenção.
- Acompanhamento da resolução com SLAs definidos.
- Dashboards analíticos com indicadores-chave em tempo real.

## 🏗️ Arquitetura
O sistema segue o modelo cliente-servidor, adotando uma arquitetura **RESTful**:
- **Backend:** Django Rest Framework (DRF), Python 3.11+, SQLite (Dev) / PostgreSQL (Prod).
- **Frontend:** React (Vite, TypeScript, Shadcn UI, TailwindCSS) em SPA (Single Page Application).

Veja mais sobre Arquitetura em [docs/architecture.md](docs/architecture.md).

## 🚀 Como Executar (Ambiente de Desenvolvimento)

Consulte o documento oficial passo a passo em [docs/setup.md](docs/setup.md).

Resumo Rápido:
```bash
# Backend (Django)
cd backend
python -m venv venv
venv\Scripts\Activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver

# Frontend (React)
cd frontend  # ou diretório equivalente
npm install
npm run dev
```

## 📚 Estrutura da Documentação
- `docs/architecture.md`: Visão e decisões de arquitetura.
- `docs/api.md`: Documentação Endpoints e Integrações.
- `docs/setup.md`: Tutorial de Instalação e Configuração.
- `docs/roadmap.md`: Planejamento das próximas Features e Versões.
- `docs/tasks.md`: Lista e Gestão de Tarefas técnicas.
- `docs/bugs.md`: Log e Monitoramento de Bugs Conhecidos.
- `docs/adr/`: Architectural Decision Records (Decisões Históricas).

## 🤝 Como Contribuir
Leia as diretrizes de contribuição técnicas em [CONTRIBUTING.md](CONTRIBUTING.md).

## 📄 Licença
Distribuído sob a licença corporativa interna. Veja o arquivo `LICENSE` para mais detalhes.
