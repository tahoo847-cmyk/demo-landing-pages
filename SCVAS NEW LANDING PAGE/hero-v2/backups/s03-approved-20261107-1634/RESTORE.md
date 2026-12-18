# Restore Sections 01–03 (state before Section 04)
Run from hero-v2/ in PowerShell:
  robocopy "backups\s03-approved-20261107-1634\src" src /MIR
  robocopy "backups\s03-approved-20261107-1634\public" public /MIR
  Copy-Item "backups\s03-approved-20261107-1634\index.html","backups\s03-approved-20261107-1634\vite.config.js","backups\s03-approved-20261107-1634\package.json","backups\s03-approved-20261107-1634\CREDITS.md" . -Force
