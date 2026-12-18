# Restore the laptop hero (before the Financial Engine)

This folder holds `components/hero` and `app/globals.css` as they were on 2026-11-05, before the change.

To restore, run this in PowerShell from the project root:

```powershell
Remove-Item -Recurse -Force components/hero
Copy-Item -Recurse "backups/hero-2026-11-05/hero" components/hero
```

`app/globals.css` was not changed. The new HDRI (`public/assets/hdr/story_studio_04_1k.hdr`) can stay; nothing else uses it.
