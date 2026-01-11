# Script per krijimin e .pgpass file
# Ekzekutoni: .\setup_pgpass.ps1

Write-Host "Konfigurimi i .pgpass file..." -ForegroundColor Cyan

$PGPASS_PATH = "$env:USERPROFILE\.pgpass"
$PGPASS_CONTENT = "localhost:5432:coffee_db:coffee_user:CoffeePass123!`n"

# Shkruaj .pgpass file
$PGPASS_CONTENT | Out-File -FilePath $PGPASS_PATH -Encoding ASCII -NoNewline

# Set permissions (Windows doesn't support chmod, but we can set file attributes)
# On Windows, .pgpass permissions are handled differently
# The file should be readable only by the current user
$file = Get-Item $PGPASS_PATH
$file.Attributes = "Archive"

Write-Host ".pgpass file u krijua ne: $PGPASS_PATH" -ForegroundColor Green
Write-Host "Permbajtja: $PGPASS_CONTENT" -ForegroundColor Cyan
Write-Host ""
Write-Host "Tani psql dhe Alembic do te lidhen pa password prompt!" -ForegroundColor Green

