@echo off
title Love Website Local Launcher
setlocal
echo ===================================================
echo           Starting Love Website...
echo ===================================================
echo.

cd /d "%~dp0"

:: Add standard Node.js installation paths to PATH
set "PATH=%ProgramFiles%\nodejs;%ProgramFiles(x86)%\nodejs;%APPDATA%\npm;%PATH%"

:: Verify Node.js is available
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo.
    echo ERROR: Node.js is not installed or not in PATH!
    echo Node.js is required to run this Next.js web application.
    echo.
    pause
    exit /b 1
)

:: Check if node_modules exists
if not exist "node_modules\" (
    echo node_modules not found. Installing project dependencies...
    call npm install --legacy-peer-deps
)

echo Starting local dev server on http://localhost:3000 ...
echo Opening http://localhost:3000 in your web browser as soon as ready...
echo (Keep this command window open while using the website)
echo.

:: Silently trigger browser open in background after server initial startup
start "" wscript.exe "%~dp0open_browser.vbs"

:: Start Next.js development server
npm run dev
