# Restore Sections 01–04 (state before Section 05)
Run from hero-v2/ in PowerShell:
  robocopy "backups\s04-approved-20261107-1650\src" src /MIR
  robocopy "backups\s04-approved-20261107-1650\public" public /MIR
  Copy-Item "backups\s04-approved-20261107-1650\index.html","backups\s04-approved-20261107-1650\vite.config.js","backups\s04-approved-20261107-1650\package.json","backups\s04-approved-20261107-1650\CREDITS.md" . -Force
