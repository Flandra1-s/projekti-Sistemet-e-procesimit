# Script per krijimin e .pgpass file me te gjitha entries e nevojshme
# Ekzekutoni: .\setup_pgpass_complete.ps1

Write-Host "Konfigurimi i .pgpass file..." -ForegroundColor Cyan
Write-Host ""

$PGPASS_PATH = "$env:USERPROFILE\.pgpass"
$PGPASS_ENTRIES = @(
    "localhost:5432:coffee_db:coffee_user:CoffeePass123!",
    "localhost:5432:*:postgres:YOUR_POSTGRES_PASSWORD"
)

Write-Host "Ky script do te krijoje .pgpass file me entries per:" -ForegroundColor Cyan
Write-Host "  1. coffee_user për coffee_db" -ForegroundColor White
Write-Host "  2. postgres user për të gjitha databases" -ForegroundColor White
Write-Host ""

# Pyet për password-in e postgres
$postgresPassword = Read-Host "Shkruani password-in e postgres user (ose shtypni Enter për të anashkaluar)"

if ($postgresPassword) {
    $PGPASS_ENTRIES[1] = "localhost:5432:*:postgres:$postgresPassword"
    Write-Host ""
    Write-Host "Duke krijuar .pgpass file..." -ForegroundColor Cyan
    
    # Krijo ose përditëso .pgpass file
    $content = $PGPASS_ENTRIES -join "`n"
    $content | Out-File -FilePath $PGPASS_PATH -Encoding ASCII -NoNewline
    
    Write-Host "✓ .pgpass file u krijua/update në: $PGPASS_PATH" -ForegroundColor Green
    Write-Host ""
    Write-Host "Permbajtja:" -ForegroundColor Cyan
    Get-Content $PGPASS_PATH | ForEach-Object { Write-Host "  $_" -ForegroundColor White }
} else {
    # Krijo vetëm entry për coffee_user
    Write-Host ""
    Write-Host "Duke krijuar .pgpass file vetëm për coffee_user..." -ForegroundColor Cyan
    $content = $PGPASS_ENTRIES[0]
    $content | Out-File -FilePath $PGPASS_PATH -Encoding ASCII -NoNewline
    
    Write-Host "✓ .pgpass file u krijua në: $PGPASS_PATH" -ForegroundColor Green
    Write-Host ""
    Write-Host "Shënim: Nuk u shtua entry për postgres user." -ForegroundColor Yellow
    Write-Host "Nëse duhet, shtoni manualisht:" -ForegroundColor Yellow
    Write-Host "  localhost:5432:*:postgres:YOUR_POSTGRES_PASSWORD" -ForegroundColor White
}

Write-Host ""
Write-Host "Tani psql dhe Alembic do të lidhen pa password prompt!" -ForegroundColor Green
Write-Host ""

