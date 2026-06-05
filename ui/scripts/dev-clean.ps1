# Next.js dev 캐시·포트 정리 후 재시작 (흰 화면/500 방지)
$ports = 3000, 3001, 3002, 3003, 3004
foreach ($port in $ports) {
  Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue |
    Select-Object -ExpandProperty OwningProcess -Unique |
    ForEach-Object {
      Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue
    }
}

$uiRoot = Split-Path $PSScriptRoot -Parent
$nextDir = Join-Path $uiRoot ".next"
if (Test-Path $nextDir) {
  Remove-Item -Recurse -Force $nextDir
  Write-Host "Removed $nextDir"
}

Set-Location $uiRoot
npm run dev
