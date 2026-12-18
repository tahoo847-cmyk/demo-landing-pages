# Restore Sections 01–06 (state before Section 07)
Run from hero-v2/ in PowerShell:
  robocopy "backups\s06-approved-20261107-1840\src" src /MIR
  robocopy "backups\s06-approved-20261107-1840\public" public /MIR
  Copy-Item "backups\s06-approved-20261107-1840\index.html","backups\s06-approved-20261107-1840\vite.config.js","backups\s06-approved-20261107-1840\package.json","backups\s06-approved-20261107-1840\CREDITS.md" . -Force

