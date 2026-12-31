#!/bin/bash
# ui.sh dump | tap TEXT | xy X Y | text STR | key CODE | shot NAME   (only ever talks to the emulator I started)
A="$HOME/Android/Sdk/platform-tools/adb -s emulator-5554"; D=${UI_OUT:-$HOME/.cache/mangastash/ui}; mkdir -p "$D"
dump(){ $A exec-out uiautomator dump /dev/tty 2>/dev/null | sed 's/UI hier.*//' > $D/ui.xml; }
case $1 in
dump) dump; python3 -I - $D/ui.xml <<'P'
import re,sys
for n in re.findall(r'<node [^>]*>',open(sys.argv[1]).read()):
    g=lambda k:(re.search(' '+k+'="([^"]*)"',n) or [0,''])[1]
    t=g('text') or g('content-desc')
    if t or 'EditText' in g('class'): print(repr(t[:110]),g('class').split('.')[-1],g('bounds'))
P
;;
tap) dump; XY=$(python3 -I - $D/ui.xml "$2" <<'P'
import re,sys
b=None
for n in re.findall(r'<node [^>]*>',open(sys.argv[1]).read()):
    g=lambda k:(re.search(' '+k+'="([^"]*)"',n) or [0,''])[1]
    if sys.argv[2] in (g('text'),g('content-desc')): b=list(map(int,re.findall(r'\d+',g('bounds')))); break
print(*( ((b[0]+b[2])//2,(b[1]+b[3])//2) if b else ()))
P
); [ -n "$XY" ] && $A shell input tap $XY && echo "tapped $2 at $XY" || echo "NOT FOUND: $2";;
xy) $A shell input tap $2 $3;; text) $A shell input text "$2";; key) $A shell input keyevent $2;;
shot) $A exec-out screencap -p > $D/$2.png; echo $D/$2.png;;
esac
