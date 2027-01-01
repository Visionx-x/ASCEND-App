# Run from anywhere: powershell -ExecutionPolicy Bypass -File build.ps1
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

$java = @(
    "$env:ProgramFiles\Android\Android Studio\jbr",
    "$env:LOCALAPPDATA\Programs\Android Studio\jbr"
) | Where-Object { Test-Path "$_\bin\jlink.exe" } | Select-Object -First 1
if (-not $java) { throw "Android Studio's Java was not found. Install Android Studio or JDK 21." }
$env:JAVA_HOME = $java
Write-Host "Using Java: $java"

npm run build
if ($LASTEXITCODE -ne 0) { throw "Web build failed" }

npx cap sync android
if ($LASTEXITCODE -ne 0) { throw "Capacitor sync failed" }

"sdk.dir=$($env:LOCALAPPDATA.Replace('\','/'))/Android/Sdk" | Set-Content android\local.properties -Encoding ascii

Set-Location android
.\gradlew.bat --stop
.\gradlew.bat assembleDebug "-Dorg.gradle.java.home=$($java.Replace('\','/'))"
$code = $LASTEXITCODE
Set-Location ..
if ($code -ne 0) { throw "APK build failed" }

Write-Host "BUILD SUCCESSFUL" -ForegroundColor Green
Write-Host "APK: android\app\build\outputs\apk\debug\app-debug.apk"
