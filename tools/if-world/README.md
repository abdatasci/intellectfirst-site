# Shared 3D kit for the game adventures

`src/` holds the people, places, textures and sounds that the adventures in `tools/if-*` share. Everything is drawn or
generated in code; the only library is three.js (see LICENSES.md). To rebuild an adventure:

    cd tools/if-world && npm ci        # once
    cd ../if-street && node build.mjs  # writes a/city-tycoon/street/
