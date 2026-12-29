# The end of a General English lesson: "Play & review"
Director, 29 Dec 2026: no "Word race", Alias, Charades or Memory slides in any lesson. One optional last page with one or two active IF Games takes their place, on the same slide number, so progress and links stay valid.

After tools/slides/build-ge.py or tools/ifge-*/build.py:
1. Take the project folder general-english/play-and-review/ (private project files): plan (long.txt, ifge.txt: the games and the task for each lesson), old.py, play_review.py, games.json.
2. `python3 old.py <repo>/lessons <out>` makes the page, the PowerPoint slide, steps.json, index and qr-links entries for the changed lessons.
3. Copy <out> into lessons/, delete the files named in each remove.txt, and merge index.json and qr-links.json.
Only games and addresses from games.json may be used. Never an archived game.
