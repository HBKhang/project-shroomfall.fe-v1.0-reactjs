# Shroomfall SRS – updates from code review (2026-12-07)

Source of truth: `be.management-v1.0-asp` (5914afe), `be.game-v1.0-asp` (e3dce69), `fe-v1.0-reactjs` (a33f696), `fe-v1.0-unity` (20687dd).
Untouched: Report 1 (Project Introduction), Report 2 (Project Management Plan), all UC IDs / names / numbering, all FR IDs / text.

Legend in each card's Description line: **FR** = functional requirement (§3), **BR** = business rule (§5.1), **CR** = common requirement (§5.2).

---

## Part A – Use Case Description cards (§2.3)

### UC-01 Sign In
| Field | Description |
|---|---|
| Use Case ID | UC-01 |
| Use Case Name | Sign In |
| Primary Actor | Authenticated User |
| Description | Allows an existing user to sign in with their registered email and password, on the game client or the management web app. **(FR-01.2; BR-02, BR-11, BR-12; CR-01, CR-03)** |
| Preconditions | The user has a registered email/password account that is active, and is currently signed out. |
| Main Flow | 1. The user enters their email and password. 2. The user submits the sign-in form. 3. The system normalizes the email (trim, lowercase), finds the account and verifies the password hash. 4. The system checks that the account is active. 5. The system records the last sign-in time and issues an access token and a refresh token. 6. The client opens the game main menu (Player) or the role dashboard (Designer, Game Master, Admin). |
| Alternative Flow | 3a. Email or password missing, or credentials invalid: the system rejects the sign-in with an error message. 4a. Account deactivated: the system rejects the sign-in and shows the deactivation reason. |
| Postconditions | The user is authenticated and holds a valid access/refresh token pair. |

### UC-02 Sign Up
| Field | Description |
|---|---|
| Use Case ID | UC-02 |
| Use Case Name | Sign Up |
| Primary Actor | Authenticated User |
| Description | Allows a new user to register a Player account with an email and password. **(FR-01.2; BR-12; CR-01, CR-03, CR-04)** |
| Preconditions | The user is signed out and has an email address not yet registered in the system. |
| Main Flow | 1. The user enters name, email and password. 2. The user submits the registration form. 3. The system validates the input and checks that the email is not already registered. 4. The system hashes the password and creates the user with the Player role. 5. The system signs the user in and returns an access/refresh token pair. |
| Alternative Flow | 3a. Email missing or already registered: the system rejects the registration with an error message. |
| Postconditions | A new active Player account exists and the user is signed in. |

### UC-03 Sign In with Google
| Field | Description |
|---|---|
| Use Case ID | UC-03 |
| Use Case Name | Sign In with Google |
| Primary Actor | Authenticated User |
| Description | Allows a user to sign in, or register on first use, with their Google account. **(FR-01.1; BR-11, BR-12; CR-02, CR-03)** |
| Preconditions | The user has a Google account and an internet connection. |
| Main Flow | 1. The user selects "Sign in with Google". 2. The client obtains a Google ID token from Google. 3. The client sends the ID token to the system. 4. The system validates the token with Google and reads the Google account ID. 5. If no user is linked to that Google ID, the system creates a Player account linked to it. 6. The system checks the account is active, records the sign-in and issues an access/refresh token pair. |
| Alternative Flow | 4a. Token missing or invalid: the system rejects the request. 6a. Account deactivated: the system rejects the sign-in. |
| Postconditions | The user is authenticated and linked to their Google identity. |

### UC-04 Update Profile
| Field | Description |
|---|---|
| Use Case ID | UC-04 |
| Use Case Name | Update Profile |
| Primary Actor | Authenticated User |
| Description | Allows an authenticated user to view and update their profile (name, birthdate, gender). In game the same fields are shown on the Character Customize screen. **(FR-02.1, FR-02.2; BR-02; CR-01, CR-03, CR-04)** |
| Preconditions | The user is signed in. |
| Main Flow | 1. The user opens their profile (web) or the Character Customize screen (game). 2. The system shows the current name, birthdate and gender. 3. The user edits one or more fields and saves. 4. The system validates the values (name and gender not empty, valid birthdate) and saves them. 5. In game, the updated name is broadcast to other players in the same room. |
| Alternative Flow | 4a. A value is invalid: the system rejects the update with an error message. |
| Postconditions | The profile is updated in the system. |

### UC-05 Change Password
| Field | Description |
|---|---|
| Use Case ID | UC-05 |
| Use Case Name | Change Password |
| Primary Actor | Authenticated User |
| Description | Allows a user signed in with email/password to replace their password. **(FR-01.3; BR-02; CR-01, CR-03, CR-04)** |
| Preconditions | The user is signed in with an email/password account and knows the current password. |
| Main Flow | 1. The user enters the current password and the new password. 2. The user submits the request. 3. The system verifies the current password. 4. The system hashes and stores the new password and revokes the existing refresh token. |
| Postconditions | The new password is required for future sign-ins. |

### UC-06 Log Out
| Field | Description |
|---|---|
| Use Case ID | UC-06 |
| Use Case Name | Log Out |
| Primary Actor | Authenticated User |
| Description | Allows a signed-in user to end their session. **(FR-01; BR-02)** |
| Preconditions | The user is signed in. |
| Main Flow | 1. The user selects "Log Out". 2. The client discards the stored access and refresh tokens (and, in game, disconnects from the game server). 3. The client returns to the sign-in screen. |
| Alternative Flow | 1a. A request is rejected because the token expired and cannot be refreshed: the client logs the user out automatically. |
| Postconditions | The user is signed out on that client. |

### UC-07 View Configurations
| Field | Description |
|---|---|
| Use Case ID | UC-07 |
| Use Case Name | View Configurations |
| Primary Actor | Designer |
| Description | Allows the Designer to browse authored game content: rooms, entities, items (with crafting recipes and NPC trading), effects, localization entries, currency bundles and published versions. **(FR-14.1, FR-15.1, FR-16.1, FR-17.1, FR-18.1, FR-19.1, FR-20.1, FR-20.3; BR-02; CR-02, CR-06, CR-07, CR-08)** |
| Preconditions | The user is signed in to the management web app with the Designer role (Game Master and Admin can also read). |
| Main Flow | 1. The Designer opens a management module (Room, Entity, Item, Effect, Localization, Currency Bundle or Versioning). 2. The system returns the definitions as a paged list. 3. The Designer searches or filters the list and opens an entry to see its details (for an entity: its components). |
| Postconditions | The configurations are displayed; nothing is changed. |

### UC-08 Edit Room Configuration
| Field | Description |
|---|---|
| Use Case ID | UC-08 |
| Use Case Name | Edit Room Configuration |
| Primary Actor | Designer |
| Description | Allows the Designer to create or replace a room definition (room type, cells/collision map and entity spawn rules) by uploading a room JSON file. **(FR-14.2; BR-03, BR-10; CR-01, CR-03, CR-04, CR-08)** |
| Preconditions | The Designer is signed in and has a room JSON file exported from the map tool. |
| Main Flow | 1. The Designer opens Room Management and chooses "Upload room definition". 2. The Designer selects the room JSON file and submits it. 3. The system parses the file and checks it contains a room section. 4. The system creates the room (with localization keys for its name and description) or updates the existing room's type. 5. The system replaces the room's cells and entity spawn rules. |
| Alternative Flow | 3a. File empty, invalid JSON or missing the room section: the system rejects the upload with an error message and nothing is saved. |
| Postconditions | The room definition is saved in the management database; it reaches the game after the next publish (UC-15). |

### UC-09 Edit Entity Configuration
| Field | Description |
|---|---|
| Use Case ID | UC-09 |
| Use Case Name | Edit Entity Configuration |
| Primary Actor | Designer |
| Description | Allows the Designer to create or update an entity definition (player, creature, world object, item or projectile), from the entity form or by uploading an entity JSON file. **(FR-15.2; BR-03, BR-10; CR-01, CR-03, CR-04, CR-08)** |
| Preconditions | The Designer is signed in and viewing Entity Management. |
| Main Flow | 1. The Designer selects an existing entity or chooses to create one. 2. The system shows the entity's type and its components. 3. The Designer edits the entity fields (or uploads a JSON file of entity definitions). 4. The Designer saves; the system validates and upserts the entity. |
| Alternative Flow | 4a. Validation fails: the system shows an error and nothing is saved. |
| Postconditions | The entity definition is saved; it reaches the game after the next publish (UC-15). |

### UC-09.1 Edit Entity Component Configuration
| Field | Description |
|---|---|
| Use Case ID | UC-09.1 |
| Use Case Name | Edit Entity Component Configuration |
| Primary Actor | Designer |
| Description | Extends UC-09: edits the components of an entity – appearance, collision, AI, projectile, lifetime, triggered effects, inventory (slots and starting items) and characteristic (base attributes and growth per level). **(FR-15.2; BR-03, BR-08; CR-01, CR-03)** |
| Preconditions | The Designer is editing an entity (UC-09). |
| Main Flow | 1. The Designer opens a component of the selected entity, or adds one. 2. The Designer edits the component's parameters (e.g. hitbox size, AI perception radius, inventory slot count, attribute values). 3. The component is saved together with the entity in UC-09. |
| Postconditions | The entity's components are updated. |

### UC-10 Edit Item Configuration
| Field | Description |
|---|---|
| Use Case ID | UC-10 |
| Use Case Name | Edit Item Configuration |
| Primary Actor | Designer |
| Description | Allows the Designer to create or update an item definition, including its category config (consumable, equippable, placeable, melee, ranged), cost config, crafting recipe (required materials) and NPC trading price, from the form or by JSON upload. **(FR-16.2, FR-19.2, FR-20.2; BR-03, BR-10, BR-17, BR-22; CR-01, CR-03, CR-04, CR-08)** |
| Preconditions | The Designer is signed in and viewing Item Management. |
| Main Flow | 1. The Designer selects an item or chooses to create one. 2. The system shows the item's properties, category config, recipe and trading config. 3. The Designer edits the item, its required materials and its trading price (or uploads a JSON file). 4. The Designer saves; the system validates and upserts the item. |
| Postconditions | The item, its recipe and its trading price are saved; they reach the game after the next publish (UC-15). |

### UC-11 Edit Effect Configuration
| Field | Description |
|---|---|
| Use Case ID | UC-11 |
| Use Case Name | Edit Effect Configuration |
| Primary Actor | Designer |
| Description | Allows the Designer to create or update effect definitions (buffs, debuffs and stat modifiers used by consumables, equipment and triggers), from the form or by JSON upload. **(FR-17.2; BR-03, BR-05, BR-06, BR-10; CR-01, CR-03, CR-04, CR-08)** |
| Preconditions | The Designer is signed in and viewing Effect Management. |
| Main Flow | 1. The Designer selects an effect or chooses to create one. 2. The system shows the effect's parameters (e.g. target attribute, value, duration). 3. The Designer edits the parameters (or uploads a JSON file). 4. The Designer saves; the system validates and upserts the effect. |
| Postconditions | The effect definition is saved; it reaches the game after the next publish (UC-15). |

### UC-12 Edit Localization Configuration
| Field | Description |
|---|---|
| Use Case ID | UC-12 |
| Use Case Name | Edit Localization Configuration |
| Primary Actor | Designer |
| Description | Allows the Designer to edit translated text (English en-US, Vietnamese vi-VN) for the names and descriptions of rooms, entities, items and effects, one entry at a time or by uploading a locale file. **(FR-18.2; BR-03, BR-23; CR-01, CR-03, CR-08)** |
| Preconditions | The Designer is signed in and viewing Localization Management. Localization keys exist (they are created automatically when a definition is created). |
| Main Flow | 1. The Designer selects a locale. 2. The system shows the keys with their translated values (paged, searchable). 3. The Designer edits a value (and optional description), or uploads a file of entries for that locale. 4. The system saves the changes. |
| Alternative Flow | 4a. The key does not exist in that locale: the system rejects the edit. |
| Postconditions | The translations are updated for the selected locale; they reach the game after the next publish (UC-15). |

### UC-14-1 Add Currency Bundle
| Field | Description |
|---|---|
| Use Case ID | UC-14-1 |
| Use Case Name | Add Currency Bundle |
| Primary Actor | Designer |
| Description | Allows the Designer to create (or edit) an in-game currency bundle players can buy with real money. **(FR-20.3, FR-20.4; BR-03, BR-20; CR-01, CR-03, CR-04, CR-05)** |
| Preconditions | The Designer is signed in and viewing Currency Bundle Management. |
| Main Flow | 1. The Designer chooses to create a bundle (or selects one to edit). 2. The Designer enters the currency amount, the price, the bundle size (Small, Medium, Large, Huge) and the expiry date. 3. The system validates that the amount is above 0, the price is not negative and the expiry is in the future. 4. The system saves the bundle. |
| Postconditions | The bundle is saved and is offered to players until it expires (no publish step needed). |

### UC-14 Remove Currency Bundle
| Field | Description |
|---|---|
| Use Case ID | UC-14 |
| Use Case Name | Remove Currency Bundle |
| Primary Actor | Designer |
| Description | Allows the Designer to delete a currency bundle from the store. **(FR-20.3, FR-20.4; BR-03; CR-03, CR-04)** |
| Preconditions | The Designer is signed in and viewing the bundle list. |
| Main Flow | 1. The Designer selects a bundle. 2. The Designer chooses Delete and confirms. 3. The system deletes the bundle. |
| Alternative Flow | 3a. Bundle not found: the system shows an error. |
| Postconditions | The bundle is no longer offered to players. Past purchases of it are kept. |

### UC-15 Publish Edited Content
| Field | Description |
|---|---|
| Use Case ID | UC-15 |
| Use Case Name | Publish Edited Content |
| Primary Actor | Designer |
| Description | Allows the Designer to publish all saved content changes to the running Game System as a new definition version. **(FR-21.1; BR-03, BR-10; CR-02, CR-04)** |
| Preconditions | The Designer is signed in and content changes have been saved (UC-08 to UC-12). |
| Main Flow | 1. The Designer opens Versioning Management, which lists past versions. 2. The Designer enters a description and chooses Publish. 3. The system records a new version number in the version log. 4. The system builds the full definition cache and sends it to the game servers. 5. The game servers load the new definitions and notify connected clients to refresh. |
| Postconditions | The new version is live in the game and recorded in the version history. |

### UC-16 View Reports
| Field | Description |
|---|---|
| Use Case ID | UC-16 |
| Use Case Name | View Reports |
| Primary Actor | Community Moderator |
| Description | Allows the moderator to see player reports, which the system posts to the moderation Discord channel. **(FR-23.1; BR-13; CR-02)** |
| Preconditions | The moderator is a member of the Shroomfall Discord server with access to the report channel. |
| Main Flow | 1. When a player submits a report (UC-19), the bot posts it to the report channel. 2. The post shows the report number, reporter, reported player and player instance, description, screenshot and time. 3. The moderator reads the post. |
| Postconditions | The report details and screenshot are visible to moderators. |

### UC-17 Review Reports
| Field | Description |
|---|---|
| Use Case ID | UC-17 |
| Use Case Name | Review Reports |
| Primary Actor | Community Moderator |
| Description | Allows the moderator to decide a report: ban the reported player or dismiss the report. **(FR-23.2; BR-14; CR-02, CR-03)** |
| Preconditions | The moderator has opened a report (UC-16) and has the Ban Members permission in the Discord server. The report is still pending. |
| Main Flow | 1. The moderator runs /report-resolve with the report number, the action (ban or dismiss) and an optional note. 2. The system marks the report Banned or Dismissed and records the moderator, note and time. 3. If banned, the system deactivates the reported account (UC-18). 4. The system emails the result to the reporter (and to the banned player) and confirms in Discord. |
| Alternative Flow | 1a. Moderator lacks permission: the bot refuses. 2a. Report not found or already resolved: the bot replies with the error. |
| Postconditions | The report is resolved and both players are informed. |

### UC-18 Activate/Deactivate Players
| Field | Description |
|---|---|
| Use Case ID | UC-18 |
| Use Case Name | Activate/Deactivate Players |
| Primary Actor | Community Moderator |
| Description | Allows the moderator to deactivate (ban) or re-activate a player account, either through a report ban (UC-17) or directly. **(FR-24.1, FR-24.2; BR-11, BR-14; CR-02, CR-04)** |
| Preconditions | The moderator has the Ban Members permission in the Discord server and knows the player's user ID. |
| Main Flow | 1. The moderator runs /player-status with the user ID, the action (activate or deactivate) and an optional reason. 2. The system updates the account status and reason. 3. If deactivated, the system revokes the refresh token and removes the player from the game. 4. The system emails the player and confirms in Discord. |
| Alternative Flow | 2a. User not found: the bot replies with the error. |
| Postconditions | The account is active or deactivated; a deactivated player cannot sign in. |

### UC-19 Report Issues/Cheating
| Field | Description |
|---|---|
| Use Case ID | UC-19 |
| Use Case Name | Report Issues/Cheating |
| Primary Actor | Player |
| Description | Allows a player to report another online player for cheating or misconduct, with a screenshot. **(FR-22.1, FR-22.2; BR-13; CR-01, CR-03, CR-04)** |
| Preconditions | The player is in an active game session and the reported player is online. |
| Main Flow | 1. The player opens the report form in game. 2. The client captures a screenshot. 3. The player selects the reported player and writes a description. 4. The player submits. 5. The system validates the screenshot and description, the target and the reporter's pending-report limit. 6. The system saves the report as Pending and posts it to the moderation Discord channel. |
| Alternative Flow | 5a. Screenshot missing, too large or not PNG/JPEG/WebP; description empty or too long; target offline; player reporting themselves; or 3 reports already pending: the system rejects the report with an error message. |
| Postconditions | The report is saved and visible to moderators (UC-16). |

### UC-20 Receive System Notification
| Field | Description |
|---|---|
| Use Case ID | UC-20 |
| Use Case Name | Receive System Notification |
| Primary Actor | Player |
| Description | Allows a player to receive and read announcements published by the Admin. **(FR-26.1; BR-21; CR-08)** |
| Preconditions | The player is signed in and connected to the game server. |
| Main Flow | 1. When the Admin publishes a notification (UC-23), the system pushes it to all connected players in real time. 2. The player opens the Notification panel. 3. The system returns the most recent notifications, shown in the player's language. |
| Postconditions | The player sees the latest notifications. |

### UC-21 Monitor System Status
| Field | Description |
|---|---|
| Use Case ID | UC-21 |
| Use Case Name | Monitor System Status |
| Primary Actor | Admin |
| Description | Allows the Admin to monitor the live game server: running rooms, room details, connected and in-session players, activity and server alerts. **(FR-25.1, FR-25.2; BR-04; CR-02)** |
| Preconditions | The user is signed in to the management web app with the Admin role. |
| Main Flow | 1. The Admin opens the Admin Dashboard. 2. The system lists running rooms and active players, and streams room state, player connection/session changes and server alerts in real time. 3. The Admin opens a room to see its live entities. |
| Postconditions | Live server status is displayed; nothing is changed. |

### UC-22 Manage User
| Field | Description |
|---|---|
| Use Case ID | UC-22 |
| Use Case Name | Manage User |
| Primary Actor | Admin |
| Description | Allows the Admin to list users, view account details, assign roles (Player, Designer, Game Master, Moderator, Admin) and change account status. **(FR-27.1, FR-27.2; BR-04, BR-11; CR-02, CR-04, CR-06, CR-07)** |
| Preconditions | The user is signed in with the Admin role. |
| Main Flow | 1. The Admin opens User Management. 2. The system lists users with their roles and status (paged, searchable). 3. The Admin selects a user and changes the role or account status. 4. The system saves the change. |
| Postconditions | The user's role or status is updated. |

### UC-23 Publish Notification
| Field | Description |
|---|---|
| Use Case ID | UC-23 |
| Use Case Name | Publish Notification |
| Primary Actor | Admin |
| Description | Allows the Admin to broadcast a notification to all players in game. **(FR-26.2; BR-04, BR-21; CR-01, CR-03, CR-05, CR-08)** |
| Preconditions | The user is signed in with the Admin role and viewing Notification Management. |
| Main Flow | 1. The Admin chooses a notification type (e.g. Announcement, Maintenance, Event Start). 2. The Admin enters the objective and the message in one or more languages. 3. The Admin publishes. 4. The system validates the text, stamps the time and pushes the notification to all connected players. |
| Alternative Flow | 4a. No language given, duplicate language, or text empty/too long: the system rejects the notification. |
| Postconditions | The notification is delivered to online players and kept in the recent list. |

### UC-24 Load Session
| Field | Description |
|---|---|
| Use Case ID | UC-24 |
| Use Case Name | Load Session |
| Primary Actor | Player |
| Description | Allows the player to continue a saved game session. **(FR-04.1, FR-04.3; BR-01; CR-02, CR-03)** |
| Preconditions | The player is signed in and has at least one session. |
| Main Flow | 1. The client connects to the game server and fetches the player's sessions. 2. The system lists each session with its character appearance. 3. The player selects a session. 4. The system checks the session belongs to the player, loads the player character and its personal room, and marks it as the player's active session. 5. The player enters their personal room. |
| Alternative Flow | 4a. The session belongs to another user: the system rejects the request. |
| Postconditions | The session is active and the player is in their personal room. |

### UC-25 Change Setting
| Field | Description |
|---|---|
| Use Case ID | UC-25 |
| Use Case Name | Change Setting |
| Primary Actor | Player |
| Description | Allows the player to change game client settings: language (English or Vietnamese) and sound volume; key bindings and graphics are planned. **(FR-05.1, FR-05.2, FR-05.3, FR-05.4; BR-23; CR-08)** |
| Preconditions | The game client is running. |
| Main Flow | 1. The player opens Settings from the main menu or in game. 2. The player changes the language or volume. 3. The client applies the change immediately and saves it locally. |
| Postconditions | The settings are applied and kept for the next launch. |

### UC-26 Change Appearance
| Field | Description |
|---|---|
| Use Case ID | UC-26 |
| Use Case Name | Change Appearance |
| Primary Actor | Player |
| Description | Allows the player to change their character's skin and skin colour. **(FR-06.1; CR-01)** |
| Preconditions | The player is in an active game session. |
| Main Flow | 1. The player opens Character Customize. 2. The client shows the available skins and an HSV colour picker. 3. The player selects a skin and colour and confirms. 4. The system updates the character's appearance and broadcasts it to players in the same room. |
| Postconditions | The new appearance is saved with the character and visible to other players. |

### UC-27 View Characteristic Status
| Field | Description |
|---|---|
| Use Case ID | UC-27 |
| Use Case Name | View Characteristic Status |
| Primary Actor | Player |
| Description | Allows the player to view their character's level, experience, vitals (health, energy) and attributes, including changes from active effects. **(FR-06.2; BR-05, BR-06)** |
| Preconditions | The player is in an active game session. |
| Main Flow | 1. The player opens the Characteristic panel. 2. The client shows the latest stats, which the server keeps in sync in real time. |
| Postconditions | Character stats are displayed; nothing is changed. |

### UC-28 Save Session
| Field | Description |
|---|---|
| Use Case ID | UC-28 |
| Use Case Name | Save Session |
| Primary Actor | Player |
| Description | Saves the player's character (stats, inventory, currency, quests, appearance) and personal room when the player quits. **(FR-04.4; BR-01; CR-04)** |
| Preconditions | The player is in an active game session. |
| Main Flow | 1. The player chooses Quit. 2. The client asks the server to unload the session. 3. The system saves the player and personal room snapshots to the database and removes the player from the world. 4. The client returns to the session list. |
| Alternative Flow | 2a. The player disconnects without quitting: the system saves the personal room when it is unloaded from memory. |
| Postconditions | The session state is saved and can be loaded again (UC-24). |

### UC-29 Create Session
| Field | Description |
|---|---|
| Use Case ID | UC-29 |
| Use Case Name | Create Session |
| Primary Actor | Player |
| Description | Allows the player to start a new session by choosing a starter personal room. **(FR-04.2; BR-01; CR-04)** |
| Preconditions | The player is signed in and on the session list. |
| Main Flow | 1. The player chooses "New Game". 2. The client shows the starter personal room templates. 3. The player selects one and confirms. 4. The system creates the personal room from that template and the player character with default inventory, stats and currency. 5. The new session appears in the session list. |
| Postconditions | A new session exists and can be loaded (UC-24). |

### UC-30 View Inventory
| Field | Description |
|---|---|
| Use Case ID | UC-30 |
| Use Case Name | View Inventory |
| Primary Actor | Player |
| Description | Allows the player to open the inventory, see items, quantities and equipped gear, inspect an item and rearrange slots. **(FR-07.1, FR-07.2, FR-07.3; BR-08)** |
| Preconditions | The player is in an active game session. |
| Main Flow | 1. The player opens the backpack. 2. The client shows inventory slots, the hotbar and equipment slots, kept in sync by the server. 3. The player hovers an item to inspect it, or drags items between slots. |
| Postconditions | The inventory is displayed (and rearranged if the player moved items). |

### UC-31 Use Items
| Field | Description |
|---|---|
| Use Case ID | UC-31 |
| Use Case Name | Use Items |
| Primary Actor | Player |
| Description | Uses the selected item according to its category: weapon (UC-39), food (UC-40), placeable (UC-41) or equipment (UC-42). **(FR-08; BR-09, BR-19)** |
| Preconditions | The player is in an active game session and has a usable item in the hotbar. |
| Main Flow | 1. The player selects an item in the hotbar. 2. The player uses it at a target position. 3. The system queues the action and, on the next game tick, checks the item, its cooldown and the player's energy. 4. The system applies the item's effect for its category and deducts its cost (durability or quantity). 5. The system syncs the inventory and stats to the client. |
| Alternative Flow | 3a. The item is a material, on cooldown, or energy is too low: nothing happens. |
| Postconditions | The item effect is applied and the item's quantity or durability is updated. |

### UC-32 Pick Item
| Field | Description |
|---|---|
| Use Case ID | UC-32 |
| Use Case Name | Pick Item |
| Primary Actor | Player |
| Description | Picks up an item lying in the world (loot, dropped, bought or crafted items) by walking over it. **(FR-07.4; BR-08, BR-22)** |
| Preconditions | The player is in an active game session and there is an item on the ground. |
| Main Flow | 1. The player walks onto the item. 2. The system adds it to the inventory, stacking where possible, up to the slot capacity. 3. The system removes the picked amount from the world and syncs the inventory. |
| Alternative Flow | 2a. The inventory is full: the item stays on the ground. |
| Postconditions | The item is in the player's inventory. |

### UC-33 Drop Item
| Field | Description |
|---|---|
| Use Case ID | UC-33 |
| Use Case Name | Drop Item |
| Primary Actor | Player |
| Description | Drops an item from the inventory onto the ground. **(FR-07.5)** |
| Preconditions | The player is in an active game session and has the item in the inventory. |
| Main Flow | 1. The player drags the item out of the inventory. 2. The system removes it from the inventory. 3. The system spawns it on the ground a short distance from the player in a random direction. |
| Postconditions | The item is on the ground and can be picked up by any player (UC-32). |

### UC-34 Buy Item from NPCs
| Field | Description |
|---|---|
| Use Case ID | UC-34 |
| Use Case Name | Buy Item from NPCs |
| Primary Actor | Player |
| Description | Allows the player to buy an item from the NPC trading table with in-game currency. **(FR-09.1, FR-09.2; BR-17, BR-22; CR-03)** |
| Preconditions | The player is at a trading table (NPC shop). |
| Main Flow | 1. The player steps on the trading table trigger. 2. The client shows items that have a trading price. 3. The player selects an item and buys it. 4. The system checks the player has enough currency and deducts the price. 5. The system drops the bought item at the player's position for pick-up (UC-32). |
| Alternative Flow | 4a. Not enough currency or item not tradable: the system rejects the purchase. |
| Postconditions | The currency is deducted and the item is available to pick up. |

### UC-35 Explore World
| Field | Description |
|---|---|
| Use Case ID | UC-35 |
| Use Case Name | Explore World |
| Primary Actor | Player |
| Description | Allows the player to move around the current room and see other players, creatures and objects in real time. **(FR-10.1)** |
| Preconditions | The player is in an active game session. |
| Main Flow | 1. The player moves in four directions. 2. The system processes movement and collisions each tick and syncs positions to players in the same room. 3. The player reaches trigger plates (trading table, travel board, back home) or creatures. |
| Postconditions | The player's position is updated for everyone in the room. |

### UC-36 Enter Personal Room
| Field | Description |
|---|---|
| Use Case ID | UC-36 |
| Use Case Name | Enter Personal Room |
| Primary Actor | Player |
| Description | Returns the player to their own personal room. **(FR-10.2; BR-18)** |
| Preconditions | The player is in an active game session. |
| Main Flow | 1. The player steps on a Back Home plate (or loads a session, or respawns after death). 2. The system moves the player from the current room into their personal room at its entry point. 3. The client loads the personal room and its placed objects. |
| Postconditions | The player is in their personal room. |

### UC-37 Enter Event Room
| Field | Description |
|---|---|
| Use Case ID | UC-37 |
| Use Case Name | Enter Event Room |
| Primary Actor | Player |
| Description | Allows the player to enter an event room that a Game Master has activated. **(FR-10.4; BR-07)** |
| Preconditions | The player is in an active game session and the event room is active (UC-52). |
| Main Flow | 1. The player opens the event room entrance. 2. The system checks that the event room is active. 3. The system moves the player into the event room. |
| Postconditions | The player is in the event room. |

### UC-38 Enter Adventure Room
| Field | Description |
|---|---|
| Use Case ID | UC-38 |
| Use Case Name | Enter Adventure Room |
| Primary Actor | Player |
| Description | Allows the player to travel to a shared adventure room (village, forest, etc.) where creatures, NPCs and other players are. **(FR-10.3; BR-07)** |
| Preconditions | The player is in an active game session and on the Travel Board (Adventure Ship). |
| Main Flow | 1. The player steps on the Travel Board. 2. The client lists the adventure rooms. 3. The player selects a room. 4. The system checks the room is a public room and moves the player to its entry point. 5. Creatures in the room are spawned and kept up by the room's spawn rules. |
| Alternative Flow | 4a. The selected room is not a public room: the system rejects the move. |
| Postconditions | The player is in the adventure room with other players and creatures. |

### UC-39 Fight Enemies
| Field | Description |
|---|---|
| Use Case ID | UC-39 |
| Use Case Name | Fight Enemies |
| Primary Actor | Player |
| Description | Allows the player to attack creatures with melee or ranged weapons. **(FR-08.1; BR-09, BR-18, BR-19)** |
| Preconditions | The player is in an adventure room, holding a weapon, with enough energy. |
| Main Flow | 1. The player attacks at a target position. 2. The system spends energy, spawns the hit or projectile and calculates damage (including critical hits). 3. The creature loses health, fights back or dies. 4. A defeated creature drops loot, gives experience and counts towards identification quests (UC-46). |
| Alternative Flow | 3a. The player's health reaches 0: the player loses 40% of their currency and up to 5 random unequipped item stacks, then respawns in the personal room at 60% health. |
| Postconditions | Health, experience, loot and quest progress are updated. |

### UC-40 Consume Foods
| Field | Description |
|---|---|
| Use Case ID | UC-40 |
| Use Case Name | Consume Foods |
| Primary Actor | Player |
| Description | Allows the player to eat a consumable item to restore vitals or gain a temporary effect. **(FR-08.2; BR-06, BR-09)** |
| Preconditions | The player has a consumable item in the hotbar. |
| Main Flow | 1. The player uses the consumable (UC-31). 2. The system applies the item's effects (e.g. restore health or energy, temporary buff). 3. The system reduces the item quantity by one. |
| Postconditions | Vitals or effects are updated and the item quantity is reduced. |

### UC-41 Decorate Personal Room
| Field | Description |
|---|---|
| Use Case ID | UC-41 |
| Use Case Name | Decorate Personal Room |
| Primary Actor | Player |
| Description | Allows the player to place decoration items (such as achievement statues) in their personal room. **(FR-08.5, FR-10.2; BR-09)** |
| Preconditions | The player is in their personal room with a placeable item in the hotbar. |
| Main Flow | 1. The player uses the placeable item at a target position (UC-31). 2. The system spawns the object at that position and reduces the item quantity. 3. The object is saved with the personal room (UC-28). |
| Postconditions | The decoration is placed and kept in the personal room. |

### UC-42 Equip/Unequip Armors
| Field | Description |
|---|---|
| Use Case ID | UC-42 |
| Use Case Name | Equip/Unequip Armors |
| Primary Actor | Player |
| Description | Allows the player to put armour into an equipment slot or take it off. **(FR-08.3, FR-08.4; BR-05)** |
| Preconditions | The player is in an active game session with the inventory open. |
| Main Flow | 1. The player uses an equippable item, or drags it to its equipment slot. 2. The system places it in the slot; an item already in that slot goes back to the inventory and its effects are removed. 3. The system applies the new item's effects to the character. 4. To unequip, the player removes the item from the slot; the system returns it to the inventory and removes its effects. |
| Postconditions | Equipment and character stats are updated. |

### UC-43 Sell Item to NPCs
| Field | Description |
|---|---|
| Use Case ID | UC-43 |
| Use Case Name | Sell Item to NPCs |
| Primary Actor | Player |
| Description | Allows the player to sell an item at the NPC trading table for in-game currency. **(FR-08.7; BR-17; CR-03)** |
| Preconditions | The player is at a trading table and has a tradable item that is not equipped. |
| Main Flow | 1. The player opens the sell tab of the trading table. 2. The player selects an item to sell. 3. The system checks the item is in the inventory, is not equipped and has a trading price. 4. The system removes the item and credits its price minus 5%. |
| Alternative Flow | 3a. Item equipped, missing or not tradable: the system rejects the sale. |
| Postconditions | The item is removed and the player's currency increases. |

### UC-44 Craft Items
| Field | Description |
|---|---|
| Use Case ID | UC-44 |
| Use Case Name | Craft Items |
| Primary Actor | Player |
| Description | Allows the player to craft an item from materials using its recipe. **(FR-08.6; BR-22; CR-03)** |
| Preconditions | The player has opened the crafting table. |
| Main Flow | 1. The client lists craftable items and their required materials. 2. The player selects an item and crafts it. 3. The system checks the player has every required material. 4. The system removes the materials and drops the crafted item at the player's position for pick-up (UC-32). |
| Alternative Flow | 3a. Item has no recipe or materials are missing: the system rejects the craft. |
| Postconditions | Materials are consumed and the crafted item is available to pick up. |

### UC-45 Buy In-game Currency Bundle
| Field | Description |
|---|---|
| Use Case ID | UC-45 |
| Use Case Name | Buy In-game Currency Bundle |
| Primary Actor | Player |
| Description | Allows the player to buy in-game currency with real money through the payment gateway. **(FR-09.3, FR-09.4; BR-20; CR-04, CR-05)** |
| Preconditions | The player is signed in and opens the Currency Shop. |
| Main Flow | 1. The system lists bundles that have not expired. 2. The player selects a bundle. 3. The system creates a pending transaction and a payment link. 4. The player pays on the gateway's checkout page. 5. The gateway notifies the system; the system verifies it, marks the transaction paid and credits the currency to the player in game. |
| Alternative Flow | 3a. Bundle expired or not found: the system rejects the purchase. 5a. Payment not successful: the transaction stays pending and nothing is credited. |
| Postconditions | The player's in-game currency increases by the bundle amount. |

### UC-46 Take Quest Challenge
| Field | Description |
|---|---|
| Use Case ID | UC-46 |
| Use Case Name | Take Quest Challenge |
| Primary Actor | Player |
| Description | Allows the player to accept a mushroom quest (identification, categorizing or shooting challenge) and work on it. **(FR-11.2, FR-11.3; BR-15)** |
| Preconditions | The player is in an active game session and the quest is available. |
| Main Flow | 1. The player opens the quest board. 2. The client lists quests by type with their objectives and rewards. 3. The player accepts a quest. 4. The system checks the quest has not expired, is not already taken and the player has fewer than 3 quests in progress, then adds it as In Progress. 5. The player works on it: for identification quests, defeating the target mushroom counts automatically; categorizing and shooting results are submitted by the client. 6. When the goal is reached the quest becomes Completed; when it expires it becomes Failed. |
| Alternative Flow | 4a. Quest expired, already taken, or 3 quests in progress: the system rejects it. |
| Postconditions | The quest is in the player's progress list with its current status. |

### UC-47 Receive Quest Reward
| Field | Description |
|---|---|
| Use Case ID | UC-47 |
| Use Case Name | Receive Quest Reward |
| Primary Actor | Player |
| Description | Allows the player to claim the reward of a completed quest. **(FR-11.3; BR-16)** |
| Preconditions | The quest is Completed and not yet rewarded. |
| Main Flow | 1. The player claims the reward from the quest progress panel. 2. The system draws an item from the quest's reward pool (weighted) and adds it, and adds the quest's currency reward. 3. The system marks the quest Rewarded. 4. The client shows the reward popup. |
| Alternative Flow | 2a. Quest not completed or already rewarded: the system rejects the claim. |
| Postconditions | The reward is granted and the quest is Rewarded. |

### UC-48 Play Tutorial
| Field | Description |
|---|---|
| Use Case ID | UC-48 |
| Use Case Name | Play Tutorial |
| Primary Actor | Player |
| Description | Allows the player to learn the controls (movement, attacking, using items) in a tutorial scene. **(FR-03.1)** |
| Preconditions | The game client is on the main menu. |
| Main Flow | 1. The player selects Tutorial on the main menu. 2. The client loads the tutorial scene with the game HUD. 3. The player follows the on-screen steps. 4. The player leaves the tutorial and returns to the main menu. |
| Postconditions | The player has played the tutorial. |

### UC-49 View Quest
| Field | Description |
|---|---|
| Use Case ID | UC-49 |
| Use Case Name | View Quest |
| Primary Actor | Game Master, Player |
| Description | Allows the Game Master (web) and the Player (in game) to view quests, their objectives, rewards and expiry. **(FR-11.1, FR-12.1; CR-02, CR-06, CR-07, CR-08)** |
| Preconditions | The Game Master is signed in to Quest Management, or the Player is in an active game session. |
| Main Flow | 1. The user opens Quest Management (Game Master) or the quest board (Player). 2. The system returns quests, paged, newest first, filterable by type and searchable. 3. The user opens a quest to see its objectives, reward pool, currency reward and expiry. |
| Postconditions | Quest details are displayed. |

### UC-50 Add Quest
| Field | Description |
|---|---|
| Use Case ID | UC-50 |
| Use Case Name | Add Quest |
| Primary Actor | Game Master |
| Description | Allows the Game Master to create a mushroom quest from existing entities. **(FR-12.2; BR-15; CR-01, CR-02, CR-05)** |
| Preconditions | The Game Master is signed in to Quest Management. |
| Main Flow | 1. The Game Master opens the Create Quest form. 2. The Game Master chooses the type: Identification (target mushroom and number to defeat), Categorizing or Shooting, and fills in its settings. 3. The Game Master sets the reward pool (items with weights), the currency reward and the expiry date. 4. The Game Master submits. 5. The system stores the quest and it appears on players' quest boards. |
| Postconditions | The quest is available to players until it expires. |

### UC-51 Activate/Deactivate Quest
| Field | Description |
|---|---|
| Use Case ID | UC-51 |
| Use Case Name | Activate/Deactivate Quest |
| Primary Actor | Game Master |
| Description | Allows the Game Master to turn a quest on or off for players. **(FR-12.5; BR-15; CR-02)** |
| Preconditions | The Game Master is viewing a quest (UC-49). |
| Main Flow | 1. The Game Master selects a quest. 2. The Game Master switches it to Active or Inactive and confirms. 3. The system updates the quest; inactive quests cannot be accepted. |
| Postconditions | The quest's availability is updated for players. |

### UC-52 Activate/Deactivate Event Room
| Field | Description |
|---|---|
| Use Case ID | UC-52 |
| Use Case Name | Activate/Deactivate Event Room |
| Primary Actor | Game Master |
| Description | Allows the Game Master to open or close an event room for players. **(FR-13.2; BR-07; CR-02)** |
| Preconditions | The Game Master is viewing Event Room Management. |
| Main Flow | 1. The Game Master selects an event room. 2. The Game Master switches it to Active or Inactive. 3. The system updates whether players can enter it (UC-37). |
| Postconditions | The event room's availability is updated. |

### UC-53 View Event Room
| Field | Description |
|---|---|
| Use Case ID | UC-53 |
| Use Case Name | View Event Room |
| Primary Actor | Game Master |
| Description | Allows the Game Master to view event rooms with their status and players. **(FR-13.1; CR-02)** |
| Preconditions | The Game Master is signed in to Event Room Management. |
| Main Flow | 1. The Game Master opens the event room list. 2. The system shows each event room with its status and current players. |
| Postconditions | Event room status is displayed. |

### UC-54 View Gallery
| Field | Description |
|---|---|
| Use Case ID | UC-54 |
| Use Case Name | View Gallery |
| Primary Actor | Player |
| Description | Allows the player to browse mushrooms and other creatures with their artwork and information. **(FR-10.5; CR-08)** |
| Preconditions | The game client is running and definitions are loaded. |
| Main Flow | 1. The player opens the Gallery. 2. The client lists creature definitions that have artwork, page by page. 3. The player selects one to see its picture, name and description in their language. |
| Postconditions | Gallery entries are displayed. |

---

## Part B – Business Rules (§5.1), with related use cases

BR-01..BR-10 keep their IDs. BR-07 wording updated (the doc no longer has "Combat Run"/"Event Area"). BR-11..BR-23 are new, taken from the code.

| ID | Business Rule | Related Use Cases |
|---|---|---|
| BR-01 | Each player account may own multiple game sessions, but only one session can be active at a time. | UC-24, UC-28, UC-29 |
| BR-02 | Only authenticated users may access protected system functions. | UC-01, UC-02, UC-03, UC-04, UC-05, UC-06, UC-07 |
| BR-03 | Only Designers (and Admins) may change and publish gameplay content. | UC-08, UC-09, UC-09.1, UC-10, UC-11, UC-12, UC-14-1, UC-14, UC-15 |
| BR-04 | Only Administrators may manage user accounts, monitor system operations and publish notifications. | UC-21, UC-22, UC-23 |
| BR-05 | Equipment effects remain active only while the equipment is equipped. | UC-11, UC-27, UC-42 |
| BR-06 | Temporary gameplay effects automatically expire after their configured duration. | UC-11, UC-27, UC-40 |
| BR-07 | Players may enter an adventure room only through a public room entrance, and an event room only while it is active. | UC-37, UC-38, UC-52 |
| BR-08 | Inventory capacity shall not exceed the configured maximum number of slots. | UC-09.1, UC-30, UC-32 |
| BR-09 | Item usage shall be validated before any gameplay effect is applied. | UC-31, UC-39, UC-40, UC-41 |
| BR-10 | Content changes reach the game only when published, and a publish creates a new version. | UC-08, UC-09, UC-10, UC-11, UC-15 |
| BR-11 | A deactivated account cannot sign in or refresh its token, and is removed from the game. | UC-01, UC-03, UC-18, UC-22 |
| BR-12 | An email address can belong to only one account (stored lowercase); a Google account links to one user. | UC-01, UC-02, UC-03 |
| BR-13 | A report must target another online player and include a screenshot (PNG, JPEG or WebP, at most 8 MB) and a description of 1–1000 characters; a player may have at most 3 pending reports. | UC-16, UC-19 |
| BR-14 | A report can be resolved once, as Ban or Dismiss; a ban deactivates the reported account. | UC-17, UC-18 |
| BR-15 | A player may have at most 3 quests in progress, cannot take the same quest twice and cannot take an expired quest; an in-progress quest fails when it expires. | UC-46, UC-50, UC-51 |
| BR-16 | A quest reward can be claimed once, only after the quest is Completed. | UC-47 |
| BR-17 | Only items with a trading price can be bought or sold; selling pays the price minus 5%; equipped items cannot be sold. | UC-10, UC-34, UC-43 |
| BR-18 | When a player dies they lose 40% of their currency and up to 5 random unequipped item stacks, and respawn in their personal room at 60% health. | UC-36, UC-39 |
| BR-19 | Using a weapon costs 5 energy and is blocked when energy is too low; material items cannot be used directly. | UC-31, UC-39 |
| BR-20 | Expired currency bundles are not offered or sold; currency is credited only after the payment gateway confirms payment. | UC-14-1, UC-45 |
| BR-21 | A notification needs at least one language; its objective is at most 200 and its message at most 500 characters; players see the 20 most recent. | UC-20, UC-23 |
| BR-22 | Crafting needs every required material; bought and crafted items are dropped at the player's position to be picked up. | UC-10, UC-32, UC-34, UC-44 |
| BR-23 | Supported languages are English (en-US) and Vietnamese (vi-VN). | UC-12, UC-25 |

## Part C – Common Requirements (§5.2), with related use cases

| ID | Requirement | Related Use Cases |
|---|---|---|
| CR-01 | All user inputs shall be validated before processing. | UC-01, UC-02, UC-04, UC-05, UC-08, UC-09, UC-09.1, UC-10, UC-11, UC-12, UC-14-1, UC-19, UC-23, UC-26, UC-50 |
| CR-02 | Unauthorized access shall be denied. | UC-03, UC-07, UC-15, UC-16, UC-17, UC-18, UC-21, UC-22, UC-24, UC-49, UC-50, UC-51, UC-52, UC-53 |
| CR-03 | The system shall display meaningful error messages when an operation fails. | UC-01, UC-02, UC-03, UC-04, UC-05, UC-08 to UC-12, UC-14-1, UC-14, UC-17, UC-19, UC-23, UC-24, UC-34, UC-43, UC-44 |
| CR-04 | Data modifications shall be persisted before returning a successful response. | UC-02, UC-04, UC-05, UC-08 to UC-11, UC-14-1, UC-14, UC-15, UC-18, UC-19, UC-22, UC-28, UC-29, UC-45 |
| CR-05 | All date and time values shall use UTC for server-side processing. | UC-14-1, UC-23, UC-45, UC-50 |
| CR-06 | The system shall support pagination for large datasets. | UC-07, UC-22, UC-49 |
| CR-07 | Search and filtering shall be provided where applicable. | UC-07, UC-22, UC-49 |
| CR-08 | All configurable text shall support localization. | UC-07, UC-08 to UC-12, UC-20, UC-23, UC-25, UC-49, UC-54 |

## Part D – FR → Use Case references (§3.2–3.7)

FR text stays as is; append the UC reference to each line.

| FR | Use Case(s) |
|---|---|
| FR-01.1 | UC-03 |
| FR-01.2 | UC-01, UC-02 |
| FR-01.3 | UC-05 |
| FR-01 (session end) | UC-06 |
| FR-02.1, FR-02.2 | UC-04 |
| FR-03.1 | UC-48 |
| FR-04.1 | UC-24 |
| FR-04.2 | UC-29 |
| FR-04.3 | UC-24 |
| FR-04.4 | UC-28 |
| FR-05.1 – FR-05.4 | UC-25 |
| FR-06.1 | UC-26 |
| FR-06.2 | UC-27 |
| FR-07.1 – FR-07.3 | UC-30 |
| FR-07.4 | UC-32 |
| FR-07.5 | UC-33 |
| FR-08 (general) | UC-31 |
| FR-08.1 | UC-39 |
| FR-08.2 | UC-40 |
| FR-08.3, FR-08.4 | UC-42 |
| FR-08.5 | UC-41 |
| FR-08.6 | UC-44 |
| FR-08.7 | UC-43 |
| FR-09.1, FR-09.2 | UC-34 |
| FR-09.3, FR-09.4 | UC-45 |
| FR-10.1 | UC-35 |
| FR-10.2 | UC-36, UC-41 |
| FR-10.3 | UC-38 |
| FR-10.4 | UC-37 |
| FR-10.5 | UC-54 |
| FR-11.1 | UC-49 |
| FR-11.2 | UC-46 |
| FR-11.3 | UC-46, UC-47 |
| FR-12.1 | UC-49 |
| FR-12.2 | UC-50 |
| FR-12.5 | UC-51 |
| FR-13.1 | UC-53 |
| FR-13.2 | UC-52 |
| FR-14.1 / FR-14.2 | UC-07 / UC-08 |
| FR-15.1 / FR-15.2 | UC-07 / UC-09, UC-09.1 |
| FR-16.1 / FR-16.2 | UC-07 / UC-10 |
| FR-17.1 / FR-17.2 | UC-07 / UC-11 |
| FR-18.1 / FR-18.2 | UC-07 / UC-12 |
| FR-19.1 / FR-19.2 | UC-07 / UC-10 |
| FR-20.1 / FR-20.2 | UC-07 / UC-10 |
| FR-20.3 | UC-07, UC-14-1, UC-14 |
| FR-20.4 | UC-14-1, UC-14 |
| FR-21.1 | UC-15 |
| FR-22.1, FR-22.2 | UC-19 |
| FR-23.1 | UC-16 |
| FR-23.2 | UC-17 |
| FR-24.1, FR-24.2 | UC-18 |
| FR-25.1, FR-25.2 | UC-21 |
| FR-26.1 | UC-20 |
| FR-26.2 | UC-23 |
| FR-27.1, FR-27.2 | UC-22 |

Card FR references fixed vs the current doc: UC-07 adds FR-20.3; UC-17 and UC-53 FR moved from Preconditions to Description; UC-34 "FR-09-2" → FR-09.2; UC-31/UC-35 "Generic FR-xx" → FR-08 / FR-10.1; UC-46 adds FR-11.3 (completing the challenge); UC-41 adds FR-10.2.

---

## Part E – Mismatch checklist (requirement vs code)

### Not implemented
- [ ] **UC-05 Change Password / FR-01.3**: no endpoint and no screen in the game or the web app.
- [ ] **UC-22 Manage User / FR-27.1, FR-27.2**: no user list, role assignment or status endpoint, and no User Management screen (the doc's Management screen list includes one).
- [ ] **UC-51 Activate/Deactivate Quest / FR-12.5**: quests have only an expiry date; there is no on/off switch.
- [ ] **UC-52 / UC-53 Event Room, UC-37 Enter Event Room / FR-13.1, FR-13.2, FR-10.4**: no event room type (RoomType is only PersonalSpace/PublicSpace), no GM screen, no endpoint.
- [ ] **NFR-03 email verification**: sign-up returns tokens immediately; there is no verification step.
- [ ] **FR-05.3 key bindings, FR-05.4 graphics settings**: Settings has only language and volume.

### Partly implemented
- [ ] **UC-06 Log Out**: only the web app clears tokens on the client; the server does not revoke the refresh token, and the Unity client has no Log Out button.
- [ ] **UC-19 / FR-22.2 "report other issues"**: a report must target an online player; there is no category and no way to report bugs or non-player issues.
- [ ] **UC-21 / FR-25.1 system metrics**: the dashboard shows rooms, players, activity and tick alerts, but not CPU, RAM, bandwidth or latency as the old card said.
- [ ] **UC-46 Categorizing and Shooting quests**: the server accepts results (`POST quest/submit`) but the Unity client never calls it, so these two quest types cannot be completed in the game. Only Identification quests work end to end.
- [ ] **UC-41 Decorate Personal Room**: placing works anywhere (not limited to the personal room) and objects cannot be moved, rotated or picked back up.
- [ ] **UC-54 / FR-10.5 "discovered" mushrooms**: the gallery shows every creature that has artwork, not only ones the player has discovered.
- [ ] **UC-48 Tutorial**: offline scene only, with no completion flag and no automatic start for new players.
- [ ] **UC-23 Publish Notification**: no target group and no schedule (the old card had both). Notifications are kept in memory only and are lost when the server restarts.
- [ ] **UC-49/UC-50 quests are stored in memory** (QuestService dictionary): every quest is lost when the game server restarts.
- [ ] **UC-29 Create Session**: no check on the number of sessions per account ("available save slots" in the old card).

### Code ↔ doc inconsistencies to note
- [ ] Role `Moderator` exists in the code but is not used. Moderators act through Discord using the guild's **Ban Members** permission, not a system role.
- [ ] Content edits are saved straight into the management database, not a "staging" area; they only reach the game on publish (UC-15). Currency bundles skip publishing and go live at once.
- [ ] Room configuration can only be uploaded as a JSON file (there is no in-form room editor).
- [ ] Buying and crafting drop the item on the ground instead of putting it straight into the inventory.
- [ ] The React app calls `PUT /identity/preferred-locale/{locale}`, but that endpoint does not exist in the Management API.
- [ ] Chat (Chat Box screen, `GameHub.Chat`) and refresh-token flows exist but have no use case or FR.
- [ ] Designer endpoints also accept the Admin role, and read endpoints accept Game Master. BR-03 has been reworded to "Designers (and Admins)".

### Document structure issues (IDs left unchanged as asked)
- [ ] UC-13 is missing, and UC-14-1 comes before UC-14.
- [ ] FR-12.3 and FR-12.4 are missing (FR-12 jumps from 12.2 to 12.5); "FR-21 .1" has a stray space.
- [ ] The old UC-38 card repeated step 3 (fixed in Part A).
- [ ] SDD §3 headings: "3.14-1 UC-12" and the missing 3.13 follow the UC gap.
