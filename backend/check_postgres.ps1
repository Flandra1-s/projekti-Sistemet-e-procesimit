# Script per kontrollimin e PostgreSQL ne Windows
# Ekzekutoni: .\check_postgres.ps1

Write-Host "Kontrollimi i statusit te PostgreSQL..." -ForegroundColor Cyan
Write-Host ""

# Kerko per te gjitha services qe permbajne "postgres" ne emer
$services = Get-Service | Where-Object { $_.Name -like "*postgres*" -or $_.DisplayName -like "*postgres*" }

if ($services) {
    Write-Host "Services te gjetura:" -ForegroundColor Cyan
    $services | ForEach-Object {
        $statusColor = if ($_.Status -eq 'Running') { 'Green' } else { 'Yellow' }
        Write-Host "  - $($_.Name) ($($_.DisplayName)): $($_.Status)" -ForegroundColor $statusColor
    }
    Write-Host ""
    
    $running = $services | Where-Object { $_.Status -eq 'Running' }
    
    if ($running) {
        Write-Host "PostgreSQL eshte i startuar!" -ForegroundColor Green
        Write-Host "  Service: $($running.Name)" -ForegroundColor Green
        exit 0
    } else {
        Write-Host "PostgreSQL nuk eshte i startuar!" -ForegroundColor Red
        Write-Host ""
        Write-Host "Per te startuar PostgreSQL, perdorni nje nga komandat e meposhtme:" -ForegroundColor Cyan
        $services | ForEach-Object {
            Write-Host "  net start $($_.Name)" -ForegroundColor White
        }
        Write-Host ""
        Write-Host "Ose nepermjet Services Manager:" -ForegroundColor Cyan
        Write-Host "  1. Shtypni Win+R" -ForegroundColor White
        Write-Host "  2. Shkruani 'services.msc' dhe shtypni Enter" -ForegroundColor White
        Write-Host "  3. Gjeni PostgreSQL service dhe klikoni 'Start'" -ForegroundColor White
        exit 1
    }
} else {
    Write-Host "Nuk u gjeten PostgreSQL services!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Kjo do te thote qe PostgreSQL nuk eshte i instaluar ose service-i ka emer tjeter." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Per te instaluar PostgreSQL:" -ForegroundColor Cyan
    Write-Host "  1. Shkarkoni nga: https://www.postgresql.org/download/windows/" -ForegroundColor White
    Write-Host "  2. Instaloni PostgreSQL dhe sigurohuni qe 'Install as Windows Service' eshte i zgjedhur" -ForegroundColor White
    Write-Host ""
    Write-Host "Ose kontrolloni manualisht te gjitha services ne PowerShell" -ForegroundColor Cyan
    exit 1
}
