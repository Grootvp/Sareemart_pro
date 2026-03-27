$ErrorActionPreference = "Continue"
$ProgressPreference = "SilentlyContinue"

Write-Host "1. Installing Java 17..."
winget install EclipseAdoptium.Temurin.17.JDK -e --accept-package-agreements --accept-source-agreements --silent

Write-Host "2. Finding Java Home..."
$javaPaths = Get-ChildItem -Path "C:\Program Files\Eclipse Adoptium\jdk-17*" -Directory
if ($javaPaths) {
    $javaHome = $javaPaths[0].FullName
    [Environment]::SetEnvironmentVariable("JAVA_HOME", $javaHome, "User")
    $env:JAVA_HOME = $javaHome
    $machinePath = [Environment]::GetEnvironmentVariable("Path", "User")
    if ($machinePath -notlike "*$javaHome\bin*") {
        [Environment]::SetEnvironmentVariable("Path", "$machinePath;$javaHome\bin", "User")
        $env:Path = "$machinePath;$javaHome\bin"
    }
} else {
    Write-Host "Java not found!"
}

Write-Host "3. Downloading Android CLI Tools..."
$androidHome = "$env:LOCALAPPDATA\Android\Sdk"
$sdkZipPath = "$env:USERPROFILE\Downloads\cmdline-tools.zip"

if (-Not (Test-Path $androidHome)) { New-Item -ItemType Directory -Force -Path $androidHome | Out-Null }
if (-Not (Test-Path "$androidHome\cmdline-tools\latest\bin\sdkmanager.bat")) {
    & curl.exe -L "https://dl.google.com/android/repository/commandlinetools-win-10406996_latest.zip" -o $sdkZipPath
    if (-Not (Test-Path "$androidHome\cmdline-tools")) { New-Item -ItemType Directory -Force -Path "$androidHome\cmdline-tools" | Out-Null }
    Write-Host "Extracting..."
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

Write-Host "5. Running sdkmanager..."
$sdkManager = "$androidHome\cmdline-tools\latest\bin\sdkmanager.bat"
cmd.exe /c "echo y | $sdkManager --licenses"
cmd.exe /c "echo y | $sdkManager ""platform-tools"" ""platforms;android-34"" ""build-tools;34.0.0"""

Write-Host "Checking versions:"
& "$javaHome\bin\java.exe" -version
& $sdkManager --version

Write-Host "Done!"
