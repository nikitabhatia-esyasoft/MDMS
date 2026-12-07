
param(
    [switch]$InstallDependencies
)

$ErrorActionPreference = "Stop"

$Root = Split-Path $PSScriptRoot -Parent

function Assert-ExitCode {
    param(
        [string]$Step
    )

    if ($LASTEXITCODE -ne 0) {
        throw "$Step failed with exit code $LASTEXITCODE."
    }

    Write-Host "$Step passed." -ForegroundColor Green
}

Push-Location $Root

try {
    Write-Host "`nChecking Node.js..." -ForegroundColor Cyan

    node --version

    Assert-ExitCode "Node.js check"

    npm --version

    Assert-ExitCode "npm check"

    if ($InstallDependencies) {
        Write-Host "`nInstalling dependencies..." `
            -ForegroundColor Cyan

        npm ci

        Assert-ExitCode "Dependency installation"
    }

    Write-Host "`nRunning ESLint..." -ForegroundColor Cyan

    npm run lint

    Assert-ExitCode "ESLint"

    Write-Host "`nBuilding frontend..." -ForegroundColor Cyan

    npm run build

    Assert-ExitCode "Frontend build"

    Write-Host "`nFrontend verification completed." `
        -ForegroundColor Green
}
finally {
    Pop-Location
}
