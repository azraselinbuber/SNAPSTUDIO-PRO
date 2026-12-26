# SNAPSTUDIO Studio

A locally hosted photo booth and creative photo studio built with Python, Flask, SQLite, Pillow and browser camera APIs.

## Features
- Browser webcam preview, camera selection, mirror mode and capture countdown
- Single or multi-shot sessions (1, 3, 4 or 6 shots)
- Photo strip templates and collage layouts
- Editor with filters, brightness, contrast, saturation, crop/rotate, text and draggable stickers
- Persistent local gallery with favorites and deletion
- PNG/JPEG export
- Local SQLite metadata and local photo storage; images are not uploaded to a third-party service
- Responsive interface and settings persistence

## Run on Windows
1. Extract the ZIP.
2. Open the `SNAPSTUDIO_STUDIO` folder in Cursor.
3. Open Terminal and run:

```powershell
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe app.py
```

4. Open http://127.0.0.1:5000

Camera access works on localhost. Allow camera permission in the browser. Keep the terminal open while using the app; press Ctrl+C to stop it.

## Notes
The app stores images in `storage/photos` and exports in `storage/exports`. It does not send photos to external services. This is a functional starter studio, designed to be extended; browser camera access depends on device/browser permissions.
