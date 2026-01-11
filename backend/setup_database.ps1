# Script per krijimin e database user dhe database
# Ekzekutoni: .\setup_database.ps1
# Do t'ju kërkohet password-i i postgres user

Write-Host "Konfigurimi i PostgreSQL database..." -ForegroundColor Cyan
Write-Host ""

# Connection parameters
$PGUSER = "postgres"
$DBNAME = "coffee_db"
$DBUSER = "coffee_user"
$DBPASSWORD = "CoffeePass123!"

# Path to psql (adjust if needed)
$PSQL_PATH = "C:\Program Files\PostgreSQL\18\bin\psql.exe"

if (-not (Test-Path $PSQL_PATH)) {
    Write-Host "ERROR: psql.exe nuk u gjet ne: $PSQL_PATH" -ForegroundColor Red
    Write-Host "Kontrolloni path-in e PostgreSQL dhe perditsojeni script-in" -ForegroundColor Yellow
    exit 1
}

# Set PGPASSWORD environment variable to avoid password prompt
# Nëse nuk ekziston .pgpass file, përdorni environment variable
if (-not (Test-Path "$env:USERPROFILE\.pgpass")) {
    Write-Host "Vërejtje: .pgpass file nuk ekziston." -ForegroundColor Yellow
    Write-Host "Përdorni një nga metodat e mëposhtme:" -ForegroundColor Yellow
    Write-Host "  1. Krijoni .pgpass file: .\setup_pgpass.ps1" -ForegroundColor Cyan
    Write-Host "  2. Ose vendosni PGPASSWORD environment variable:" -ForegroundColor Cyan
    Write-Host "     `$env:PGPASSWORD = 'password-i-i-postgres'" -ForegroundColor White
    Write-Host ""
    Write-Host "Duke u përpjekur të lidhemi me .pgpass ose PGPASSWORD..." -ForegroundColor Cyan
} else {
    Write-Host "Duke përdorur .pgpass file për autentifikim..." -ForegroundColor Green
}

Write-Host ""
Write-Host "1. Krijimi i user-it $DBUSER..." -ForegroundColor Cyan
$createUserCmd = "CREATE USER $DBUSER WITH PASSWORD '$DBPASSWORD';"
$result = & $PSQL_PATH -U $PGUSER -c $createUserCmd 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "   User u krijua me sukses" -ForegroundColor Green
} elseif ($result -match "already exists") {
    Write-Host "   User ekziston tashme" -ForegroundColor Yellow
} else {
    Write-Host "   Gabim: $result" -ForegroundColor Red
}

Write-Host "2. Krijimi i database $DBNAME..." -ForegroundColor Cyan
$createDbCmd = "CREATE DATABASE $DBNAME OWNER $DBUSER;"
$result = & $PSQL_PATH -U $PGUSER -c $createDbCmd 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "   Database u krijua me sukses" -ForegroundColor Green
} elseif ($result -match "already exists") {
    Write-Host "   Database ekziston tashme" -ForegroundColor Yellow
} else {
    Write-Host "   Gabim: $result" -ForegroundColor Red
}

Write-Host "3. Dhania e privilegjeve..." -ForegroundColor Cyan
& $PSQL_PATH -U $PGUSER -d $DBNAME -c "GRANT ALL PRIVILEGES ON DATABASE $DBNAME TO $DBUSER;" 2>&1 | Out-Null
& $PSQL_PATH -U $PGUSER -d $DBNAME -c "GRANT ALL ON SCHEMA public TO $DBUSER;" 2>&1 | Out-Null
Write-Host "   Privilegjet u dhan me sukses" -ForegroundColor Green

# Clear password from environment
Remove-Item Env:\PGPASSWORD -ErrorAction SilentlyContinue

Write-Host ""
Write-Host "Konfigurimi u kompletuar!" -ForegroundColor Green
Write-Host "Connection string: postgresql+psycopg2://$DBUSER`:$DBPASSWORD@localhost:5432/$DBNAME" -ForegroundColor Cyan

