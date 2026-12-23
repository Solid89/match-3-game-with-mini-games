. ../.venv/bin/activate
{ for a in before rose berry mint; do echo "house.py $a 900 40"; done
for sk in rich deep warm; do for h in braids curls puff; do for o in coat party puffer; do echo "avatar.py both $h $o happy $sk 20"; done; done; done
for h in braids curls puff; do for o in coat party puffer; do echo "avatar.py bust $h $o cheer rich 16"; done; done; echo "avatar.py bust braids coat worried rich 16"; echo "pieces.py gem"; } | xargs -P 4 -I{} sh -c 'python {} 2>&1 | grep -A9 Traceback; echo done {}'
