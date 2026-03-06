# ADR 003: Arquitetura Orientada a APIs REST Client-Server

**Data:** 2026-03-06
**Status:** Aceito

## 1. Contexto Técnico
O Meditrace substitui antigas abordagens web que renderizavam telas inteiras no lado do servidor (Model-View-Template ou Razor Pages do ASP.net). Trazemos o front para um modelo Reativo (React) separado do servidor. 

## 2. Decisão
O Django não renderizará `.html` via Template. Ele agirá exclusivamente através de uma API **RESTful**, respondendo via JSON mediante requests client-side ou HTTP requests externos controlados via JSON Web Tokens (JWT).

## 3. Justificativa
- **Escalonamento Independente:** Em momentos de pico, podemos escalar os pods NodeJS (ou CDNs provendo o front) em discrepância ao backend API. 
- **Reusabilidade Total e Omnichannel:** Caso num futuro próximo lançarmos o app mobile (Ex: React Native) para os médicos usarem do próprio celular pelo corredor do hospital, eles consumirão rigorosamente os *mesmos endpoints* da aplicação Web - mantendo a regra de negócio centralizada 100% no Django/API.
- **Componentização Avançada (UI/UX):** Hospitais cobram fluxos contínuos. Interfaces complexas de RCA e Diagramas demandam SPA para evitar recarregar a tela perdendo rascunhos de longos textos digitados de causa-raiz. 

## 4. Consequências
- **Positivas:** Experiência do usuário (UX) Premium e app-like. O Backend foca estritamente em garantir a integridade do banco e as regras duras.
- **Negativas:** Exige sincronização maior entre engenheiros Front/Back sobre os contratos de dados dos endpoints JSON. Resolvido gerando documentação Swagger. Além disso, introduz a complexidade do CORS. Prevista pelo `django-cors-headers`.
