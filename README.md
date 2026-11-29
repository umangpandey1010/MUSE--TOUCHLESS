# MUSE – touch-free museum guide

Point the camera at an artwork. Gestures:
- ☝️ one finger → Listen (identifies the painting and reads its story aloud)
- ✌️ two fingers → Ask (speak a question; answered about that painting)
- 🤟 three fingers → Explore (story, closer look, similar works, the maker)

## Run it locally
    npm i -g vercel
    vercel dev            # open http://localhost:3000
Keyboard fallback for testing without a camera: press 1, 2 or 3.

## Put it live (about 5 minutes)
1. Create a GitHub repo and push this folder:
       git init && git add . && git commit -m "MUSE v1"
       gh repo create muse-touchless --public --source=. --push
2. Import the repo at vercel.com/new (Vercel detects it automatically).
3. Add the environment variable ANTHROPIC_API_KEY in Project → Settings → Environment Variables.
4. Deploy. Camera and microphone only work over HTTPS, which Vercel provides.

Or from a terminal: `vercel --prod`.

## Notes
- Gesture detection runs on the device (MediaPipe Hands). Only a single frame is sent to the server, and only when you use Listen, Ask or Explore.
- Recognition is by Claude vision. It is good at famous works and general description. For a specific museum's collection, add your own catalogue to the prompt in api/identify.js.
- Speech input needs Chrome, Edge or Safari; other browsers fall back to typing.
