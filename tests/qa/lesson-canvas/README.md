# Interactive lessons: tests

The lesson room with a teacher and three students, on one computer. Everybody is made up, the storage is in memory and nothing
is sent anywhere. The code under test is the real one: `netlify/functions/school-api.mjs`, `netlify/lib/canvas.mjs`,
`me/app.js`, `me/room-ui.js`, `me/canvas.js`. Only Ably, sign-in, storage and the cameras are stand-ins.

Lessons and keys are private and are **not** in this repository. Give their folder in `LESSONS`; `FIXTURE=1` adds a small test
lesson with a video and a podcast, and one for the teacher's own copy.

    export LESSONS=/path/to/lessons   N="node --import ./tests/qa/lesson-canvas/register.mjs tests/qa/lesson-canvas"
    $N/serve.mjs                      # try it: http://localhost:8790 (Chrome, Edge or Firefox on the same computer)
    FIXTURE=1 $N/rules.mjs            # the rules on the server
    $N/screen.mjs tasks|room|sizes    # in the browser (Playwright); FIXTURE=1 $N/screen.mjs media
    FIXTURE=1 $N/screen.mjs board     # the teacher's own copy and the word bank; WAYS=click,drag,key,tap,finger; FLIP=1 swaps group and one-to-one
    FIXTURE=1 $N/screen.mjs plan      # 60 or 90 minutes, homework, the teacher guide; reads everything a student receives
    ONLY=<lesson with media> $N/screen.mjs web   # the real YouTube and podcast players; needs the internet
    node tests/qa/lesson-canvas/check.mjs /path/to/lessons/<id>

Not tested here: real phones, the live Ably service, Netlify Blobs under load.
Lessons open only in a class that the director gave the lesson's course (`netlify/lib/class-course.mjs`). `IF_CANVAS=off` switches
the feature off for the whole site; without lessons in the store the room is as before.
