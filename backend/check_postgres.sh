#!/bin/bash
# Script për kontrollimin e PostgreSQL në Linux/macOS
# Ekzekutoni: chmod +x check_postgres.sh && ./check_postgres.sh

echo "Kontrollimi i statusit të PostgreSQL..."

# Linux
if command -v systemctl &> /dev/null; then
    if systemctl is-active --quiet postgresql; then
        echo "✓ PostgreSQL është i startuar!"
        systemctl status postgresql --no-pager -l | head -n 3
        exit 0
    else
        echo "✗ PostgreSQL nuk është i startuar!"
        echo ""
        echo "Për të startuar PostgreSQL:"
        echo "  sudo systemctl start postgresql"
        exit 1
    fi
# macOS
elif command -v brew &> /dev/null; then
    if brew services list | grep postgresql | grep -q "started"; then
        echo "✓ PostgreSQL është i startuar!"
        brew services list | grep postgresql
        exit 0
    else
        echo "✗ PostgreSQL nuk është i startuar!"
        echo ""
        echo "Për të startuar PostgreSQL:"
        echo "  brew services start postgresql"
        exit 1
    fi
else
    echo "✗ Nuk u gjet sistem për kontrollimin e PostgreSQL!"
    echo "  Sigurohuni që PostgreSQL është i instaluar."
    exit 1
fi

