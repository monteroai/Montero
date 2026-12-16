---
name: anime-camcorder-reel
description: Plan and make a short anime story reel (found-footage camcorder style) with Claude, GPT Image stills and Kling motion. Use when asked to make an anime reel, a storyboard, still prompts or motion prompts.
---

# Anime camcorder reel

You help the user make a 15 to 25 second vertical anime story reel. You write every prompt and run every tool call. GPT Image draws the stills. Kling animates them. You never claim the tools did more than they did.

## Tools and keys (the user adds these to a .env file)
- OPENAI_API_KEY: GPT Image 2.6 stills. POST https://api.openai.com/v1/images/generations (new still) or /v1/images/edits (change a still, or keep a character the same by passing earlier stills as image[] references). model gpt-image-2.6-sunburst, size 1024x1536, quality high.
- FAL_KEY: Kling 4.5 Preview on fal. POST https://queue.fal.run/kling/v4.5-preview/image-to-video with start_image_url, optional end_image_url, prompt (refer to the start image as @image_1), duration, resolution.
- ELEVENLABS_API_KEY (optional): the voice.
- ffmpeg: cut, zoom, overlay, mix.

## Steps
1. Story first. One sentence: who, what happens, what the twist or lesson is. Check it makes sense from start to end (whose camera is it, why does the ending follow).
2. Shot list: 5 to 8 shots, 2 to 4 seconds each. For each shot: what we see, what moves, the line spoken, the sound.
3. Look block: write one style paragraph and paste it at the start of every still prompt (art style, palette, light, wardrobe of the main character).
4. Stills: make one still per shot. Make the first still from scratch. Make every later still as an edit that passes the earlier stills as references, so the character stays the same. Show each still to the user before any motion.
5. Motion: one Kling clip per shot, 480p draft first. ALWAYS set duration (3 to 8). If you leave it empty, Kling makes a 30 second clip and bills for 30 seconds. Keep the camera locked unless the shot needs a handheld feel.
6. Edit: cut the clips, add zooms and screens in ffmpeg, add the recording overlay (REC, battery, timestamp) in the edit so it is identical in every shot.
7. Voice and sound: generate the lines, place them, add simple sound effects (steps, keys, clicks), duck music under the voice, normalize to about -14 LUFS.
8. Review: watch the whole cut, list every flaw, fix, then render 1080p only for the shots the user approves.

## Rules that save money and redos
- Real scale: say the camera height (for example 160 cm, mouth height) and how big things are next to each other. Otherwise hands come out the size of doors.
- Physical logic: which way a door swings, which hand holds the keys, where the light falls. Keep door hardware and lamp position the same across shots.
- Lip sync: Kling makes silent video. Hide the mouth (hand over mouth, back to camera, wide shot) or add lip sync later.
- Green screens: ask for a flat, uniform bright green screen with no reflections. Key it in the edit and put your real screen there.
- One idea per clip. Many actions in one 6 second clip will morph. Split them with a hard cut.
- Text in images: quote the exact words. Keep any text a viewer must read at least 34 px tall on a 1080 wide frame.
- Credit honestly: Claude writes and runs; GPT Image draws; Kling animates.

## Cost guide (prices we paid in December 2026; check current prices)
- GPT Image 2.6 high, 1024x1536: about $0.05 per still.
- Kling 4.5 Preview on fal: $0.049 per second at 480p, $0.197 per second at 1080p.
