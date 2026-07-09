Set-Location (Join-Path $PSScriptRoot "..")

docker build -t prelegal .
if ($LASTEXITCODE -ne 0) { throw "docker build failed" }

docker rm -f prelegal-app | Out-Null

docker run -d --name prelegal-app -p 8000:8000 --env-file .env prelegal
if ($LASTEXITCODE -ne 0) { throw "docker run failed" }

Write-Host "Prelegal is running at http://localhost:8000"
