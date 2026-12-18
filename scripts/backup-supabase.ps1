<#
.SYNOPSIS
  Sauvegarde complète et vérifiée de la base Supabase (compatible plan FREE, sans Docker).
  Couvre : structure SQL, contraintes, index, fonctions, triggers, politiques RLS, permissions GRANT et données.
  Lit SUPABASE_DB_URL depuis .env.local (ne jamais coller de mot de passe dans un chat ou un dépôt Git).
#>

$ErrorActionPreference = 'Stop'

# 1. Localiser pg_dump et pg_restore
function Find-PgTool([string]$ToolName) {
  $cmd = Get-Command $ToolName -ErrorAction SilentlyContinue
  if ($cmd) { return $cmd.Source }

  $pgRoots = @(
    (Join-Path $env:USERPROFILE '.local\postgresql-17'),
    'C:\Program Files\PostgreSQL',
    'C:\Program Files (x86)\PostgreSQL'
  )
  foreach ($root in $pgRoots) {
    if (Test-Path $root) {
      $found = Get-ChildItem -Path $root -Directory | Sort-Object Name -Descending | ForEach-Object {
        Join-Path $_.FullName "bin\$ToolName.exe"
      } | Where-Object { Test-Path $_ } | Select-Object -First 1
      if ($found) { return $found }
    }
  }
  return $null
}

$pgDump = Find-PgTool 'pg_dump'
$pgRestore = Find-PgTool 'pg_restore'

if (-not $pgDump -or -not $pgRestore) {
  Write-Error @"
pg_dump / pg_restore introuvables sur ce poste.
Installez les outils PostgreSQL (gratuit, sans Docker) avec :
  winget install PostgreSQL.PostgreSQL.17
Puis fermez/rouvrez le terminal et relancez ce script.
"@
  exit 1
}

# 2. Charger SUPABASE_DB_URL depuis .env.local (sans jamais l'afficher)
$envFile = Join-Path (Get-Location) '.env.local'
if (-not (Test-Path $envFile)) {
  Write-Error "Fichier .env.local introuvable à la racine du projet."
  exit 1
}

$dbUrl = $null
foreach ($line in Get-Content -LiteralPath $envFile) {
  if ($line -match '^\s*(SUPABASE_DB_URL|DATABASE_URL)\s*=\s*(.+)\s*$') {
    $val = $matches[2].Trim().Trim('"').Trim("'")
    if ($val) {
      $dbUrl = $val
      break
    }
  }
}

if (-not $dbUrl) {
  Write-Error @"
Variable SUPABASE_DB_URL absente de .env.local.
Ajoutez localement dans .env.local (sans la partager dans le chat) :
  SUPABASE_DB_URL="postgresql://postgres.pslrxtjdrxgegxvenjuk:<MOT_DE_PASSE>@aws-0-<REGION>.pooler.supabase.com:5432/postgres"
(Disponible dans Supabase Dashboard -> Connect -> Session pooler -> URI)
"@
  exit 1
}

# 3. Créer le dossier horodaté dans backups/ (ignoré par Git)
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$backupDir = Join-Path (Get-Location) "backups\supabase-$stamp"
New-Item -ItemType Directory -Path $backupDir -Force | Out-Null

$fullDump = Join-Path $backupDir 'full_backup.dump'
$schemaSql = Join-Path $backupDir 'schema_functions_rls_grants.sql'
$dataSql = Join-Path $backupDir 'data_only.sql'
$manifestTxt = Join-Path $backupDir 'toc_verification.txt'

Write-Output "=== Sauvegarde Supabase en cours vers : $backupDir ==="

# 4a. Dump binaire complet (structure + fonctions + triggers + RLS + permissions + données)
& $pgDump $dbUrl --schema=public --format=custom --no-owner --file=$fullDump
if ($LASTEXITCODE -ne 0) { Write-Error "Echec pg_dump (format custom)."; exit $LASTEXITCODE }

# 4b. Dump SQL lisible (structure + fonctions + triggers + RLS + permissions GRANT)
& $pgDump $dbUrl --schema=public --schema-only --no-owner --file=$schemaSql
if ($LASTEXITCODE -ne 0) { Write-Error "Echec pg_dump (schema-only)."; exit $LASTEXITCODE }

# 4c. Dump SQL des données seules (INSERT explicites)
& $pgDump $dbUrl --schema=public --data-only --column-inserts --no-owner --file=$dataSql
if ($LASTEXITCODE -ne 0) { Write-Error "Echec pg_dump (data-only)."; exit $LASTEXITCODE }

# 5. Vérification réelle de l'intégrité et de l'exploitabilité de l'archive
& $pgRestore --list $fullDump > $manifestTxt
if ($LASTEXITCODE -ne 0) { Write-Error "Echec pg_restore --list : archive corrompue ou illisible."; exit $LASTEXITCODE }

$tocLines = Get-Content -LiteralPath $manifestTxt
$tableCount   = ($tocLines | Where-Object { $_ -match '^\d+;\s+\d+\s+\d+\s+TABLE\s+public\s+' }).Count
$dataCount    = ($tocLines | Where-Object { $_ -match '^\d+;\s+\d+\s+\d+\s+TABLE DATA\s+public\s+' }).Count
$funcCount    = ($tocLines | Where-Object { $_ -match '^\d+;\s+\d+\s+\d+\s+FUNCTION\s+public\s+' }).Count
$triggerCount = ($tocLines | Where-Object { $_ -match '^\d+;\s+\d+\s+\d+\s+TRIGGER\s+public\s+' }).Count
$policyCount  = ($tocLines | Where-Object { $_ -match '^\d+;\s+\d+\s+\d+\s+POLICY\s+public\s+' }).Count
$aclCount     = ($tocLines | Where-Object { $_ -match '^\d+;\s+\d+\s+\d+\s+ACL\s+public\s+' }).Count

$dumpSize = (Get-Item -LiteralPath $fullDump).Length
$schemaSize = (Get-Item -LiteralPath $schemaSql).Length
$dataSize = (Get-Item -LiteralPath $dataSql).Length

Write-Output ""
Write-Output "=== VERIFICATION DE LA SAUVEGARDE (REELLE) ==="
Write-Output "Archive binaire : $fullDump ($dumpSize octets)"
Write-Output "Schema SQL      : $schemaSql ($schemaSize octets)"
Write-Output "Donnees SQL     : $dataSql ($dataSize octets)"
Write-Output "TOC verifie     : $manifestTxt"
Write-Output "-----------------------------------------------"
Write-Output "Tables          : $tableCount"
Write-Output "Blocs donnees   : $dataCount"
Write-Output "Fonctions       : $funcCount"
Write-Output "Triggers        : $triggerCount"
Write-Output "Politiques RLS  : $policyCount"
Write-Output "Permissions ACL : $aclCount"

if ($dumpSize -gt 0 -and $tableCount -gt 0) {
  Write-Output ""
  Write-Output "STATUT : SAUVEGARDE CREEE ET EXPLOITABLE (pg_restore --list valide)."
  exit 0
} else {
  Write-Error "STATUT : SAUVEGARDE INCOMPLETE (0 table ou archive vide)."
  exit 1
}
