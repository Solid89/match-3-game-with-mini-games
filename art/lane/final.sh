#!/bin/bash
# Final-quality renders, three at a time. Logs go to renders/lane/final.log
cd "$(dirname "$0")"; . ../../.venv/bin/activate
cat <<'J' | xargs -P 3 -I{} sh -c 'python {} >/tmp/lane_$$.log 2>&1 && echo "ok {}" || { echo "FAIL {}"; tail -3 /tmp/lane_$$.log; }' > ../../renders/lane/final.log
pieces.py flower button spool drop bow
pieces.py hydra i_gem i_ripper i_compact i_swap
heroine.py bust wrap atelier rich 1
heroine.py full wrap atelier rich 1
heroine.py full braids meadow rich 1
heroine.py full fro harvest rich 1
pieces.py lamb hedge1 hedge2
pieces.py hedge3 pen gate
studio.py before 1 20
studio.py after 1 20
shop.py 1 20
J
echo done >> ../../renders/lane/final.log
