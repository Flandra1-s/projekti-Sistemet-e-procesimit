# Udhëzime Setup - Pa Password Prompt

## Metoda 1: Me Environment Variable (Më e lehtë)

### Hapi 1: Vendosni password-in si environment variable

```powershell
$env:PGPASSWORD = "YOUR_POSTGRES_PASSWORD"
```

**Shënim:** Zëvendësoni `YOUR_POSTGRES_PASSWORD` me password-in tuaj të postgres user.

### Hapi 2: Ekzekutoni setup script

```powershell
cd backend
.\setup_database_no_prompt.ps1
```

**Ose në një linjë:**
```powershell
cd backend
$env:PGPASSWORD = "YOUR_POSTGRES_PASSWORD"; .\setup_database_no_prompt.ps1
```

---

## Metoda 2: Me .pgpass File (Rekomandohet për përdorim afatgjatë)

### Hapi 1: Krijoni ose përditësoni .pgpass file

```powershell
notepad "$env:USERPROFILE\.pgpass"
```

**Shtoni këtë linjë** (nëse file-i ekziston tashmë, shtoni në fund):
```
localhost:5432:*:postgres:YOUR_POSTGRES_PASSWORD
```

**File-i i plotë duhet të duket kështu:**
```
localhost:5432:coffee_db:coffee_user:CoffeePass123!
localhost:5432:*:postgres:YOUR_POSTGRES_PASSWORD
```

### Hapi 2: Ekzekutoni setup script

```powershell
cd backend
.\setup_database_no_prompt.ps1
```

---

## Metoda 3: Me File të Thjeshtë (Nëse terminali nuk funksionon)

### Hapi 1: Krijoni file `postgres_password.txt` në `backend/`

```powershell
cd backend
notepad postgres_password.txt
```

Shkruani vetëm password-in e postgres (pa hapësira, pa quotes):
```
YOUR_POSTGRES_PASSWORD
```

Ruajeni file-in.

### Hapi 2: Ekzekutoni script-in që lexon nga file

```powershell
cd backend
$env:PGPASSWORD = Get-Content postgres_password.txt -Raw; .\setup_database_no_prompt.ps1
```

**Pastaj fshini file-in për siguri:**
```powershell
Remove-Item postgres_password.txt
```

---

## Verifikimi

Pas setup-it, verifikoni:

```powershell
# Test psql (duhet të funksionojë pa password prompt)
"C:\Program Files\PostgreSQL\18\bin\psql.exe" -U coffee_user -d coffee_db -c "SELECT version();"

# Test Alembic
cd backend
venv\Scripts\activate
alembic upgrade head
```

---

## Troubleshooting

### Problem: "password authentication failed"

**Zgjidhje:**
1. Verifikoni që password-i është i saktë
2. Kontrolloni .pgpass file format
3. Verifikoni që PostgreSQL është i startuar

### Problem: "module not found" kur ekzekutoni alembic

**Zgjidhje:**
```powershell
cd backend
venv\Scripts\activate
alembic upgrade head
```

### Problem: Terminali nuk lejon input

**Zgjidhje:** Përdorni Metodën 1 (Environment Variable) ose Metodën 3 (File)

