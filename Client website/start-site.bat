@echo off
rem Bridge to Atlantis: start the local server and open the site in your default browser.
cd /d "%~dp0"
if not exist node_modules (
  echo Installing dependencies, first run only...
  call npm install
)
echo Starting http://localhost:5179  (close this window to stop the site)
call npm run dev -- --open
