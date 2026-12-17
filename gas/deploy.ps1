# Apps Script を更新する: gas/Code.gs を push し、ページがつないでいるデプロイを新バージョンにする（URLは変わらない）
# 使い方:  powershell -ExecutionPolicy Bypass -File gas\deploy.ps1
$ErrorActionPreference = 'Stop'
$gas = $PSScriptRoot
$root = Split-Path $gas -Parent
$m = Select-String -Path (Join-Path $root 'app.js') -Pattern 'macros/s/([\w-]+)/exec'
if (-not $m) { throw 'app.js に Apps Script のURLが見つかりません' }
$dep = $m.Matches[0].Groups[1].Value
$desc = "update " + (Get-Date -Format 'yyyy-MM-dd HH:mm')
Push-Location $gas
try {
  clasp push --force
  if ($LASTEXITCODE) { throw 'clasp push に失敗しました' }
  # clasp 3 は create-deployment、clasp 2 は deploy。どちらでも、ページがつないでいるデプロイ（$dep）を新しい版にする
  clasp create-deployment -i $dep -d $desc
  if ($LASTEXITCODE) {
    Write-Host 'create-deployment が使えないので clasp deploy で更新します'
    clasp deploy -i $dep -d $desc
    if ($LASTEXITCODE) { throw 'デプロイの更新に失敗しました（Apps Script のエディタの「デプロイを管理」で、ウェブアプリを新しいバージョンにしてください）' }
  }
  Write-Host '--- いまのデプロイ（ページがつないでいる ID の行の @番号 が、いま作った版です）'
  clasp list-deployments 2>$null
  if ($LASTEXITCODE) { clasp deployments }
} finally { Pop-Location }
Write-Host "更新しました（URLはそのまま）"
