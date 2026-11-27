# Changelog

## [Unreleased]

### Added

- Open Plex on a temporary desktop named Plex in position 2. Existing fullscreen Spaces shift right while keeping their names and windows.
- Remove the Plex desktop when its last app window closes or moves away. Other app windows, including minimized ones, keep it available.

### Fixed

- Keep Plex maximization on its own desktop instead of creating an additional fullscreen Space.
- Return fullscreen Space windows to the main desktop if their original Plex desktop has been removed.
- Recover the Plex desktop after a script reload without creating a duplicate.
- Prevent MouseTiler drag/drop maximization from opening an unintended dedicated Space. Ignore maximize requests during window movement and for 600 ms after a drag ends.

## [1.0] - 2026-10-26

### Changed

- Use a dedicated virtual desktop plus borderless maximization for every Space, rather than real KWin fullscreen. This preserves app controls and keeps the Plasma bottom panel available for Konsole and other apps.

### Fixed

- Use KWin's maximizeMode property for Space entry, exit, and recovery on Plasma 6.7; obsolete maximize flags prevented button clicks from creating Spaces.
- Match macOS's window-action mapping: the square button opens a dedicated Space, while a title-bar double-click fills the current desktop.
- Open Overview from the top-left corner while a managed Space exists. Remove the top-center trigger and its blue gradient bar.
- Preserve browser tabs, navigation, and Dolphin controls inside Spaces.
- Return a window to its source desktop when it is unmaximized from its Space.
- Clear stale top-edge Overview callbacks after a script reload.
- Keep ordinary clicks on a window's maximize button as ordinary maximization.
