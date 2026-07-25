# FlytBase BDR Agent - Quick Deploy Script
# Run this after installing Node.js

Write-Host "=== FlytBase BDR Agent Deploy ===" -ForegroundColor Cyan

# Step 1: Install dependencies
Write-Host "`n[1/4] Installing dependencies..." -ForegroundColor Yellow
npm install

# Step 2: Test server starts
Write-Host "`n[2/4] Testing server..." -ForegroundColor Yellow
$job = Start-Job { cd "R:\Flytbase Hackathon"; node server.js }
Start-Sleep 3
$result = Invoke-WebRequest -Uri "http://localhost:3000/api/health" -UseBasicParsing -ErrorAction SilentlyContinue
if ($result.StatusCode -eq 200) {
    Write-Host "Server OK!" -ForegroundColor Green
} else {
    Write-Host "Server may need a moment - check http://localhost:3000" -ForegroundColor Yellow
}
Stop-Job $job; Remove-Job $job

# Step 3: Git init and push
Write-Host "`n[3/4] Setting up Git..." -ForegroundColor Yellow
git init
git add .
git commit -m "FlytBase BDR Agent - Hackathon Submission"

Write-Host "`n[4/4] DONE!" -ForegroundColor Green
Write-Host "Next: Create repo on GitHub, then run:" -ForegroundColor Cyan
Write-Host "  git remote add origin https://github.com/YOUR_USERNAME/flytbase-bdr-agent.git" -ForegroundColor White
Write-Host "  git push -u origin main" -ForegroundColor White
Write-Host "`nThen deploy to Render.com:" -ForegroundColor Cyan
Write-Host "  1. Go to https://render.com" -ForegroundColor White
Write-Host "  2. New Web Service -> Connect GitHub repo" -ForegroundColor White
Write-Host "  3. Build: npm install | Start: node server.js" -ForegroundColor White
Write-Host "  4. Deploy! You get a live URL like: https://flytbase-bdr-agent.onrender.com" -ForegroundColor White
