# Script per te verifikuar dhe rregulluar database connection
# Ekzekutoni: .\fix_database_connection.ps1

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Verifikimi i Database Connection" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$PSQL_PATH = "C:\Program Files\PostgreSQL\18\bin\psql.exe"

if (-not (Test-Path $PSQL_PATH)) {
    Write-Host "ERROR: psql.exe nuk u gjet" -ForegroundColor Red
    exit 1
}

# Test connection me postgres user
Write-Host "1. Testimi i lidhjes me postgres user..." -ForegroundColor Cyan
$testPostgres = & $PSQL_PATH -U postgres -c "SELECT version();" 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "   Lidhja me postgres user funksionon" -ForegroundColor Green
} else {
    Write-Host "   Lidhja me postgres user deshtoi" -ForegroundColor Red
    Write-Host "   Gabim: $testPostgres" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "   Zgjidhje:" -ForegroundColor Cyan
    Write-Host "   - Verifikoni qe PostgreSQL eshte i startuar" -ForegroundColor White
    Write-Host "   - Kontrolloni password-in e postgres user" -ForegroundColor White
    exit 1
}

Write-Host ""
Write-Host "2. Kontrollimi i coffee_user..." -ForegroundColor Cyan

# Kontrollo nese coffee_user ekziston
$checkUser = & $PSQL_PATH -U postgres -c "SELECT 1 FROM pg_user WHERE usename='coffee_user';" 2>&1
if ($LASTEXITCODE -eq 0) {
    $userExists = $checkUser | Select-String -Pattern "1"
    if ($userExists) {
        Write-Host "   coffee_user ekziston" -ForegroundColor Green
    } else {
        Write-Host "   coffee_user nuk ekziston - duhet te krijohet" -ForegroundColor Yellow
        Write-Host ""
        Write-Host "   Duke krijuar coffee_user..." -ForegroundColor Cyan
        & $PSQL_PATH -U postgres -c "CREATE USER coffee_user WITH PASSWORD 'CoffeePass123!';" 2>&1 | Out-Null
        if ($LASTEXITCODE -eq 0) {
            Write-Host "   coffee_user u krijua me sukses" -ForegroundColor Green
        } else {
            Write-Host "   Gabim ne krijimin e user-it" -ForegroundColor Red
        }
    }
} else {
    Write-Host "   Nuk mund te kontrollohet user-i" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "3. Kontrollimi i database coffee_db..." -ForegroundColor Cyan
$checkDb = & $PSQL_PATH -U postgres -c "SELECT 1 FROM pg_database WHERE datname='coffee_db';" 2>&1
if ($LASTEXITCODE -eq 0) {
    $dbExists = $checkDb | Select-String -Pattern "1"
    if ($dbExists) {
        Write-Host "   coffee_db ekziston" -ForegroundColor Green
    } else {
        Write-Host "   coffee_db nuk ekziston - duhet te krijohet" -ForegroundColor Yellow
        Write-Host ""
        Write-Host "   Duke krijuar coffee_db..." -ForegroundColor Cyan
        & $PSQL_PATH -U postgres -c "CREATE DATABASE coffee_db OWNER coffee_user;" 2>&1 | Out-Null
        if ($LASTEXITCODE -eq 0) {
            Write-Host "   coffee_db u krijua me sukses" -ForegroundColor Green
        }
    }
}

Write-Host ""
Write-Host "4. Testimi i lidhjes me coffee_user..." -ForegroundColor Cyan
$testCoffee = & $PSQL_PATH -U coffee_user -d coffee_db -c "SELECT version();" 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "   Lidhja me coffee_user funksionon!" -ForegroundColor Green
} else {
    Write-Host "   Lidhja me coffee_user deshtoi" -ForegroundColor Red
    Write-Host "   Gabim: $testCoffee" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "   Zgjidhje:" -ForegroundColor Cyan
    Write-Host "   - Ndryshoni password-in e coffee_user:" -ForegroundColor White
    Write-Host "     psql -U postgres -c \"ALTER USER coffee_user WITH PASSWORD 'CoffeePass123!';\"" -ForegroundColor Gray
    Write-Host "   - Ose perditsojeni connection string në config.py" -ForegroundColor White
}

Write-Host ""
Write-Host "5. Verifikimi i .pgpass file..." -ForegroundColor Cyan
$pgpassFile = "$env:USERPROFILE\.pgpass"
if (Test-Path $pgpassFile) {
    $content = Get-Content $pgpassFile
    $hasCoffeeUser = $content | Where-Object { $_ -match "coffee_user:CoffeePass123!" }
    if ($hasCoffeeUser) {
        Write-Host "   .pgpass file ka entry për coffee_user" -ForegroundColor Green
    } else {
        Write-Host "   .pgpass file nuk ka entry për coffee_user" -ForegroundColor Yellow
        Write-Host "   Duke shtuar entry..." -ForegroundColor Cyan
        Add-Content -Path $pgpassFile -Value "localhost:5432:coffee_db:coffee_user:CoffeePass123!"
        Write-Host "   Entry u shtua" -ForegroundColor Green
    }
} else {
    Write-Host "   .pgpass file nuk ekziston - duke krijuar..." -ForegroundColor Yellow
    "localhost:5432:coffee_db:coffee_user:CoffeePass123!" | Out-File -FilePath $pgpassFile -Encoding ASCII -NoNewline
    Write-Host "   .pgpass file u krijua" -ForegroundColor Green
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Verifikimi u kompletuar!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan

