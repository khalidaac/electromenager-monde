<#
.SYNOPSIS
  Restauration sécurisée d'une sauvegarde Supabase créée par scripts/backup-supabase.ps1.
  Utilise pg_restore --single-transaction (tout ou rien).
.EXAMPLE
  .\scripts\restore-supabase.ps1 -BackupFile "backups\supabase-20261218-193000\full_backup.dump"
#>

param(
  [Parameter(Mandatory = $true)]
  [string]$BackupFile
)

$ErrorActionPreference = 'Stop'

if (-not (Test-Path -LiteralPath $BackupFile)) {
  Write-Error "Fichier de sauvegarde introuvable : $BackupFile"
  exit 1
}

function Find-PgTool([string]$ToolName) {
  $cmd = Get-Command $ToolName -ErrorAction SilentlyContinue
  if ($cmd) { return $cmd.Source }
  foreach ($root in @((Join-Path $env:USERPROFILE '.local\postgresql-17'), 'C:\Program Files\PostgreSQL', 'C:\Program Files (x86)\PostgreSQL')) {
    if (Test-Path $root) {
      $found = Get-ChildItem -Path $root -Directory | Sort-Object Name -Descending | ForEach-Object {
        Join-Path $_.FullName "bin\$ToolName.exe"
      } | Where-Object { Test-Path $_ } | Select-Object -First 1
      if ($found) { return $found }
    }
  }
  return $null
}

$pgRestore = Find-PgTool 'pg_restore'
if (-not $pgRestore) {
  Write-Error "pg_restore introuvable. Installez PostgreSQL (winget install PostgreSQL.PostgreSQL.17)."
  exit 1
}

$envFile = Join-Path (Get-Location) '.env.local'
$dbUrl = $null
foreach ($line in Get-Content -LiteralPath $envFile) {
  if ($line -match '^\s*(SUPABASE_DB_URL|DATABASE_URL)\s*=\s*(.+)\s*$') {
    $val = $matches[2].Trim().Trim('"').Trim("'")
    if ($val) { $dbUrl = $val; break }
  }
}

if (-not $dbUrl) {
  Write-Error "Variable SUPABASE_DB_URL absente de .env.local."
  exit 1
}

Write-Output "Verification de l'archive avant restauration..."
& $pgRestore --list $BackupFile | Out-Null
if ($LASTEXITCODE -ne 0) {
  Write-Error "Archive invalide : restauration annulee."
  exit 1
}

Write-Output "Restauration transactionnelle en cours depuis $BackupFile ..."
& $pgRestore --dbname=$dbUrl --schema=public --clean --if-exists --no-owner --single-transaction $BackupFile
if ($LASTEXITCODE -ne 0) {
  Write-Error "Echec de la restauration (rollback effectue par --single-transaction)."
  exit $LASTEXITCODE
}

Write-Output "Restauration terminee avec succes."
