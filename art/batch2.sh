. ../.venv/bin/activate
while pgrep -f "bash batch.sh" >/dev/null; do sleep 3; done
{ for sk in rich deep warm; do for h in braids curls puff; do for o in coat party puffer; do for e in cheer worried; do [ -f ../renders/b_${h}_${o}_${e}_$sk.png ] && [ $(stat -c %Y ../renders/b_${h}_${o}_${e}_$sk.png) -gt $(stat -c %Y batch.sh) ] || echo "avatar.py bust $h $o $e $sk 16"; done; done; done; done; } | xargs -P 4 -I{} sh -c 'python {} 2>&1 | grep -A9 Traceback; echo done {}'
