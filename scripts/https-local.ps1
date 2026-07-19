$ErrorActionPreference = "Stop"
$SiteName = "pelunasan-vendor"

if (-not (Get-Command herd -ErrorAction SilentlyContinue)) {
    throw "Laravel Herd belum terpasang. Instal Herd for Windows terlebih dahulu."
}

herd link $SiteName
herd secure $SiteName
Write-Host "HTTPS lokal aktif: https://$SiteName.test" -ForegroundColor Green
