# Restore Sections 01–07 (state before Section 08)
Run from hero-v2/ in PowerShell:
  robocopy "backups\s07-approved-20261107-1930\src" src /MIR
  robocopy "backups\s07-approved-20261107-1930\public" public /MIR
  Copy-Item "backups\s07-approved-20261107-1930\index.html","backups\s07-approved-20261107-1930\vite.config.js","backups\s07-approved-20261107-1930\package.json","backups\s07-approved-20261107-1930\CREDITS.md" . -Force

