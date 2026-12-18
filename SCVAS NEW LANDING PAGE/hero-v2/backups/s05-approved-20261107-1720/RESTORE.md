# Restore Sections 01–05 (state before Section 06)
Run from hero-v2/ in PowerShell:
  robocopy "backups\s05-approved-20261107-1720\src" src /MIR
  robocopy "backups\s05-approved-20261107-1720\public" public /MIR
  Copy-Item "backups\s05-approved-20261107-1720\index.html","backups\s05-approved-20261107-1720\vite.config.js","backups\s05-approved-20261107-1720\package.json","backups\s05-approved-20261107-1720\CREDITS.md" . -Force

