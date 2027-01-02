@echo off
setlocal
chcp 65001 >nul
title WarOfAsia 2027 FSIAS v4.0 Local Server

echo ====================================================================
echo   [WarOfAsia] 2027 全面情報分析與戰略兵推平台 - FSIAS v4.0
echo ====================================================================
echo.
echo [1/2] 正在啟動本地靜態 Web 伺服器 (Port 8080)...
echo [2/2] 正在開啟總控首頁 (情報分析中心 / 六邊形兵推 / 歷史七表)...
echo.

start "" "http://localhost:8080/index.html"
python -m http.server 8080

pause
