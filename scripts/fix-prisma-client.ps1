# Script para regenerar el cliente de Prisma cuando está bloqueado
# Uso: .\scripts\fix-prisma-client.ps1

Write-Host "Cerrando procesos de Node.js..." -ForegroundColor Yellow
Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue

Write-Host "Eliminando cliente Prisma bloqueado..." -ForegroundColor Yellow
Remove-Item -Recurse -Force .\node_modules\.prisma\client -ErrorAction SilentlyContinue

Write-Host "Generando cliente Prisma..." -ForegroundColor Green
npx prisma generate

if ($LASTEXITCODE -eq 0) {
    Write-Host "Cliente Prisma generado exitosamente!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Ahora puedes ejecutar:" -ForegroundColor Cyan
    Write-Host "  npx prisma migrate dev --name add_categoria_marca_meta" -ForegroundColor White
    Write-Host "  npm run dev" -ForegroundColor White
} else {
    Write-Host "Error al generar cliente Prisma" -ForegroundColor Red
    exit 1
}
