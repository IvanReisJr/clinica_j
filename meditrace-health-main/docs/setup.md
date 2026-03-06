# Configuração do Ambiente de Desenvolvimento (Setup)

Este documento detalha o processo para rodar a aplicação localmente pela primeira vez.

## Pré-requisitos
- **Python** 3.11 ou superior
- **Node.js** 20 (LTS) ou superior
- **Git**
- **SQLite** (Nativo do Python) para ambiente local

---

## 🐍 Backend (Django)

1. **Vá para a pasta backend:**
   ```bash
   cd backend
   ```

2. **Crie e ative o Ambiente Virtual (venv):**
   ```bash
   # Windows
   python -m venv venv
   .\venv\Scripts\Activate

   # Linux/Mac
   python3 -m venv venv
   source venv/bin/activate
   ```

3. **Instale as dependências:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Variáveis de Ambiente (.env):**
   Crie um arquivo `.env` na raiz da pasta `backend` com as credenciais iniciais.
   ```env
   DEBUG=True
   SECRET_KEY=sua-chave-secreta-local-muito-segura
   DATABASE_URL=sqlite:///db.sqlite3
   ```

5. **Execute as Migrations e Testes:**
   ```bash
   python manage.py migrate
   pytest
   ```

6. **Inicie o Servidor:**
   ```bash
   python manage.py runserver
   ```
   A API rodará em `http://127.0.0.1:8000/`.

---

## ⚛️ Frontend (React/Vite)

1. **Vá para a pasta de frontend (ou raiz do package.json original se for o caso):**
   ```bash
   cd frontend
   ```

2. **Instale os pacotes npm:**
   ```bash
   npm install
   ```

3. **Inicie o Servidor de Desenvolvimento:**
   ```bash
   npm run dev
   ```
   A Aplicação rodará no endereço gerado pelo Vite (normalmente `http://localhost:5173/`).
