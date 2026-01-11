# Script i thjeshte per te rregulluar database connection
# Ekzekutoni: .\fix_database_simple.ps1

$PSQL = "C:\Program Files\PostgreSQL\18\bin\psql.exe"
$PGUSER = "postgres"
$DBUSER = "coffee_user"
$DBPASS = "CoffeePass123!"
$DBNAME = "coffee_db"

Write-Host "Rregullimi i database..." -ForegroundColor Cyan

# Krijoni ose perditsojeni user
Write-Host "Krijimi i user..." -ForegroundColor Yellow
& $PSQL -U $PGUSER -c "DO `$`$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_user WHERE usename='$DBUSER') THEN CREATE USER $DBUSER WITH PASSWORD '$DBPASS'; ELSE ALTER USER $DBUSER WITH PASSWORD '$DBPASS'; END IF; END `$`$;" 2>&1 | Out-Null

# Krijoni database
Write-Host "Krijimi i database..." -ForegroundColor Yellow
& $PSQL -U $PGUSER -c "SELECT 1 FROM pg_database WHERE datname='$DBNAME'" 2>&1 | Out-Null
if ($LASTEXITCODE -ne 0) {
    & $PSQL -U $PGUSER -c "CREATE DATABASE $DBNAME OWNER $DBUSER;" 2>&1 | Out-Null
}

# Privilegje
Write-Host "Dhania e privilegjeve..." -ForegroundColor Yellow
& $PSQL -U $PGUSER -d $DBNAME -c "GRANT ALL PRIVILEGES ON DATABASE $DBNAME TO $DBUSER; GRANT ALL ON SCHEMA public TO $DBUSER;" 2>&1 | Out-Null

# .pgpass
Write-Host "Perditesimi i .pgpass..." -ForegroundColor Yellow
$pgpass = "$env:USERPROFILE\.pgpass"
"localhost:5432:coffee_db:coffee_user:CoffeePass123!" | Out-File -FilePath $pgpass -Encoding ASCII -NoNewline

Write-Host "OK: Database u rregullua!" -ForegroundColor Green

