@echo off
chcp 65001 >nul
echo ====================================================
echo   储能外贸独立站 - 一键校验并自动发布上线
echo ====================================================
echo.
echo [1/3] 正在校验网站内容并执行构建 (npm run build)...
call npm.cmd run build
if %errorlevel% neq 0 (
  echo.
  echo [错误] 网站构建失败！请检查刚修改的 JSON 文件格式（如逗号、引号是否配对）。
  pause
  exit /b 1
)

echo.
echo [2/3] 正在检查 Git 仓库配置...
git rev-parse --is-inside-work-tree >nul 2>&1
if %errorlevel% neq 0 (
  echo.
  echo [提示] 当前文件夹还未关联 GitHub 仓库。
  echo 请先按《内容替换与自动发布指南.md》第 4 步完成一次 GitHub + Cloudflare Pages 绑定。
  pause
  exit /b 1
)

echo.
set /p commit_msg=请输入本次更新说明（直接回车则使用默认说明）: 
if "%commit_msg%"=="" set commit_msg=Update website content and images

echo.
echo [3/3] 正在推送到 GitHub（推送后 Cloudflare Pages / Vercel 将在 1 分钟内自动更新线上官网）...
git add .
git commit -m "%commit_msg%"
git push

echo.
echo ====================================================
echo   发布完成！约 30-60 秒后访问你的域名即可看到最新版本。
echo ====================================================
pause
