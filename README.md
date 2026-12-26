# Tianguis: Mexican Spanish

A story game that teaches beginner Mexican Spanish to English speakers. It runs in the browser, installs to a phone's home screen, works offline and keeps progress on the device. No accounts, no server, no build step.

Chapter 1, *La campana*: a village bell disappears on fiesta day, and you find it by talking to people. Every clue turns on a real feature of Mexican Spanish. Five practice games keep the words in memory.

## Put it online with GitHub Pages

1. Create a public repository on GitHub.
2. Upload every file in this folder to the top level of the repository.
3. Open **Settings > Pages**, choose **Deploy from a branch**, then **main** and **/ (root)**, and save.
4. After a minute or two the app is at `https://YOUR-NAME.github.io/YOUR-REPO/`.
5. Open it on your phone. iPhone: Share, then Add to Home Screen. Android: menu, then Install app or Add to Home screen.

## Files

| File | What it holds |
|---|---|
| `content.js` | Every word, verb, sentence and explanation. Edit this to correct or add Spanish. |
| `story.js` | Chapter 1: every scene, line, choice and word meaning |
| `art.js` | The characters and places, drawn in code |
| `app.js` | The story engine, five practice games, answer checking and review schedule |
| `style.css` | Colors and layout |
| `fonts/` | One typeface per character, bundled so the app works offline (licenses in `LICENSES.txt`) |
| `sw.js` | Offline support. Raise the number in `CACHE` after any change. |

Keep existing `id` values in `content.js`, because saved progress is attached to them.

## Secret scenes

Four scenes sit outside the main story. Each opens in a different way: finishing the chapter, being kind to everyone, offending at least two people, or looking at every object. They are in `SECRETS` in `story.js`.

## How the review schedule works

A correct answer moves an item up only if it was due. Waits grow from 10 minutes to 1, 3, 7, 16 and 35 days. A miss halves the item's level and brings it back in the same round. New items slow down once 6 reviews are waiting and stop at 14, so reviews never pile up. "Recalled after a day+" on the home screen counts only answers given after a wait of at least a day.

## Learn first, then prove it

The first time through a scene, English help is on: short lessons before each new idea, English under the dialogue and meanings on the word tiles. Replays start with it off, and a clean replay earns the gold border. In practice, new words, sentences and verbs are shown before they are asked.

## Rank

Rank counts only items remembered after a wait of a day or more, so it can't be farmed by replaying easy scenes. Doña Chela's questions in the last scene come from the topics where the player slips most.

## Known limits

- Audio uses the phone's own Spanish voice. If none is installed, the listening game shows text.
- Speaking is self-graded. The app does not record or score your accent.
- Lessons cover the present tense and "going to" at beginner level.
- The Spanish has not yet been reviewed by a native speaker.
