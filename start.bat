@echo off
cd /d "%~dp0"
echo ========================================================
echo IMORA Server ishga tushmoqda...
echo http://localhost:5001
echo ========================================================
echo.
IF NOT EXIST node_modules (
  echo node_modules topilmadi. npm install boshlanmoqda...
  npm install
)
echo.
npm run dev
pause
