#!/bin/sh
set -eu
cd "$(dirname "$0")"
: "${DEVKITPRO:?Set DEVKITPRO to your devkitPro installation}"
export PATH="$DEVKITPRO/devkitARM/bin:$DEVKITPRO/tools/bin:$PATH"
arm-none-eabi-gcc -mthumb -mthumb-interwork -mcpu=arm7tdmi -O2 -Wall -Wextra -Werror -specs=gba.specs runtime.c -o runtime.elf
arm-none-eabi-objcopy -O binary runtime.elf runtime.gba
gbafix runtime.gba -tENGINEBOYADV -cEBYE -mEB
test "$(wc -c < runtime.gba)" -le 16384
rm runtime.elf
python3 assemble.py
