$ErrorActionPreference = "Continue"

Write-Host "1. Installing OpenJDK 17..."
winget install Microsoft.OpenJDK.17 -e --accept-package-agreements --accept-source-agreements

Write-Host "2. Finding Java Home..."
$javaPaths = Get-ChildItem -Path "C:\Program Files\Microsoft\jdk-17*" -Directory
if ($javaPaths) {
    $javaHome = $javaPaths[0].FullName
    [Environment]::SetEnvironmentVariable("JAVA_HOME", $javaHome, "User")
    $env:JAVA_HOME = $javaHome
    $machinePath = [Environment]::GetEnvironmentVariable("Path", "User")
    if ($machinePath -notlike "*$javaHome\bin*") {
        [Environment]::SetEnvironmentVariable("Path", "$machinePath;$javaHome\bin", "User")
        $env:Path = "$machinePath;$javaHome\bin"
    }
}

Write-Host "3. Setting up Android SDK directories..."
$androidHome = "$env:LOCALAPPDATA\Android\Sdk"
$sdkZipPath = "$env:USERPROFILE\Downloads\cmdline-tools.zip"

if (-Not (Test-Path $androidHome)) {
    New-Item -ItemType Directory -Force -Path $androidHome | Out-Null
}

if (-Not (Test-Path "$androidHome\cmdline-tools\latest\bin\sdkmanager.bat")) {
    Write-Host "Downloading Android Command Line Tools..."
    Invoke-WebRequest -Uri "https://dl.google.com/android/repository/commandlinetools-win-10406996_latest.zip" -OutFile $sdkZipPath
    
    if (-Not (Test-Path "$androidHome\cmdline-tools")) {
        New-Item -ItemType Directory -Force -Path "$androidHome\cmdline-tools" | Out-Null
    }
    Write-Host "Extracting Command Line Tools..."
    Expand-Archive -Path $sdkZipPath -DestinationPath "$androidHome\cmdline-tools" -Force
    Rename-Item -Path "$androidHome\cmdline-tools\cmdline-tools" -NewName "latest" -ErrorAction SilentlyContinue
}

Write-Host "4. Setting ANDROID_HOME..."
[Environment]::SetEnvironmentVariable("ANDROID_HOME", $androidHome, "User")
$env:ANDROID_HOME = $androidHome

$machinePath = [Environment]::GetEnvironmentVariable("Path", "User")
if ($machinePath -notlike "*$androidHome\cmdline-tools\latest\bin*") {
    $newPath = "$machinePath;$androidHome\cmdline-tools\latest\bin;$androidHome\platform-tools"
    [Environment]::SetEnvironmentVariable("Path", $newPath, "User")
    $env:Path = $newPath
}

Write-Host "5. Running sdkmanager to accept licenses and install SDK platform..."
$sdkManager = "$androidHome\cmdline-tools\latest\bin\sdkmanager.bat"

# Yes to all licenses
cmd.exe /c "echo y | $sdkManager --licenses"
cmd.exe /c "echo y | $sdkManager ""platform-tools"" ""platforms;android-34"" ""build-tools;34.0.0"""

Write-Host "Setup Completed successfully!"
