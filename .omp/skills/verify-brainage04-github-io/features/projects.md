# Full project catalogue

Open the project listing from the home page.

## Sub-features

- `projects-link` opens the catalogue.
- `projects-heading` identifies the destination.
- `mods` shows every mod icon whole.

## How to get to it (user POV)

Choose **View the full catalogue**.

## Driving it with Playwright

Preconditions: Start on the profile page.

- **Navigate.** Follow the link and require `/projects/` with a visible **Projects** heading.
- **Mod icons.** Expand **Minecraft Mods**. Every icon must be loaded, uncropped and clear of the edges of its box.

## Gotchas

A home section also says Projects. Check the URL.
