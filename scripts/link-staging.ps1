$ErrorActionPreference = "Stop"

$projectRef = "vnyrfiqqfumlguoznpzl"
$secureToken = Read-Host -Prompt "Paste the NEW scoped Supabase token; input is hidden" -AsSecureString
if ($secureToken.Length -eq 0) {
  $secureToken.Dispose()
  throw "No token was entered. Run this script again and paste the token at the hidden prompt."
}

$tokenPointer = [IntPtr]::Zero
try {
  $tokenPointer = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($secureToken)
  $env:SUPABASE_ACCESS_TOKEN = [System.Runtime.InteropServices.Marshal]::PtrToStringBSTR($tokenPointer)

  & npm.cmd exec supabase -- link --project-ref $projectRef
  if ($LASTEXITCODE -ne 0) {
    throw "Supabase link failed with exit code $LASTEXITCODE. The access token has been cleared from this PowerShell session."
  }
}
finally {
  Remove-Item Env:SUPABASE_ACCESS_TOKEN -ErrorAction SilentlyContinue
  if ($tokenPointer -ne [IntPtr]::Zero) {
    [System.Runtime.InteropServices.Marshal]::ZeroFreeBSTR($tokenPointer)
  }
  $secureToken.Dispose()
}

Write-Output "Staging project linked. No migrations were applied."
