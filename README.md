# iClicker Alert

Turns the page red and plays a repeating alarm when a new iClicker question
loads, so you notice it from another tab.
- um also usage note, it also randomly autopicks an option, which immediately stops the alarm, so turn your volume UP because it doesn't actually repeat for that long. if this bugs you, fork it yourself <3

## Install

1. Open `chrome://extensions`
2. Turn on **Developer mode** (top right)
3. Click **Load unpacked** and pick this folder
4. Reload `student.iclicker.com` if it was already open

## Use

Leave a tab open on `student.iclicker.com`. When a question appears the page
background flashes red and a three-tone alarm loops every second. Click
anywhere to clear the colour and stop the sound.

It also picks a random enabled choice about a second after the question loads,
so something is submitted even if you're slow to get back to the tab. To turn
that off, delete the `selectRandomOption` call in `onNewQuestion`.

## How it works

iClicker is a single-page app, so there is no page load to hook. `content.js`
watches for the URL changing instead, four ways at once:

- `hashchange` and `popstate` events
- `history.pushState` / `history.replaceState`, wrapped to fire the same handler
- a 300 ms `setInterval` as a fallback for anything the above miss

A change counts as a new question when the new URL contains `question/` or
`/poll`.

The alarm is generated with the Web Audio API rather than shipped as an audio
file, which keeps the extension two files and no assets.

## If it breaks

Two things to check in `content.js`: `shouldAlert` (the URL patterns iClicker
uses for questions) and the `button[id^="multiple-choice-"]` selector in
`selectRandomOption`.
