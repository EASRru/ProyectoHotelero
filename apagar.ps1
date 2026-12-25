# apagar.ps1 - Detiene API, Frontend y PostgreSQL (Silva Industrias La Paz)
# Uso:  .\apagar.ps1          (pide confirmación)
#       .\apagar.ps1 -Force   (sin preguntar)
# Si PowerShell bloquea el script, ejecuta:
#   powershell -ExecutionPolicy Bypass -File .\apagar.ps1

param([switch]$Force)

$ErrorActionPreference = 'SilentlyContinue'
Set-Location -LiteralPath $PSScriptRoot

$pgRoot = Join-Path $env:LOCALAPPDATA 'opencode\postgres'
$pgCtl  = Join-Path $pgRoot 'pgsql\bin\pg_ctl.exe'
$pgData = Join-Path $pgRoot 'data'

function Test-Listening([int]$port) {
  return [bool](Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue)
}

function Stop-Port([int]$port, [string]$label) {
  $conns = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
  if (-not $conns) {
    Write-Host ("[--] {0}: no estaba corriendo." -f $label) -ForegroundColor DarkGray
    return
  }
  foreach ($c in $conns) {
    try {
      Stop-Process -Id $c.OwningProcess -Force -ErrorAction Stop
      Write-Host ("[OK] {0} detenido (PID {1})." -f $label, $c.OwningProcess) -ForegroundColor Green
    } catch {
      Write-Host ("[!!] No pude detener {0} (PID {1})." -f $label, $c.OwningProcess) -ForegroundColor Red
    }
  }
}

Write-Host ""
Write-Host "=== Silva Industrias La Paz | apagar ===" -ForegroundColor Cyan

if (-not $Force) {
  $answer = Read-Host "¿Detener web, API y PostgreSQL? (S/N)"
  if ($answer -notmatch '^(s|si|sí|y|yes)$') {
    Write-Host "Cancelado." -ForegroundColor Yellow
    exit 0
  }
}

# 1) Cerrar procesos node del proyecto (vite, tsx watch, concurrently)
$projectPath = [regex]::Escape($PSScriptRoot)
$nodeProcs = Get-CimInstance Win32_Process -Filter "Name = 'node.exe'" -ErrorAction SilentlyContinue |
  Where-Object { $_.CommandLine -and ($_.CommandLine -match $projectPath) }
$killed = 0
foreach ($p in $nodeProcs) {
  try {
    Stop-Process -Id $p.ProcessId -Force -ErrorAction Stop
    Write-Host ("[OK] Proceso node detenido (PID {0})." -f $p.ProcessId) -ForegroundColor Green
    $killed++
  } catch {}
}
if ($killed -eq 0) {
  Write-Host "[--] No había procesos node del proyecto." -ForegroundColor DarkGray
}

# 2) Fallback: liberar puertos por si algo quedó escuchando
Start-Sleep -Milliseconds 400
Stop-Port 5173 'Frontend (5173)'
Stop-Port 4000 'API (4000)'

# 3) PostgreSQL
if (Test-Listening 5432) {
  if (Test-Path $pgCtl) {
    Write-Host "[..] Deteniendo PostgreSQL..." -ForegroundColor Yellow
    & $pgCtl -D $pgData stop -m fast
    Start-Sleep -Milliseconds 800
    if (Test-Listening 5432) {
      Write-Host "[!!] PostgreSQL sigue en el puerto 5432. Detenlo manualmente." -ForegroundColor Red
    } else {
      Write-Host "[OK] PostgreSQL detenido." -ForegroundColor Green
    }
  } else {
    Write-Host "[!!] No encontré pg_ctl en: $pgCtl" -ForegroundColor Red
  }
} else {
  Write-Host "[--] PostgreSQL: no estaba corriendo." -ForegroundColor DarkGray
}

Write-Host ""
Write-Host "Todo detenido. Para encender de nuevo: .\iniciar.ps1" -ForegroundColor Cyan
