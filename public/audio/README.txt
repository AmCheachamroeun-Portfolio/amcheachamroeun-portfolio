VOICE NARRATION (About Me)

1. RECORDINGS — put them here with exactly these names:

     about-en.mp3       English
     about-km.mp3       Khmer
     about-zh-CN.mp3    Chinese (Mandarin)

   Read the four paragraphs of content.about.paragraphs in src/i18n/locales/<lang>.json.
   Suggested export: MP3, mono, 64-96 kbps. No code change is needed.
   Or generate them (optional, free, unofficial service; needs internet). In the project folder:
     python3 -m venv ~/.venvs/tts
     ~/.venvs/tts/bin/pip install edge-tts
     ~/.venvs/tts/bin/python scripts/generate-narration.py
   If a download fails, your existing recording and narration.json are left as they were.

2. narration.json — optional notes about each recording:

     {
       "km": {
         "outdated": true
       },
       "en": {
         "version": 2,
         "paragraphStarts": [0, 12.4, 31.0, 47.8]
       }
     }

   outdated         the recording was made from older text. It is then used only when the
                    visitor's browser has no voice for that language, and is labelled as older.
   paragraphStarts  the second at which each paragraph begins (one number per paragraph).
                    Enables paragraph highlighting while the recording plays.
   version          change it whenever you replace a file, so browsers fetch the new one
                    (audio is cached for 7 days).

   IMPORTANT: after replacing about-km.mp3, delete the "outdated" line for "km".

3. WHAT VISITORS HEAR, in this order
     a current recording  ->  a voice installed in their browser  ->  an outdated recording
   A browser voice has no real length, so no duration or seeking is shown for it.
