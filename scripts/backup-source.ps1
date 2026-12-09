$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $PSScriptRoot
$workspaceRoot = Split-Path -Parent $projectRoot
$documentationRoot = Join-Path $workspaceRoot "todo-app-documentation"
$backupRoot = Join-Path $workspaceRoot "todo-ns-backups"
$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$archivePath = Join-Path $backupRoot "TodoNS-source-$timestamp.zip"

$projectEntries = @(
  "src",
  "public",
  "supabase\migrations",
  "supabase\config.jsonc",
  "supabase\seed.sql",
  "tests",
  "scripts",
  "package.json",
  "package-lock.json",
  "next.config.mjs",
  "jsconfig.json",
  "eslint.config.mjs",
  ".gitignore",
  ".env.example",
  "README.md",
  "BACKUP_AND_RECOVERY.md"
)

New-Item -ItemType Directory -Path $backupRoot -Force | Out-Null
$entries = @($projectEntries | ForEach-Object { Join-Path $projectRoot $_ })
$entries += $documentationRoot

foreach ($entry in $entries) {
  if (-not (Test-Path -LiteralPath $entry)) {
    throw "Backup input is missing: $entry"
  }
}

Compress-Archive -LiteralPath $entries -DestinationPath $archivePath -CompressionLevel Optimal
Write-Output "Source backup created: $archivePath"
Write-Output "This archive excludes .env.local, dependencies, build output, and local database contents."
