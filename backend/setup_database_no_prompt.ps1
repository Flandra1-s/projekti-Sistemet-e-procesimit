# Script per krijimin e database user dhe database
# PA password prompt - perdor environment variable ose .pgpass
# Ekzekutoni: .\setup_database_no_prompt.ps1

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
$pgpassFile = "$env:USERPROFILE\.pgpass"
$pgpassExists = Test-Path $pgpassFile

if ($pgpassExists) {
    $pgpassContent = Get-Content $pgpassFile -ErrorAction SilentlyContinue
    $hasPostgresEntry = $pgpassContent | Where-Object { $_ -match "localhost:5432:.*:postgres:" }
    
    if ($hasPostgresEntry) {
        Write-Host "✓ .pgpass file ekziston dhe ka entry për postgres user" -ForegroundColor Green
        Write-Host "  Duke përdorur .pgpass për autentifikim..." -ForegroundColor Cyan
    } else {
        Write-Host "⚠ .pgpass file ekziston por nuk ka entry për postgres user" -ForegroundColor Yellow
        Write-Host ""
        Write-Host "Shtoni këtë linjë në $pgpassFile:" -ForegroundColor Cyan
        Write-Host "  localhost:5432:*:postgres:YOUR_POSTGRES_PASSWORD" -ForegroundColor White
        Write-Host ""
        Write-Host "Ose vendosni environment variable:" -ForegroundColor Cyan
        Write-Host "  `$env:PGPASSWORD = 'YOUR_POSTGRES_PASSWORD'" -ForegroundColor White
        Write-Host ""
        
        # Provoni me environment variable
        if ($env:PGPASSWORD) {
            Write-Host "Duke përdorur PGPASSWORD environment variable..." -ForegroundColor Cyan
        } else {
            Write-Host "❌ Nuk u gjet as .pgpass entry as PGPASSWORD environment variable!" -ForegroundColor Red
            Write-Host ""
            Write-Host "Zgjidhje:" -ForegroundColor Yellow
            Write-Host "  1. Shtoni entry në .pgpass file (shih më lart)" -ForegroundColor White
            Write-Host "  2. Ose vendosni: `$env:PGPASSWORD = 'password'" -ForegroundColor White
            exit 1
        }
    }
} else {
    Write-Host "⚠ .pgpass file nuk ekziston" -ForegroundColor Yellow
    
    if ($env:PGPASSWORD) {
        Write-Host "Duke përdorur PGPASSWORD environment variable..." -ForegroundColor Cyan
    } else {
        Write-Host "❌ Nuk u gjet as .pgpass file as PGPASSWORD environment variable!" -ForegroundColor Red
        Write-Host ""
        Write-Host "Zgjidhje:" -ForegroundColor Yellow
        Write-Host "  1. Krijoni .pgpass file:" -ForegroundColor White
        Write-Host "     notepad `$env:USERPROFILE\.pgpass" -ForegroundColor Cyan
        Write-Host "     Shtoni: localhost:5432:*:postgres:YOUR_PASSWORD" -ForegroundColor White
        Write-Host "  2. Ose vendosni: `$env:PGPASSWORD = 'password'" -ForegroundColor White
        exit 1
    }
}

Write-Host ""
Write-Host "1. Krijimi i user-it $DBUSER..." -ForegroundColor Cyan
$createUserSQL = "CREATE USER $DBUSER WITH PASSWORD '$DBPASSWORD';"
$result = & $PSQL_PATH -U $PGUSER -c $createUserSQL 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "   ✓ User u krijua me sukses" -ForegroundColor Green
} elseif ($result -match "already exists" -or $result -match "duplicate") {
    Write-Host "   ✓ User ekziston tashme" -ForegroundColor Yellow
} else {
    Write-Host "   ✗ Gabim: $result" -ForegroundColor Red
    if ($result -match "password authentication") {
        Write-Host "   Problemi me autentifikim. Kontrolloni .pgpass ose PGPASSWORD" -ForegroundColor Yellow
    }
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

