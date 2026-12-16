@echo off
rem Bấm đúp để mở app Nhugnihon: chạy máy chủ nhỏ trên máy và mở trình duyệt.
rem Giữ cửa sổ đen này mở trong lúc học; đóng nó là dừng máy chủ.
start "" /min cmd /c "timeout /t 2 >nul & start "" http://localhost:8765"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\serve.ps1" -Port 8765
