# Restore Sections 01 + 02 (state before Section 03)
Run from hero-v2/ in PowerShell:
  robocopy "backups\s02-approved-20261107-1619\src" src /MIR
  robocopy "backups\s02-approved-20261107-1619\public" public /MIR
  Copy-Item "backups\s02-approved-20261107-1619\index.html","backups\s02-approved-20261107-1619\vite.config.js","backups\s02-approved-20261107-1619\package.json","backups\s02-approved-20261107-1619\CREDITS.md" . -Force
