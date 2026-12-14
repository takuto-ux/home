# Apps Script を更新する: gas/Code.gs を push し、ページがつないでいるデプロイを新バージョンにする（URLは変わらない）
# 使い方:  powershell -ExecutionPolicy Bypass -File gas\deploy.ps1
$ErrorActionPreference = 'Stop'
$gas = $PSScriptRoot
$root = Split-Path $gas -Parent
$m = Select-String -Path (Join-Path $root 'app.js') -Pattern 'macros/s/([\w-]+)/exec'
if (-not $m) { throw 'app.js に Apps Script のURLが見つかりません' }
$dep = $m.Matches[0].Groups[1].Value
Push-Location $gas
try {
  clasp push --force
  if ($LASTEXITCODE) { throw 'clasp push に失敗しました' }
  clasp create-deployment -i $dep -d ("update " + (Get-Date -Format 'yyyy-MM-dd HH:mm'))
  if ($LASTEXITCODE) { throw 'デプロイの更新に失敗しました' }
} finally { Pop-Location }
Write-Host "更新しました（URLはそのまま）"
