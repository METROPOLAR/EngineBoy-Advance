#!/bin/sh
# Copy to the desktop without overwriting an existing installation.
set -eu
ENGINEBOY_ADVANCE_DESKTOP=${ENGINEBOY_ADVANCE_DESKTOP:-${ENGINEBOY_DESKTOP:-}}
source_dir=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd -P)
desktop=${ENGINEBOY_ADVANCE_DESKTOP:-$(xdg-user-dir DESKTOP 2>/dev/null || printf '%s/Desktop' "$HOME")}
[ -n "$desktop" ] && [ "$desktop" != "$HOME" ] || desktop="$HOME/Desktop"
mkdir -p "$desktop"
target="$desktop/EngineBoy Advance Project"
entry="$desktop/EngineBoy Advance.desktop"
[ -f "$source_dir/EngineBoy-Advance.html" ] || { echo 'Extract the entire ZIP first.'; exit 1; }
if [ -e "$entry" ] || [ -L "$entry" ]; then
 echo "A launcher already exists at $entry. No files replaced."; exit 1
fi
if [ "$source_dir" != "$target" ]; then
 if [ -e "$target" ] || [ -L "$target" ]; then
  echo "To protect your existing project, run the installer in $target or move that folder first."; exit 1
 fi
 mkdir "$target"
 cp -R "$source_dir/." "$target/"
fi
cat > "$entry" <<END
[Desktop Entry]
Type=Application
Name=EngineBoy Advance
Comment=Build Game Boy Advance adventures
Exec=xdg-open "$target/EngineBoy-Advance.html"
Icon=$target/EngineBoy-Advance.svg
Terminal=false
Categories=Development;
END
chmod +x "$entry"
if [ -z "${ENGINEBOY_ADVANCE_DESKTOP:-}" ]; then gio set "$entry" metadata::trusted true 2>/dev/null || true; fi
echo "Installed $entry. If prompted, right-click the launcher and choose Allow Launching."
