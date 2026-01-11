# Script per te rregulluar te gjitha problemet e database
# Ekzekutoni: .\fix_all.ps1

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Rregullimi i Database Connection" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$PSQL_PATH = "C:\Program Files\PostgreSQL\18\bin\psql.exe"
$PGUSER = "postgres"
$DBUSER = "coffee_user"
$DBPASSWORD = "CoffeePass123!"
$DBNAME = "coffee_db"

if (-not (Test-Path $PSQL_PATH)) {
    Write-Host "ERROR: psql.exe nuk u gjet ne: $PSQL_PATH" -ForegroundColor Red
    exit 1
}

# Step 1: Test postgres connection
Write-Host "1. Testimi i lidhjes me postgres..." -ForegroundColor Cyan
Write-Host "   Nese keni .pgpass file per postgres, do te funksionoje automatikisht" -ForegroundColor Gray
Write-Host "   Ose vendosni PGPASSWORD environment variable:" -ForegroundColor Gray
Write-Host "   `$env:PGPASSWORD = 'password-i-i-postgres'" -ForegroundColor Gray
Write-Host ""
$testPostgres = & $PSQL_PATH -U $PGUSER -c "SELECT 1;" 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "   ERROR: Nuk mund te lidhemi me postgres user!" -ForegroundColor Red
    Write-Host "   Sigurohuni qe PostgreSQL eshte i startuar" -ForegroundColor Yellow
    Write-Host "   Ose ekzekutoni manualisht komandat SQL nga setup_database.sql" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "   Komanda manuale:" -ForegroundColor Cyan
    Write-Host "   psql -U postgres -f setup_database.sql" -ForegroundColor White
    exit 1
}
Write-Host "   OK: Lidhja me postgres funksionon" -ForegroundColor Green

# Step 2: Create or update coffee_user
Write-Host ""
Write-Host "2. Krijimi/Perditesimi i coffee_user..." -ForegroundColor Cyan
$userExists = & $PSQL_PATH -U $PGUSER -t -c "SELECT 1 FROM pg_user WHERE usename='$DBUSER';" 2>&1
if ($userExists -match "1") {
    Write-Host "   User ekziston - duke perditesuar password..." -ForegroundColor Yellow
    & $PSQL_PATH -U $PGUSER -c "ALTER USER $DBUSER WITH PASSWORD '$DBPASSWORD';" 2>&1 | Out-Null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "   OK: Password u perditesua" -ForegroundColor Green
    } else {
        Write-Host "   ERROR: Nuk mund te perditesohet password" -ForegroundColor Red
    }
} else {
    Write-Host "   User nuk ekziston - duke krijuar..." -ForegroundColor Yellow
    & $PSQL_PATH -U $PGUSER -c "CREATE USER $DBUSER WITH PASSWORD '$DBPASSWORD';" 2>&1 | Out-Null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "   OK: User u krijua" -ForegroundColor Green
    } else {
        Write-Host "   ERROR: Nuk mund te krijohet user" -ForegroundColor Red
    }
}

# Step 3: Create database
Write-Host ""
Write-Host "3. Krijimi i database coffee_db..." -ForegroundColor Cyan
$dbExists = & $PSQL_PATH -U $PGUSER -t -c "SELECT 1 FROM pg_database WHERE datname='$DBNAME';" 2>&1
if ($dbExists -match "1") {
    Write-Host "   Database ekziston" -ForegroundColor Yellow
} else {
    & $PSQL_PATH -U $PGUSER -c "CREATE DATABASE $DBNAME OWNER $DBUSER;" 2>&1 | Out-Null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "   OK: Database u krijua" -ForegroundColor Green
    } else {
        Write-Host "   ERROR: Nuk mund te krijohet database" -ForegroundColor Red
    }
}

# Step 4: Grant privileges
Write-Host ""
Write-Host "4. Dhania e privilegjeve..." -ForegroundColor Cyan
& $PSQL_PATH -U $PGUSER -d $DBNAME -c "GRANT ALL PRIVILEGES ON DATABASE $DBNAME TO $DBUSER;" 2>&1 | Out-Null
& $PSQL_PATH -U $PGUSER -d $DBNAME -c "GRANT ALL ON SCHEMA public TO $DBUSER;" 2>&1 | Out-Null
Write-Host "   OK: Privilegjet u dhan" -ForegroundColor Green

# Step 5: Test connection with coffee_user
Write-Host ""
Write-Host "5. Testimi i lidhjes me coffee_user..." -ForegroundColor Cyan
$testCoffee = & $PSQL_PATH -U $DBUSER -d $DBNAME -c "SELECT version();" 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "   OK: Lidhja me coffee_user funksionon!" -ForegroundColor Green
} else {
    Write-Host "   ERROR: Lidhja deshtoi" -ForegroundColor Red
    Write-Host "   Gabim: $testCoffee" -ForegroundColor Yellow
}

# Step 6: Update .pgpass
Write-Host ""
Write-Host "6. Perditesimi i .pgpass file..." -ForegroundColor Cyan
$pgpassFile = "$env:USERPROFILE\.pgpass"
$pgpassEntry = "localhost:5432:coffee_db:coffee_user:$DBPASSWORD"

if (Test-Path $pgpassFile) {
    $content = Get-Content $pgpassFile
    $hasEntry = $content | Where-Object { $_ -match "localhost:5432:coffee_db:coffee_user:" }
    if ($hasEntry) {
        # Replace existing entry
        $newContent = $content | ForEach-Object {
            if ($_ -match "localhost:5432:coffee_db:coffee_user:") {
                $pgpassEntry
            } else {
                $_
            }
        }
        $newContent | Out-File -FilePath $pgpassFile -Encoding ASCII -NoNewline
        Write-Host "   OK: .pgpass u perditesua" -ForegroundColor Green
    } else {
        # Add new entry
        Add-Content -Path $pgpassFile -Value $pgpassEntry -NoNewline
        Write-Host "   OK: Entry u shtua ne .pgpass" -ForegroundColor Green
    }
} else {
    $pgpassEntry | Out-File -FilePath $pgpassFile -Encoding ASCII -NoNewline
    Write-Host "   OK: .pgpass file u krijua" -ForegroundColor Green
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Rregullimi u kompletuar!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Tani restartoni backend server:" -ForegroundColor Cyan
Write-Host "  Ctrl+C (per te ndaluar)" -ForegroundColor White
Write-Host "  uvicorn app.main:app --reload --port 8000" -ForegroundColor White
Write-Host ""

