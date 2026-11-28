@echo off
cd /d "%~dp0"
start "" "http://127.0.0.1:8099/"
echo Serving macruk at http://127.0.0.1:8099/  (close this window to stop)
python -m http.server 8099 --bind 127.0.0.1
