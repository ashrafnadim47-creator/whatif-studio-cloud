# WhatIf Studio Cloud Render Pipeline

Zero-local-PC automated cloud rendering pipeline for Hindi "What If" 3D animated Shorts (`roundhead-soft3d-stories` Remotion + Three.js engine).

## Drive Folders
- Root `WhatIf_Studio`: `1JoOwou9xfzre-IIUdcEjSU6m9OJ5EddA`
- `queue/`: `1do9wQ78Roqf0e7J7rB_Ef2mI8QnwrLrj`
- `ready/`: `1vZKa2m0UQTgvt8w4ZtezSWCA9A6UO4Yu`
- `done/`: `19uhxWwbteGVLexzTbSchtVl550zsQYd0`

## GitHub Secrets Required
1. `GOOGLE_SERVICE_ACCOUNT_JSON` — Full JSON contents of a Google Cloud Service Account key.
   - Share the `WhatIf_Studio` Drive root folder with the Service Account's `client_email` as **Editor**.
   - Enable **Google Drive API** on that Google Cloud project.
2. Optional YouTube **PRIVATE** draft upload (set repo Variable `ENABLE_YT_PRIVATE_UPLOAD=true` only when ready):
   - `YT_CLIENT_ID_WHATIF`
   - `YT_CLIENT_SECRET_WHATIF`
   - `YT_REFRESH_TOKEN_WHATIF`
3. Optional Telegram notification:
   - `TELEGRAM_BOT_TOKEN`
   - `TELEGRAM_CHAT_ID`

## Google Apps Script Setup
1. Paste `apps_script/WhatIf_Queue_Watcher.gs` into https://script.google.com
2. Add **Project Settings → Script Properties**:
   - `GH_USER`: `ashrafnadim47-creator`
   - `GH_REPO`: `whatif-studio-cloud`
   - `GH_TOKEN`: GitHub PAT (`repo` + `workflow` scope)
   - `QUEUE_ID`: `1do9wQ78Roqf0e7J7rB_Ef2mI8QnwrLrj`
3. Run `setupWatcherTrigger()` once (checks `queue/` every 15 minutes).
