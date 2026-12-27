@echo off
chcp 65001 >nul
cd /d "%~dp0"
set NPM_CONFIG_CACHE=D:\Antigravity\.npm-cache
echo ============================================
echo   玻璃方盒 · 月夜仙境海港 启动器
echo ============================================
if not exist "node_modules" (
  echo [1/2] 首次启动，正在本地安装依赖到 D 盘...
  call npm.cmd install
)
echo [2/2] 正在启动本地服务并打开浏览器...
start "" "http://127.0.0.1:5173"
call npm.cmd run dev
pause
