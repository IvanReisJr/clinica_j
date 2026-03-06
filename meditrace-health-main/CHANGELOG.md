# CHANGELOG

Todas as alterações notáveis neste projeto serão documentadas neste arquivo.

O formato baseia-se em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.0.0/), e este projeto adere ao [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]
### Corrigido
- **QUEBRA:** Removido app `quality` (Não Conformidades) que foi criado por engano. Este projeto é de gestão clínica de atendimentos, NÃO de qualidade hospitalar.
- Downgrade do Django 6.x para a versão LTS estável 5.2 (resolução de incompatibilidade de migrations internas).
- Banco de dados SQLite recriado do zero com o schema correto.

### Adicionado
- App `appointments`: Modelo `Appointment` fiel ao schema Supabase (status em PT-BR, `is_encaixe`, timestamps de triagem).
- App `medical_records`: Modelos `MedicalRecord` (Prontuário) e `Prescription` (Prescrição).
- App `pharmacy`: Modelos `Medication` (Estoque) e `Kardex` (Movimentação de Medicamentos).
- App `accounts`: Modelo `Professional` adicionado junto ao `User` customizado com roles corretos para clínica.
### Adicionado
- Estrutura profissional de Documentação Técnica (`docs/`, `docs/adr/`).
- Definição da Arquitetura do módulo de Não Conformidades e Qualidade Hospitalar.
- Configuração inicial de ambiente corporativo Django + React.
- Criação e padronização dos Architectural Decision Records (ADRs).
- App `core`: Adicionado `BaseModel` com UUID natural, timestamps e LGPD Soft-delete (`is_active`).
- App `accounts`: Custom User Model com Role-Based Access Control (RBAC) contendo níveis de hospital.
- App `patients`: Modelo de Paciente adaptado às rigorosas regras para prontuários eletrônicos.
- App `quality`: Criados módulos lógicos do Incident (Risco), Diagrama de causa Ishikawa e Plano de Ação 5W2H.
- Testes estruturais usando `pytest-django` ativados para validações DRY e consistência do Banco sqlite3.

## [0.1.0] - 2026-03-06
### Adicionado
- Inicialização do repositório frontend.
- Prova de conceito (PoC) da interface visual para Gestão Hospitalar.
