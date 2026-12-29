#!/bin/sh
# Runs run.mjs with no network at all (its own Linux network namespace, loopback only) and an empty environment.
#   PW=<folder of playwright> CHROME=<chromium> sh tests/qa/materials-scope/run.sh
HERE=$(cd "$(dirname "$0")" && pwd)
exec unshare -rn env -i PATH="$PATH" HOME=/tmp PW="$PW" CHROME="$CHROME" sh -c '
  python3 -c "import fcntl,socket,struct;s=socket.socket();fcntl.ioctl(s,0x8914,struct.pack(\"16sh\",b\"lo\",0x49))"
  exec node --import "$1/../homework-upload/register.mjs" "$1/run.mjs"' x "$HERE"
