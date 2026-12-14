ROLLBACK BACKUP — Notification feature (DashboardScreen + NotificationScreen)
Created: 2026-09-11
These are EXACT copies of the two files taken BEFORE the notification feature
was added. Note: src/screens/DashboardScreen.js had UNCOMMITTED changes in git
at backup time, so this folder is the only exact restore point for it.

TO RESTORE (from the project root):
  cp backups/notification-feature-rollback/DashboardScreen.js  src/screens/DashboardScreen.js
  cp backups/notification-feature-rollback/NotificationScreen.js src/screens/NotificationScreen.js

Alternative: `git diff src/screens/DashboardScreen.js` to review the exact
lines that were changed (the notification block is clearly marked with
"Notifications" comments).
