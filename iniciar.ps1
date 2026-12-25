# iniciar.ps1 - Enciende PostgreSQL + API + Frontend (Silva Industrias La Paz)
# Uso:  .\iniciar.ps1
# Si PowerShell bloquea el script, ejecuta:
#   powershell -ExecutionPolicy Bypass -File .\iniciar.ps1

$ErrorActionPreference = 'Continue'
Set-Location -LiteralPath $PSScriptRoot

$pgRoot = Join-Path $env:LOCALAPPDATA 'opencode\postgres'
$pgCtl  = Join-Path $pgRoot 'pgsql\bin\pg_ctl.exe'
$pgData = Join-Path $pgRoot 'data'
$pgLog  = Join-Path $pgRoot 'postgres.log'

function Test-Listening([int]$port) {
  return [bool](Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue)
}

function Wait-Port([int]$port, [int]$timeoutSec = 20) {
  $deadline = (Get-Date).AddSeconds($timeoutSec)
  while ((Get-Date) -lt $deadline) {
    if (Test-Listening $port) { return $true }
    Start-Sleep -Milliseconds 500
  }
  return $false
}

Write-Host ""
Write-Host "=== Silva Industrias La Paz | iniciar ===" -ForegroundColor Cyan

# 1) PostgreSQL
if (Test-Listening 5432) {
  Write-Host "[OK] PostgreSQL ya está corriendo (5432)." -ForegroundColor Green
} else {
  if (-not (Test-Path $pgCtl)) {
    Write-Host "[ERROR] No encontré pg_ctl en: $pgCtl" -ForegroundColor Red
    exit 1
  }
  Write-Host "[..] Iniciando PostgreSQL..." -ForegroundColor Yellow
  & $pgCtl -D $pgData -l $pgLog -o "-p 5432" start
  if (-not (Wait-Port 5432 20)) {
    Write-Host "[ERROR] PostgreSQL no respondió. Revisa el log: $pgLog" -ForegroundColor Red
    exit 1
  }
  Write-Host "[OK] PostgreSQL listo." -ForegroundColor Green
}

# 2) Comprobar web + API
$apiUp = Test-Listening 4000
$webUp = Test-Listening 5173

if ($apiUp -and $webUp) {
  Write-Host "[OK] La app ya está corriendo." -ForegroundColor Green
  Write-Host "     Web: http://localhost:5173    API: http://localhost:4000" -ForegroundColor Green
  exit 0
}

if ($apiUp -or $webUp) {
  Write-Host "[!] Uno de los puertos (4000/5173) ya está ocupado." -ForegroundColor Yellow
  Write-Host "    Ejecuta .\apagar.ps1 y vuelve a intentarlo." -ForegroundColor Yellow
  exit 1
}

# 3) Web + API
Write-Host "[..] Iniciando web + API (npm run dev:all)..." -ForegroundColor Yellow
Write-Host "     Web: http://localhost:5173    API: http://localhost:4000" -ForegroundColor DarkGray
Write-Host "     Pulsa Ctrl+C en esta ventana para detener web + API." -ForegroundColor DarkGray
Write-Host ""
npm run dev:all

Write-Host ""
Write-Host "web + API detenidos. PostgreSQL sigue activo." -ForegroundColor Yellow
Write-Host "Para detenerlo todo: .\apagar.ps1" -ForegroundColor Yellow
