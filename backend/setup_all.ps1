# Script i plote per setup te database dhe .pgpass
# Ekzekutoni: .\setup_all.ps1

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Setup i PostgreSQL Database" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Setup database user dhe database
Write-Host "Hapi 1: Konfigurimi i database user dhe database..." -ForegroundColor Yellow
& "$PSScriptRoot\setup_database.ps1"
if ($LASTEXITCODE -ne 0 -and $LASTEXITCODE -ne $null) {
    Write-Host "Vazhdim pa marre parasysh gabimet..." -ForegroundColor Yellow
}
Write-Host ""

# Step 2: Setup .pgpass file
Write-Host "Hapi 2: Konfigurimi i .pgpass file..." -ForegroundColor Yellow
& "$PSScriptRoot\setup_pgpass.ps1"
Write-Host ""

# Step 3: Verifikim
Write-Host "Hapi 3: Verifikimi i lidhjes..." -ForegroundColor Yellow
$PSQL_PATH = "C:\Program Files\PostgreSQL\18\bin\psql.exe"
if (Test-Path $PSQL_PATH) {
    Write-Host "Testimi i lidhjes me psql..." -ForegroundColor Cyan
    & $PSQL_PATH -U coffee_user -d coffee_db -c "SELECT version();" 2>&1 | Out-Null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "Lidhja funksionon!" -ForegroundColor Green
    } else {
        Write-Host "Lidhja deshtoi. Kontrolloni konfigurimin." -ForegroundColor Red
    }
} else {
    Write-Host "psql.exe nuk u gjet. Kontrolloni path-in e PostgreSQL." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Setup u kompletuar!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Tani mund te ekzekutoni:" -ForegroundColor Cyan
Write-Host "  alembic upgrade head" -ForegroundColor White
Write-Host ""

