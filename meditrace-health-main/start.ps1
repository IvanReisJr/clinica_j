# ============================================================
# start.ps1 — Inicia o Meditrace Health (Backend + Frontend)
# Uso: powershell -ExecutionPolicy Bypass -File start.ps1
# ============================================================

$root = "C:\IvanReis\Projetos\Pessoal\Clinica_J\meditrace-health-main"
$backend = "$root\backend"
$python = "$backend\venv\Scripts\python.exe"

Write-Host ""
Write-Host "=== MEDITRACE HEALTH ===" -ForegroundColor Cyan

# --- Backend ---
Write-Host "Iniciando Backend Django em http://127.0.0.1:8001 ..." -ForegroundColor Yellow
Start-Process -FilePath "cmd.exe" `
    -ArgumentList "/k", "cd /d `"$backend`" && `"$python`" manage.py runserver 127.0.0.1:8001" `
    -WindowStyle Normal

Start-Sleep -Seconds 2

# --- Frontend ---
Write-Host "Iniciando Frontend React (npm run dev)..." -ForegroundColor Yellow
Start-Process -FilePath "cmd.exe" `
    -ArgumentList "/k", "cd /d `"$root`" && npm run dev" `
    -WindowStyle Normal

Start-Sleep -Seconds 3

Write-Host ""
Write-Host "===================================================" -ForegroundColor Green
Write-Host "  Backend  : http://127.0.0.1:8001               " -ForegroundColor Green
Write-Host "  Frontend : http://localhost:8082 (ou 8083...)  " -ForegroundColor Green
Write-Host "  Admin    : http://127.0.0.1:8001/admin         " -ForegroundColor Green
Write-Host "  Login    : admin / admin123                    " -ForegroundColor Green
Write-Host "===================================================" -ForegroundColor Green
Write-Host ""
