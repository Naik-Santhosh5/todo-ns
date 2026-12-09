$ErrorActionPreference = "Stop"

$projectRef = "vnyrfiqqfumlguoznpzl"
$secureToken = Read-Host -Prompt "Paste your NEW scoped Supabase token; input is hidden" -AsSecureString
if ($secureToken.Length -eq 0) {
  $secureToken.Dispose()
  throw "No token was entered. Run this script again and paste the token at the hidden prompt."
}

$tokenPointer = [IntPtr]::Zero
try {
  $tokenPointer = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($secureToken)
  $env:SUPABASE_ACCESS_TOKEN = [System.Runtime.InteropServices.Marshal]::PtrToStringBSTR($tokenPointer)

  Write-Output "The command is pinned to staging project $projectRef. Check the Target line and migration list before confirming."
  $remoteTarget = "--remote=$projectRef"
  & npm.cmd exec supabase -- db push $remoteTarget
  if ($LASTEXITCODE -ne 0) {
    throw "Supabase migration push did not complete (exit code $LASTEXITCODE). The token has been cleared from this PowerShell session."
  }
}
finally {
  Remove-Item Env:SUPABASE_ACCESS_TOKEN -ErrorAction SilentlyContinue
  if ($tokenPointer -ne [IntPtr]::Zero) {
    [System.Runtime.InteropServices.Marshal]::ZeroFreeBSTR($tokenPointer)
  }
  $secureToken.Dispose()
}
