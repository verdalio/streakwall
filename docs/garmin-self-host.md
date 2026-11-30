# Garmin on your own copy of Streakwall (untested)

Status: **untested.** This was written from Garmin's official Personal API client and spec, and has not been tried against a
real Garmin account. Check the numbers against the Garmin Connect app before you rely on them.

Garmin only allows its Personal API for your own data. Its FAQ says it is "not intended for commercial applications serving
multiple end users", so the shared Streakwall site has no Garmin button. Run your own copy and use your own key.

## Steps

1. Sign in at https://connect.garmin.com and open the Personal API key page
   (https://connect.garmin.com/app/settings/personalApiToken). Create a key, accept the terms and pick an expiry
   (30 days, 90 days, 180 days or one year). The key is shown once. Copy it and keep it like a password.
2. In your copy's hosting settings (for Vercel: Project, Settings, Environment Variables) add `GARMIN_PERSONAL_API_KEY`
   with that key. Redeploy.
3. Open your copy, go to step 03 and switch **Garmin** on. The Garmin box only appears when the server has the key.
4. Your wallpaper's recovery row then shows **Body Battery** (latest value), **Sleep** (overall sleep score) and a steps line.
   If WHOOP or COROS is also on, their numbers are shown instead.

When the key expires, the wallpaper says RECONNECT GARMIN KEY. Make a new key and replace the setting.

## What it reads

Read-only calls to `personal.connectapi.garmin.com`: `/sleep-service/sleep/dailySleep` (`sleepScores.overall.value`) and
`/usersummary-service/usersummary/daily` (`bodyBatteryMostRecentValue`, `totalSteps`). Cached for one hour. The key never
leaves the server and is not stored in the app's data.

One key means one person: everyone who uses your copy sees your Garmin numbers, so keep it for yourself.
