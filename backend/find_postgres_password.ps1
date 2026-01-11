# Script per te gjetur ose kontrolluar password-in e PostgreSQL
# Ekzekutoni: .\find_postgres_password.ps1

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Kontrollimi i Password-it te PostgreSQL" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Path to psql
$PSQL_PATH = "C:\Program Files\PostgreSQL\18\bin\psql.exe"

if (-not (Test-Path $PSQL_PATH)) {
    Write-Host "ERROR: psql.exe nuk u gjet ne: $PSQL_PATH" -ForegroundColor Red
    exit 1
}

Write-Host "1. Kontrollimi i .pgpass file..." -ForegroundColor Cyan
$pgpassFile = "$env:USERPROFILE\.pgpass"

if (Test-Path $pgpassFile) {
    Write-Host "   .pgpass file ekziston: $pgpassFile" -ForegroundColor Green
    Write-Host ""
    Write-Host "   Permbajtja:" -ForegroundColor Cyan
    $content = Get-Content $pgpassFile
    foreach ($line in $content) {
        if ($line -match "localhost:5432:.*:postgres:(.+)") {
            $password = $matches[1]
            Write-Host "   - Postgres user password: $password" -ForegroundColor Green
        } elseif ($line -match "localhost:5432:.*:coffee_user:(.+)") {
            $password = $matches[1]
            Write-Host "   - Coffee_user password: $password" -ForegroundColor Green
        } else {
            Write-Host "   - $line" -ForegroundColor White
        }
    }
} else {
    Write-Host "   .pgpass file nuk ekziston" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "2. Kontrollimi i PGPASSWORD environment variable..." -ForegroundColor Cyan
if ($env:PGPASSWORD) {
    Write-Host "   PGPASSWORD eshte vendosur: $env:PGPASSWORD" -ForegroundColor Green
} else {
    Write-Host "   PGPASSWORD nuk eshte vendosur" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "3. Informacione per te gjetur password-in:" -ForegroundColor Cyan
Write-Host ""
Write-Host "   A) Nese e keni harruar password-in qe vendoset gjate instalimit:" -ForegroundColor White
Write-Host "      - Password-i zakonisht vendoset gjate instalimit te PostgreSQL" -ForegroundColor Gray
Write-Host "      - Kontrolloni dokumentacionin ose notes qe keni mbajtur" -ForegroundColor Gray
Write-Host ""
Write-Host "   B) Nese keni .pgpass file:" -ForegroundColor White
Write-Host "      - Hapni: notepad `$env:USERPROFILE\.pgpass" -ForegroundColor Cyan
Write-Host "      - Gjeni linjen qe fillon me: localhost:5432:*:postgres:" -ForegroundColor Gray
Write-Host "      - Password-i eshte pas dy pikave te fundit" -ForegroundColor Gray
Write-Host ""
Write-Host "   C) Nese nuk e mbani mend, mund ta ndryshoni:" -ForegroundColor White
Write-Host "      - Lidhuni me Windows Authentication (nese eshte e mundur)" -ForegroundColor Gray
Write-Host "      - Ose perdorni pgAdmin dhe kontrolloni settings" -ForegroundColor Gray
Write-Host ""
Write-Host "   D) Per te ndryshuar password-in:" -ForegroundColor White
Write-Host "      - Lidhuni me psql: psql -U postgres" -ForegroundColor Cyan
Write-Host "      - Ekzekutoni: ALTER USER postgres WITH PASSWORD 'new_password';" -ForegroundColor Cyan
Write-Host "      - Pastaj perditsojeni .pgpass file" -ForegroundColor Gray

Write-Host ""
Write-Host "4. Testimi i lidhjes..." -ForegroundColor Cyan
Write-Host "   Duke u perpiqur te lidhemi me PostgreSQL..." -ForegroundColor Gray

# Provo te lidhesh pa password (nese .pgpass ekziston)
if (Test-Path $pgpassFile) {
    $testResult = & $PSQL_PATH -U postgres -c "SELECT version();" 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "   Lidhja funksionon! Password-i eshte i sakte." -ForegroundColor Green
    } else {
        Write-Host "   Lidhja deshtoi. Password-i mund te jete i pasakte." -ForegroundColor Red
        Write-Host "   Gabim: $testResult" -ForegroundColor Yellow
    }
} else {
    Write-Host "   Nuk mund te testohet pa .pgpass file ose PGPASSWORD" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
