# Shroomfall SRS vs code – mismatch check (2026-12-07)

Checked: the "Report 3 – Software Requirement Specification" tab as it is now (all 55 use case cards updated, §5.1/§5.2 with Related Use Cases), against
`be.management-v1.0-asp` 5914afe, `be.game-v1.0-asp` e3dce69, `fe-v1.0-unity` 20687dd, `fe-v1.0-reactjs` a33f696 **plus its uncommitted changes**.
Nothing in the doc was changed.

## 1. Corrections to the earlier checklist (Part E)

- **FR-05.4 graphics settings is partly implemented.** Settings has a screen size option (Small / Medium / Full) and a screen effect option, besides language and volume. Only FR-05.3 key bindings is missing.
- **UC-23 Notification Management now has a web screen.** It's in the React app's uncommitted changes (`notification-management/`): an objective and a message per language. It still has no target group and no schedule.
- **UC-06 Log Out in the game:** Settings has a "Back to Main Menu" button that unloads the session and returns to the main menu. It doesn't clear the tokens (they stay in memory until the next sign-in), so it still isn't a real log out.

## 2. New mismatches

### Profile (FR-02.1, FR-02.2, UC-04)
- In the game, Character Customize saves name, birthdate and gender to **the character in the current save** (`PUT game/ownership`, game database), not to the account. Each save has its own name and birthdate.
- The account endpoint `PUT /identity/profile` exists, but neither the game nor the web app calls it. There is no `GET` profile endpoint.
- The web app has no profile page. The UC-04 card says "the user opens their profile (web)", and that screen doesn't exist.

### §3.1.4 Entity Relationship Diagram text
- **Characteristic Instance:** the text says it stores XP from beating enemies or winning quests and levels up. The code has no XP at all. The level is set to 1 and never changes, so the "Attribute Growth Value" per level in the Characteristic Definition is never used.
- **Item Instance:** the text mentions "enhancements". The code has amount, quality, durability and equipped slot, but no enhancements.
- **Entity Instance:** the text lists "pets". Entity types are only Player, Creature, WorldObject, Item and Projectile.
- **Management ERD:** it leaves out Currency Bundle Definition, User Transaction (payments) and Player Report, which are all real tables. "Identity Domain (User)" is described as designer/admin accounts only, but players are stored in the same table.

### §3.1.2 Screen tables
- **Management (Table 76):**
  - There is no separate Designer Dashboard or Game Master Dashboard. Only Admin has a dashboard; the other roles go straight to their modules.
  - System Monitoring is part of the Admin Dashboard, not its own screen.
  - The **Currency Bundle Design** screen exists but is missing from the table.
  - Event Room Management and User Management don't exist (already in Part E).
- **Game (Table 75):**
  - The Notification panel has no "mail".
  - Setting has no control bindings.
  - The Report Form can't report bugs (already in Part E).
  - The Banned screen and the quest progress / gacha HUD exist but aren't listed.

### Overview text (§1–§3.1.1)
- **§3.1.1** says Moderators "forward [reports] into the system through a Discord bot". It works the other way round: players report in the game, the bot posts the report to a Discord channel, and moderators answer with the `/report-resolve` and `/player-status` slash commands. Both commands need the Ban Members permission.
- **§2.2** claims features that don't exist:
  - Game Master "toggling quest availability" and "managing unlocked gallery content"
  - Moderators "monitor violation logs"
  - Admin "manage user access roles"
  - Designers "stage" changes (there is no staging; already in Part E)
- **§1.3 Dependencies:** Vultr isn't used anywhere. Both backends deploy as Docker images to Railway. The payment gateway is PayOS. The databases are MongoDB for the game and SQL Server for management, which matches the doc.
- **§1.2 Assumptions:** mentions "mobile interfaces". There is no mobile client.

### CR-05 (all server times in UTC)
- `DefinitionVersionLog.CreatedAt` (the publish version time) uses `DateTime.Now`, which is local server time.
- The same goes for `OccurredAt` in three admin real-time events: `UserConnectionChangedEvent`, `UserSessionChangedEvent` and `DefinitionUpdatedEvent`.

### Doc state
- Parts A–D are now fully in the doc. All 76 FR lines in §3.2–§3.7 end with their use case references (the FR group headings have none, as planned).

## 3. Still open from Part E (unchanged code, so still true)
- Not implemented:
  - UC-05 Change Password
  - UC-22 Manage User / FR-27
  - UC-51 quest on/off / FR-12.5
  - Event rooms (UC-37, UC-52, UC-53, FR-10.4, FR-13)
  - NFR-03 email verification
  - FR-05.3 key bindings
- Partly implemented:
  - UC-06 Log Out (no server-side token revoke)
  - UC-19 "other issues"
  - UC-21 metrics
  - UC-46 Categorizing/Shooting quests (the client never submits them)
  - UC-41 decorating
  - UC-54 "discovered" filter
  - UC-48 tutorial
  - UC-23 notifications and UC-49/UC-50 quests are kept in memory only
  - UC-29 save slot limit
- Code ↔ doc:
  - the unused Moderator role
  - no staging, and currency bundles go live without publish
  - room editing is JSON upload only
  - bought and crafted items are dropped on the ground
  - missing `preferred-locale` endpoint
  - Chat has no use case
  - Admin can use Designer endpoints and Game Master can use read endpoints

## 4. Checked and matching
- The BR-13 to BR-23 numbers match the code constants: 8 MB screenshot, 3 pending reports, 3 active quests, 5% sell cut, 40% currency loss, 5 dropped stacks, 60% respawn health, 5 energy per weapon use, 200/500 notification limits, 20 notifications kept, en-US/vi-VN.
- Pagination (CR-06) on design lists and quests.
- Role checks on design endpoints (BR-03).
- PayOS webhook before currency credit (BR-20).
- Discord report flow and ban (BR-14).
