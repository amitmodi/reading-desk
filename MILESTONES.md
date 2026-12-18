# Reading Desk milestones

| Checkpoint | Status | Review |
| --- | --- | --- |
| 1. Mobile reading list | Passed locally | 117 entries, 390 px viewport, saved checkmarks after refresh. Three labs require desktop files. |
| 2. Personal public repo | Published | Verified anonymous access to the main branch. Reviewed tracked files and commit history before publication. |
| 3. Google sign-in and storage | Built, cloud test pending | Verify the owner can save a note. Verify signed-out access and a second account cannot read it. Check Spark and no billing account. |
| 4. Chrome extension | Local integration passed | Mark an item with the dashboard closed. Undo on the dashboard and refresh. Repeat with the live service and confirm the iPhone receives the change. |
| 5. iPhone release | Pending | Add to Home Screen from Safari. Reopen, check a reading, edit a note and verify the Mac receives both. |

## Data and cost

The public catalog contains links and estimated times. The Firestore rules restrict progress and notes to a single verified Google account. Local copies remain on each device after disconnecting. Keep this installation on personal devices.

Use Firebase Spark with standard Hosting, Authentication and Firestore. Do not add billing, paid infrastructure, custom domains or Chrome Web Store publication. Export the current dashboard before migrating. Keep the installed extension and original backup until the live sync passes.
