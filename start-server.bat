@echo off
echo ========================================
echo   Quotation Maker Pro - Server
echo ========================================
echo.
echo Membuka aplikasi dalam browser...
echo.
echo Server akan berjalan di: http://localhost:8080
echo.
echo Tekan Ctrl+C untuk berhenti
echo.

cd /d "D:\QuotationMaker"

REM Try to open in default browser
start http://localhost:8080

REM Start Python HTTP server
python -m http.server 8080

pause
