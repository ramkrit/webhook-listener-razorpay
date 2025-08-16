param(
    [Parameter(Mandatory = $true)]
    [string]$FilePath
)

# Load environment secret (default = test_secret)
$secret = $env:SHARED_SECRET
if ([string]::IsNullOrEmpty($secret)) {
    $secret = "test_secret"
}

# Validate file
if (-not (Test-Path $FilePath)) {
    Write-Error "File not found: $FilePath"
    exit 1
}

# Read raw file bytes
$body = Get-Content -Raw -Encoding Byte $FilePath

# Compute HMAC-SHA256
$hmac = New-Object System.Security.Cryptography.HMACSHA256
$hmac.Key = [Text.Encoding]::UTF8.GetBytes($secret)
$hashBytes = $hmac.ComputeHash($body)

# Convert to lowercase hex
$signature = -join ($hashBytes | ForEach-Object { $_.ToString("x2") })

Write-Output $signature
