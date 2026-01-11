# Script që përdor environment variable për password
# Ekzekutoni: .\setup_with_env.ps1
# Ose: $env:PGPASSWORD='password'; .\setup_with_env.ps1

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Setup me Environment Variable" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Kontrollo nëse PGPASSWORD është vendosur
if (-not $env:PGPASSWORD) {
    Write-Host "PGPASSWORD environment variable nuk është vendosur!" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Vendosni password-in e postgres user:" -ForegroundColor Cyan
    Write-Host "  `$env:PGPASSWORD = 'YOUR_POSTGRES_PASSWORD'" -ForegroundColor White
    Write-Host ""
    Write-Host "Pastaj ekzekutoni përsëri:" -ForegroundColor Cyan
    Write-Host "  .\setup_with_env.ps1" -ForegroundColor White
    Write-Host ""
    Write-Host "Ose në një linjë:" -ForegroundColor Cyan
    Write-Host "  `$env:PGPASSWORD='password'; .\setup_with_env.ps1" -ForegroundColor White
    exit 1
}

Write-Host "✓ PGPASSWORD environment variable është vendosur" -ForegroundColor Green
Write-Host ""

# Ekzekutoni setup script
& "$PSScriptRoot\setup_database_no_prompt.ps1"

# Pastro environment variable pas përdorimit (opsional)
Write-Host ""
Write-Host "Shënim: PGPASSWORD u pastrua nga environment" -ForegroundColor Gray
Remove-Item Env:\PGPASSWORD -ErrorAction SilentlyContinue

