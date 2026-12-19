$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot

# Ensure required runtime static folders exist
foreach ($sub in @('db_backups', 'bundles', 'images\thumbs', 'images\uploaded', 'files\exportimport')) {
    New-Item -ItemType Directory -Force -Path (Join-Path $PSScriptRoot "src\Presentation\Nop.Web\wwwroot\$sub") | Out-Null
}

# Ensure Ollama is reachable for local AI Script Architect
try {
    $null = Invoke-RestMethod -Uri 'http://127.0.0.1:11434/api/tags' -TimeoutSec 2
    Write-Host '[AI] Ollama local LLM service is running.' -ForegroundColor Cyan
} catch {
    $ollamaCmd = Get-Command ollama -ErrorAction SilentlyContinue
    if ($ollamaCmd) {
        Write-Host '[AI] Starting local Ollama service...' -ForegroundColor Yellow
        Start-Process -FilePath $ollamaCmd.Source -ArgumentList 'serve' -WindowStyle Hidden
        Start-Sleep -Seconds 2
    } else {
        Write-Host '[AI] Ollama not found; Smart Catalog fallback will be used.' -ForegroundColor Yellow
    }
}

$env:Logging__LogLevel__Default = 'Warning'
Write-Host ''
Write-Host '================================================================' -ForegroundColor DarkCyan
Write-Host '  CodeVault | Ready-Made Website Scripts Marketplace' -ForegroundColor Cyan
Write-Host '================================================================' -ForegroundColor DarkCyan
Write-Host '  Storefront:          http://localhost:5095' -ForegroundColor White
Write-Host '  All 60 Scripts:      http://localhost:5095/scripts' -ForegroundColor White
Write-Host '  AI Script Architect: http://localhost:5095/ai-architect' -ForegroundColor Green
Write-Host '  Admin Panel:         http://localhost:5095/admin' -ForegroundColor Yellow
Write-Host '  Presentation Slides: http://localhost:5095/codevault/presentation' -ForegroundColor Magenta
Write-Host '  Sample PDF Invoice:  http://localhost:5095/codevault/sample-invoice' -ForegroundColor Gray
Write-Host '  Vouchers:            VAULT15 (15% off) | DEV10 ($10 off) | PRO25 (25% off SaaS)' -ForegroundColor Cyan
Write-Host '================================================================' -ForegroundColor DarkCyan
Write-Host ''

dotnet run --no-build --project src/Presentation/Nop.Web/Nop.Web.csproj --no-launch-profile --urls http://localhost:5095
