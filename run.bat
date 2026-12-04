@echo off
setlocal EnableExtensions
title CSDL Relational Algebra ^& SQL Practice Helper

REM Chuyen ve dung thu muc chua file .bat nay (ke ca khac o dia C:/D:)
cd /d "%~dp0"

echo ==========================================================
echo   Dang khoi chay CSDL Relational Algebra ^& SQL Helper
echo   Thu muc: %CD%
echo ==========================================================
echo.

REM 1. Kiem tra Node.js
where node >nul 2>nul
if errorlevel 1 (
    echo [LOI] May cua ban chua cai dat Node.js!
    echo Vui long tai va cai Node.js (ban LTS^) tai: https://nodejs.org
    echo Sau khi cai xong, hay khoi dong lai may hoac mo lai file nay.
    echo.
    pause
    exit /b 1
)

REM 2. Kiem tra npm
where npm >nul 2>nul
if errorlevel 1 (
    echo [LOI] Khong tim thay lenh npm trong PATH!
    echo Vui long cai lai Node.js (ban LTS^) tai: https://nodejs.org
    echo.
    pause
    exit /b 1
)

REM 3. Kiem tra node_modules (ke ca truong hop copy tu Linux sang Windows)
set NEED_INSTALL=0
if not exist "node_modules\package.json" (
    if not exist "node_modules\.bin\vite.cmd" (
        set NEED_INSTALL=1
    )
)
if not exist "node_modules\@esbuild\win32-x64" (
    if not exist "node_modules\@esbuild\win32-arm64" (
        if not exist "node_modules\@esbuild\win32-ia32" (
            set NEED_INSTALL=1
        )
    )
)

if "%NEED_INSTALL%"=="1" (
    echo [THONG BAO] Dang cai dat / dong bo thu vien cho Windows (npm install^)...
    echo Vui long doi trong giay lat (lan dau mat khoang 30-60 giay^)...
    echo.
    call npm install
    if errorlevel 1 (
        echo.
        echo [LOI] Qua trinh npm install that bai!
        echo Hay kiem tra ket noi mang hoac thu xoa thu muc node_modules roi chay lai.
        echo.
        pause
        exit /b 1
    )
    echo.
)

echo [OK] Dang mo ung dung tren trinh duyet web...
echo Dia chi: http://localhost:5173
echo (Bam Ctrl + C hoac dong cua so nay khi muon tat ung dung)
echo ----------------------------------------------------------
echo.

call npm run dev -- --open

if errorlevel 1 (
    echo.
    echo ==========================================================
    echo [LOI] Ung dung dung dot ngot!
    echo Neu ban vua copy thu muc nay tu Linux/Mac sang Windows:
    echo   1. Xoa thu muc "node_modules"
    echo   2. Mo lai file chay_ung_dung.bat de tu dong cai lai cho Windows.
    echo ==========================================================
)

echo.
pause
