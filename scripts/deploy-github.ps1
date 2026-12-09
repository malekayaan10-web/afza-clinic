$ErrorActionPreference = 'Stop'

$repoRoot = Split-Path $PSScriptRoot -Parent
Set-Location $repoRoot

if (-not (Get-Command gh -ErrorAction SilentlyContinue)) {
  throw 'GitHub CLI (gh) is not installed yet.'
}

$auth = gh auth status 2>&1
if ($LASTEXITCODE -ne 0) {
  throw "Not logged in to GitHub. Run: gh auth login --device-code"
}

$remote = git remote get-url origin 2>$null
if (-not $remote) {
  Write-Host 'Creating GitHub repo and pushing code...'
  gh repo create afza-clinic --public --source=. --remote=origin --push
} else {
  Write-Host 'Repo already linked. Pushing latest commit...'
  git push -u origin main
}

$url = gh repo view --json url -q .url
Write-Host ""
Write-Host "✅ Code is on GitHub: $url"
Write-Host "Next: use this repo in Render and Vercel (see DEPLOY.md)."
