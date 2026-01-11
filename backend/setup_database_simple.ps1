# Script i thjeshte per krijimin e database user dhe database
# Përdor .pgpass file ose PGPASSWORD environment variable
# Ekzekutoni: .\setup_database_simple.ps1

Write-Host "Konfigurimi i PostgreSQL database..." -ForegroundColor Cyan
Write-Host ""

# Connection parameters
$PGUSER = "postgres"
$DBNAME = "coffee_db"
$DBUSER = "coffee_user"
$DBPASSWORD = "CoffeePass123!"

# Path to psql
$PSQL_PATH = "C:\Program Files\PostgreSQL\18\bin\psql.exe"

if (-not (Test-Path $PSQL_PATH)) {
    Write-Host "ERROR: psql.exe nuk u gjet ne: $PSQL_PATH" -ForegroundColor Red
    Write-Host "Kontrolloni path-in e PostgreSQL dhe perditsojeni script-in" -ForegroundColor Yellow
    exit 1
}

# Kontrollo nëse .pgpass ekziston për postgres user
$pgpassExists = Test-Path "$env:USERPROFILE\.pgpass"
if ($pgpassExists) {
    Write-Host "Duke përdorur .pgpass file për autentifikim..." -ForegroundColor Green
} else {
    Write-Host "Vërejtje: .pgpass file nuk ekziston për postgres user." -ForegroundColor Yellow
    Write-Host "Script-i do të përpiqet të lidhet, por mund t'ju kërkojë password." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Për të shmangur këtë, krijoni .pgpass file për postgres user:" -ForegroundColor Cyan
    Write-Host "  Shtoni këtë linjë në $env:USERPROFILE\.pgpass" -ForegroundColor White
    Write-Host "  localhost:5432:*:postgres:POSTGRES_PASSWORD" -ForegroundColor White
    Write-Host ""
}

Write-Host "1. Krijimi i user-it $DBUSER..." -ForegroundColor Cyan
$createUserSQL = "CREATE USER $DBUSER WITH PASSWORD '$DBPASSWORD';"
$result = & $PSQL_PATH -U $PGUSER -c $createUserSQL 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "   ✓ User u krijua me sukses" -ForegroundColor Green
} elseif ($result -match "already exists" -or $result -match "duplicate") {
    Write-Host "   ✓ User ekziston tashme" -ForegroundColor Yellow
} else {
    Write-Host "   ✗ Gabim: $result" -ForegroundColor Red
    Write-Host "   Mund të jetë problem me password ose privilegje." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "2. Krijimi i database $DBNAME..." -ForegroundColor Cyan
$createDbSQL = "CREATE DATABASE $DBNAME OWNER $DBUSER;"
$result = & $PSQL_PATH -U $PGUSER -c $createDbSQL 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "   ✓ Database u krijua me sukses" -ForegroundColor Green
} elseif ($result -match "already exists" -or $result -match "duplicate") {
    Write-Host "   ✓ Database ekziston tashme" -ForegroundColor Yellow
} else {
    Write-Host "   ✗ Gabim: $result" -ForegroundColor Red
}

Write-Host ""
Write-Host "3. Dhania e privilegjeve..." -ForegroundColor Cyan
$grant1 = & $PSQL_PATH -U $PGUSER -d $DBNAME -c "GRANT ALL PRIVILEGES ON DATABASE $DBNAME TO $DBUSER;" 2>&1
$grant2 = & $PSQL_PATH -U $PGUSER -d $DBNAME -c "GRANT ALL ON SCHEMA public TO $DBUSER;" 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "   ✓ Privilegjet u dhan me sukses" -ForegroundColor Green
} else {
    Write-Host "   ⚠ Vërejtje: Mund të ketë probleme me privilegjet" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Konfigurimi u kompletuar!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Connection string:" -ForegroundColor Cyan
Write-Host "postgresql+psycopg2://$DBUSER`:$DBPASSWORD@localhost:5432/$DBNAME" -ForegroundColor White
Write-Host ""
Write-Host "Tani ekzekutoni:" -ForegroundColor Cyan
Write-Host "  .\setup_pgpass.ps1" -ForegroundColor White
Write-Host "  alembic upgrade head" -ForegroundColor White
Write-Host ""

