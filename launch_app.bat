@echo off
cd /d "%~dp0"

set NODE_BIN=node
where node >nul 2>nul
if %ERRORLEVEL% neq 0 (
    if exist "C:\Users\Ibo\.gemini\antigravity\scratch\node_tools\node-v20.12.0-win-x64\node.exe" (
        set "NODE_BIN=C:\Users\Ibo\.gemini\antigravity\scratch\node_tools\node-v20.12.0-win-x64\node.exe"
    ) else (
        set "NODE_BIN="
    )
)

if defined NODE_BIN (
    start /b "" "%NODE_BIN%" "%~dp0server.js" >nul 2>nul
)

ping 127.0.0.1 -n 2 >nul

set APP_FLAGS=--app="http://127.0.0.1:8082/index.html" --window-size=412,892 --window-position=580,40 --user-data-dir="%~dp0AppProfileV2" --enable-features=SpeechRecognition

if exist "C:\Program Files\Google\Chrome\Application\chrome.exe" (
    start "" "C:\Program Files\Google\Chrome\Application\chrome.exe" %APP_FLAGS%
) else if exist "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" (
    start "" "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" %APP_FLAGS%
) else if exist "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" (
    start "" "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" %APP_FLAGS%
) else (
    start "" "http://127.0.0.1:8082/index.html"
)
exit
