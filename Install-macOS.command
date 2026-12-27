#!/bin/sh
set -eu
src=$(cd "$(dirname "$0")" && pwd -P)
dest="$HOME/Desktop/EngineBoy Advance Project"
shortcut="$HOME/Desktop/EngineBoy Advance.html"
if [ -e "$shortcut" ] || [ -L "$shortcut" ]; then echo "EngineBoy Advance.html already exists on your Desktop."; exit 1; fi
if [ "$dest" != "$src" ]; then
 mkdir "$dest"
 cp -R "$src/." "$dest/"
fi
ln -s "$dest/EngineBoy-Advance.html" "$shortcut"
echo "Open EngineBoy Advance.html on your Desktop."
