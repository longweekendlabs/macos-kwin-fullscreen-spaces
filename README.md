# macOS KWin Fullscreen Spaces

A KDE Plasma 6 KWin script that gives maximized windows a macOS-style fullscreen Space.

Click a supported window's square maximize button to open a dedicated Space. Double-click its title bar to maximize on the current desktop, matching macOS's Fill title-bar setting.

When you click the square button, the script:

- creates a dedicated virtual desktop for the window;
- moves the window there and uses borderless maximization rather than real KWin fullscreen;
- preserves every app's own controls and leaves the Plasma bottom panel available;
- exposes Overview from the top-left corner while a managed Space exists;
- lets the window be moved to another virtual desktop from Overview;
- exits the Space, removes the temporary desktop, and closes Overview after a successful move;
- provides `Meta+Shift+F` to leave the Space manually.

The top-left corner is registered only while a managed Space exists. The script does not register the top-center edge.

## Plex gets a temporary second desktop

Open Plex and the script creates a desktop named **Plex** in position 2, moves Plex there, and switches to it. You keep only your usual desktop when Plex is closed and its desktop is empty.

If a fullscreen Space already occupies position 2, it shifts to position 3 and keeps its name and window. Closing Plex removes its desktop only when no other app windows remain there. If another app stays behind, the desktop remains until that app closes or moves away. Minimized windows count; windows shown on all desktops do not.

Plex uses this desktop instead of opening another Space when maximized. Its own fullscreen behavior is preserved.

In Plex's **Special Window Settings**, remove any **Virtual Desktops** assignment. Temporary desktops get new IDs when recreated, so a forced desktop rule can prevent the script from moving Plex correctly. You can keep a **Fullscreen** rule. The installer does not change your window rules automatically.

## Requirements

- KDE Plasma 6 with KWin
- Wayland or X11 session
- `kpackagetool6`

## Install

```bash
./install.sh
```

Then enable **macOS Fullscreen Spaces** in System Settings → Window Management → KWin Scripts if it is not already enabled. Reconfigure or restart KWin after installation if needed.

The script registers `Meta+Shift+F`. If that shortcut is already used, assign another shortcut under System Settings → Shortcuts → KWin.

## Recommended KWin settings

The companion configuration used during development is:

- Screen-edge activation remains enabled during fullscreen;
- KWin edge delay and cooldown are set to zero;
- MouseTiler edge scrolling is disabled so it does not compete with the fullscreen Overview edge.

These are user-level settings in `~/.config/kwinrc`; the installer does not overwrite them automatically.

## Updating safely

The repository is the source of truth. Reinstall after updating the repository:

```bash
git pull
./install.sh
```

Before changing KWin settings, back up `~/.config/kwinrc` and `~/.config/kglobalshortcutsrc`. Plasma updates normally do not modify this repository, but reinstalling a KWin package can replace the installed copy under `~/.local/share/kwin/scripts/`.

## Uninstall

```bash
./uninstall.sh
```

Uninstalling removes the script package. It does not alter your KWin configuration.

## Recovery

If a window becomes stranded in a temporary fullscreen Space, use `Meta+Shift+F`. If the script was reloaded while a Space was active, reload it once so it can recover existing Spaces, or disable the script and switch to another virtual desktop.

## License

MIT. See [LICENSE](LICENSE).
