$ErrorActionPreference = "Stop"

$secureUrl = Read-Host "Pega la External Database URL de Render (entrada oculta)" -AsSecureString
if ($secureUrl.Length -eq 0) {
    throw "No se proporcionó una URL."
}

$pointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secureUrl)
$connectionString = $null
$temporaryPrefix = Join-Path $env:TEMP ("parroquia-pg-" + [guid]::NewGuid().ToString("N"))

try {
    $connectionString = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer)
    if ($connectionString -notmatch '^postgres(ql)?://') {
        throw "La URL no parece ser una URL de PostgreSQL."
    }

    $env:PARROQUIA_DATABASE_URL = $connectionString
    $env:PARROQUIA_PG_PREFIX = $temporaryPrefix

    Write-Host "Preparando el cliente de PostgreSQL temporal..."
    & npm install --prefix $temporaryPrefix --no-save --no-audit --no-fund pg
    if ($LASTEXITCODE -ne 0) {
        throw "No se pudo preparar el cliente de PostgreSQL (código $LASTEXITCODE)."
    }

    & node (Join-Path $PSScriptRoot "apply-schema-to-render.mjs")
    if ($LASTEXITCODE -ne 0) {
        throw "Falló la aplicación del esquema (código $LASTEXITCODE)."
    }
}
finally {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer)
    $connectionString = $null
    Remove-Item Env:\PARROQUIA_DATABASE_URL -ErrorAction SilentlyContinue
    Remove-Item Env:\PARROQUIA_PG_PREFIX -ErrorAction SilentlyContinue
    if (Test-Path -LiteralPath $temporaryPrefix) {
        Remove-Item -LiteralPath $temporaryPrefix -Recurse -Force
    }
}
