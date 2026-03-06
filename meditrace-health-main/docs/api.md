# Documentação da API (API Reference)

Toda a comunicação do Frontend com o Backend se dará via API REST sob Content-Type `application/json`. 
Aqui constam os *guidelines* gerais para a API e os Core Endpoints atuais previstos no planejamento, a serem convertidos para Swagger (OpenAPI 3.0 via `drf-spectacular`) no futuro.

## Padrões Adotados (Design RESTful)

- Utilize o plural para recursos persistentes (Ex: `/api/incidents/`).
- Utilize os HTTP Verbs semanticamente corretos:
  - `GET`: Listar recursos ou obter detalhes.
  - `POST`: Criar novo recurso ou evocar Ação de estado na service.
  - `PUT`: Substituir o recurso por inteiro (Rápida Atualização).
  - `PATCH`: Modificar campos singulares de recurso (Atualização Parcial).
  - `DELETE`: Exclusão Lógica.

---

## 🔒 Endpoints de Autenticação
Baseados no JWT. Acessíveis sem bearer token.

### Criar Token
`POST /api/auth/token/`
- **Body:** `{ "username": "...", "password": "..." }`
- **Return:** `{ "refresh": "...", "access": "..." }`

### Renovar Token
`POST /api/auth/token/refresh/`
- **Body:** `{ "refresh": "..." }`

---

## 🏥 Endpoints: Gestão da Qualidade (Incêndios)

Necessário Header: `Authorization: Bearer <seu-token-de-acesso>`

### Incidentes (Não Conformidades)
- `GET /api/quality/incidents/` -> Retorna lista páginada de não conformidades logadas no sistema.
- `POST /api/quality/incidents/` -> Cria novo incidente com classificação de severidade temporária.
- `GET /api/quality/incidents/{uuid}/` -> Detalhes específicos da Não Conformidade e vínculo às ferramentas de Causa (Ishikawa).

### Análise de Causa-Raiz (RCA)
- `POST /api/quality/rca/ishikawa/` -> Envia dados de Diagrama de Causa-Efeito.
- `POST /api/quality/rca/five-whys/` -> Cadastra análise dos 5 Porquês atrelado a um incidente existente através de ID.

### Planos de Ação e Tratativas
- `GET /api/actions/tasks/` -> Retorna tarefas 5W2H pendentes de prazo com filtros de Status.
- `POST /api/actions/tasks/` -> Cria nova ação de corretiva.
- `PATCH /api/actions/tasks/{uuid}/status/` -> Alterna o Status de Pendente > Andamento > Concluído mediante checagem de regras de negócio internas (Service Layer).
