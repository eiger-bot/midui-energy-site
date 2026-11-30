@echo off
chcp 65001 >nul
echo ====================================================
echo   正在启动储能外贸官网本地预览...
echo   启动后请在浏览器打开: http://localhost:4321
echo   修改 site-content/ 或 public/images/ 会实时生效
echo   按 Ctrl + C 可随时停止预览
echo ====================================================
echo.
call npm.cmd run dev
pause
