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
| `sounds.js` | Pronunciation notes and syllables, worked out from spelling. |
| `voice.js` | The Say it sheet: recording, comparing, and the optional word check. |
| `sw.js` | Offline support and updates. After any change, raise the number in `CACHE` here and `VERSION` in `app.js` to match, then upload every file. Open apps then show an update button. If the files don't match, phones keep the version they have. |

Keep existing `id` values in `content.js`, because saved progress is attached to them.

## The town

After chapter 1 the player buys San Jacinto for one peso and rebuilds it. Each lot (`LOTS` in `story.js`) costs pesos and opens with a conversation from a real setting: bakery, salon, doctor, clothes shop, vet, restaurant, bank, police station. Festivals and rival towns are lots too (`event`), and open once the town is ready. Population is 900, plus the people each building brings, plus 12 for every item remembered after a day or more. The long goal is to pass Mexico City (9,216,407, INEGI Encuesta Intercensal 2025).

## Tabs

The home screen has five tabs (`PAGE` in `app.js`): Goals (main and side goals, next step), Practice (Review, Learn new and Guides), Town (buildings, festivals, gifts), Story (scenes, secrets, people) and You (look, rank, settings, backup).

## The player's character

Players build a character with free basics. Every option is in `LOOKS` in `story.js`. Anything also listed in `MINE` is bought in Spanish: basics from Don Beto, clothes at the clothes shop, hair at the salon, pets at the vet. In dialogue, `~` becomes -o or -a to match how the player wants to be described.

## What pesos are for

Practice earns pesos, and pesos buy things for the town (`SHOP` in `story.js`), ordered in Spanish at Don Beto's stall. Each purchase then appears in the story. A right answer pays $6 if it was remembered for a day or more, $2 if it was new or due, and $1 if it wasn't due. Story rewards are paid once, so replaying doesn't earn more. Pesos never buy rank, hints or story.

## Secret scenes

Four scenes sit outside the main story. Each opens in a different way: finishing the chapter, being kind to everyone, offending at least two people, or looking at every object. They are in `SECRETS` in `story.js`.

## How the review schedule works

A correct answer moves an item up only if it was due. Waits grow from 10 minutes to 1, 3, 7, 16, 35, 90 and 180 days. A miss halves the item's level and brings it back in the same round. Review rounds hold only things already met, and learning rounds only new ones: 5 at a time, 3 once 6 reviews are waiting, and none from 14, so reviews never pile up. Each answer is saved as it is given, so leaving a round early loses nothing. Vacation mode (`S.away`) stops reviews and new words; coming back moves every due date later by the time away. "Recalled after a day+" on the home screen counts only answers given after a wait of at least a day.

## Learn first, then prove it

The first time through a scene, English help is on: short lessons before each new idea, English under the dialogue and meanings on the word tiles. Replays start with it off, and any run with no mistakes, first time or replay, earns the gold border. In practice, new words, sentences and verbs are shown before they are asked.

## Rank

Rank counts only items remembered after a wait of a day or more, so it can't be farmed by replaying easy scenes. Doña Chela's questions in the last scene come from the topics where the player slips most.

## Known limits

- Audio uses the phone's own Spanish voice. If none is installed, the listening game shows text.
- Speaking is self-graded. The app does not record or score your accent.
- Lessons cover the present tense and "going to" at beginner level.
- The Spanish has not yet been reviewed by a native speaker.

## Say it: recording and the word check

`voice.js` holds the **Say it** sheet. Recording uses the phone's microphone; clips stay in memory and are deleted when the sheet closes. They are never saved or uploaded by this app.

**Check my words** uses the browser's speech recognition where it exists. The browser may send audio to Apple or Google. It reports which words were understood, not how good an accent is, and it is unreliable in iPhone home-screen apps, so it is optional, never affects pesos or progress, and turns itself off after two failures in a row.

## Add to Home Screen banner

`SETUP` in `app.js` works out the device and browser and `HOW` holds the steps for each. Chrome on Android and desktop installs with one tap. Not now hides the banner for 3 days; Don't show again hides it for good (localStorage key `tianguis-banner`). iPhones, iPads and Mac Safari keep an installed app's storage apart from the browser's, so the steps start by copying progress and the new app offers to paste it.

## Security

`index.html` carries a Content Security Policy: only this site's own files can run, and the page can't send data anywhere else. Backups are checked field by field before use (`clean` in `app.js`), and anything typed is stripped before it reaches the page. All sites under the same `username.github.io` address share browser storage, so don't host code you don't trust there.
