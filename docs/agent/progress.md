# Progress

Read at the start of every session. Update after each meaningful change. Keep it short: what is current, what is open, and what still needs checking. Finished work goes in [completed.md](completed.md).

## Current phase

v2

## Current feature

Landing page hero ring and copy centering.

## Current goal

Center the flame-to-metadata hero stack equidistantly inside the glowing ring while keeping natural hero height (no forced `100svh`).

## Not yet completed

Landing page global focus stat (`stats/global`, Option 1 — daily static snapshot) code is in place; remaining owner steps:
- Deploy updated Firestore rules (`npm run deploy:rules`).
- Run the one-time seed script to populate `stats/global` from existing `users/*/records/s_*` documents.
- Add the required GitHub secrets for the daily snapshot workflow.

## Open questions

None right now.

## Google Play deployment

The release after v2. The steps, in order:

1. **Privacy policy URL.** Deployed at `https://wickglow.vercel.app/privacy`. Paste it into the Play Console privacy policy field.
2. **Account deletion page.** `https://wickglow.vercel.app/delete-account`. Play requires a web link for account deletion requests. Check the page against Play's account-deletion policy at that time.
3. **Store listing.** App name: Wickglow. Icon: done. Still to add: short description, full description, feature graphic (1024×500), and at least two phone screenshots.
4. **Data Safety form.** Declare what the app collects: sign-in email and name (optional), and saved progress for accounts; nothing else. Check the answers against the privacy policy before submitting.
5. **Content rating questionnaire.**
6. **Target audience.** 13+ age groups only, and "No" to appealing to children.
7. **Permissions declaration.** The app declares `SCHEDULE_EXACT_ALARM` and `USE_EXACT_ALARM` (session-end alarm) and a media playback foreground service. Google may ask why the exact-alarm permissions are needed. The manifest also lists `READ_EXTERNAL_STORAGE`, added by a library; declare or remove it. Check the declaration before submitting.
8. **Background licences** (`BACKGROUND_LICENSES.md`). Done 2026-11-15: every video in the app is cleared (Pixabay, CraftPix, or Abi Toads' permission). Keep screenshots of Abi's message.
9. **Release build.** The APK for testing is installed. For Play, build an `.aab` with `eas build --platform android` (production profile). Test that build on a device, because a debug build does not show R8 problems.
10. **Closed test.** 12 testers opted in for 14 consecutive days (personal accounts created after 13 November 2023). Start it as soon as the release build is ready.
11. **Production access.** Apply after the closed test has run 14 days.
12. **Submit.** Run `eas submit` to production.
13. **Create the Play Console developer account** ($25 one time, identity verification can take a few days). Steps 3 to 12 happen in that account, so it has to exist first in practice, even though it is listed last.

## Next up

- **Landing page global focus stat (`stats/global`, Option 1 — daily static snapshot) — built, pending owner setup:**
  - `firestore.rules` + `firestore-tests/`: `stats/global` (`totalMinutes`, `totalSessions`) bounded atomic `increment()` updates for signed-in users.
  - Session-save sync (`src/data/`): increments `stats/global` alongside writing `users/{uid}/records/s_*`.
  - One-time seed script + daily scheduled GitHub Action writing `components/landing/global-stats.json`.
  - Landing page (`components/landing/landing-page.tsx`): displays `"{hours} hours of quiet focus  ·  {sessions} candles burned"` under `<HeroFlame />` once `totalSessions >= 10` or `totalMinutes >= 60`.
  - Remaining user-side steps: deploy Firestore rules (`npm run deploy:rules`), run the one-time seed script, and add the GitHub secrets.

## Still to check

- Visually confirm the bento card surface variants (`default`, `accent` amber XP card with dark inset preview, `dotted` tasks & sync cards, `warm` audio mixer card) alongside the centered hero copy, enlarged mobile ring (`560px` radius below `640px`), and centered mobile footer across desktop and 425px mobile viewports (`npx expo export --platform web`, `npx tsc --noEmit`, `npx eslint`, and `npx jest components/landing/returning-visitor.test.ts` all pass).
