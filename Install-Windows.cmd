@echo off
setlocal
set "EBA_DIR=%~dp0"
powershell.exe -NoProfile -Command "$ErrorActionPreference='Stop'; $d=[Environment]::GetFolderPath('DesktopDirectory'); $to=Join-Path $d 'EngineBoy Advance Project'; $link=Join-Path $d 'EngineBoy Advance.lnk'; if(Test-Path -LiteralPath $link){throw 'Desktop shortcut already exists'}; if($env:EBA_DIR.TrimEnd([char]92) -ne $to){if(Test-Path -LiteralPath $to){throw 'Destination already exists'}; Copy-Item -LiteralPath $env:EBA_DIR -Destination $to -Recurse}; $s=(New-Object -ComObject WScript.Shell).CreateShortcut($link); $s.TargetPath=Join-Path $to 'EngineBoy-Advance.html'; $s.WorkingDirectory=$to; $s.Save(); Write-Host 'EngineBoy Advance installed on the Desktop.'"
pause
