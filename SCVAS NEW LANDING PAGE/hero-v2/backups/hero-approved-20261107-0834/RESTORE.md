# Restore the approved hero (Stage 01)
From hero-v2/:  robocopy "backups\hero-approved-20261107-0834\src" src /MIR ; Copy-Item "backups\hero-approved-20261107-0834\index.html","backups\hero-approved-20261107-0834\vite.config.js","backups\hero-approved-20261107-0834\package.json","backups\hero-approved-20261107-0834\CREDITS.md" . -Force
