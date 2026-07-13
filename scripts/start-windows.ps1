Set-Location (Join-Path $PSScriptRoot "..")

podman info *> $null
if ($LASTEXITCODE -ne 0) {
    Write-Host "Cannot connect to Podman."
    Write-Host "Try:"
    Write-Host "  podman machine start"
    Write-Host "If no Podman machine exists or WSL has no distributions, run:"
    Write-Host "  podman machine init"
    Write-Host "  podman machine start"
    throw "podman is not running"
}

podman build --pull=newer -t prelegal .
if ($LASTEXITCODE -ne 0) { throw "podman build failed" }

podman rm -f prelegal-app | Out-Null

podman volume create prelegal-data | Out-Null

podman run -d --name prelegal-app -p 8000:8000 --env-file .env -v prelegal-data:/data prelegal
if ($LASTEXITCODE -ne 0) { throw "podman run failed" }

Write-Host "Prelegal is running at http://localhost:8000"
