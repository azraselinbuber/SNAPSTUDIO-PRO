from flask import Flask, render_template, request, jsonify, send_file, abort
from pathlib import Path
from werkzeug.utils import secure_filename
from PIL import Image
from io import BytesIO
import sqlite3, uuid, base64, re, os
from datetime import datetime

BASE = Path(__file__).resolve().parent
STORAGE = BASE / "storage"
PHOTOS = STORAGE / "photos"
EXPORTS = STORAGE / "exports"
for p in (STORAGE, PHOTOS, EXPORTS): p.mkdir(parents=True, exist_ok=True)
DB = STORAGE / "snapstudio.db"
app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 30 * 1024 * 1024

def db():
    con = sqlite3.connect(DB)
    con.row_factory = sqlite3.Row
    return con

def init_db():
    with db() as con:
        con.execute("""CREATE TABLE IF NOT EXISTS photos (
            id TEXT PRIMARY KEY, filename TEXT NOT NULL, title TEXT DEFAULT '',
            created_at TEXT NOT NULL, favorite INTEGER DEFAULT 0,
            width INTEGER, height INTEGER
        )""")
        con.execute("""CREATE TABLE IF NOT EXISTS settings (
            key TEXT PRIMARY KEY, value TEXT NOT NULL
        )""")
init_db()

def decode_image(data_url):
    if not isinstance(data_url, str) or not data_url.startswith("data:image/"):
        raise ValueError("Geçerli bir görsel verisi gönderilmedi.")
    header, encoded = data_url.split(",", 1)
    raw = base64.b64decode(encoded, validate=True)
    im = Image.open(BytesIO(raw)).convert("RGB")
    if im.width > 5000 or im.height > 5000:
        raise ValueError("Görsel boyutu çok büyük.")
    return im

@app.get("/")
def home(): return render_template("index.html")

@app.get("/booth")
def booth(): return render_template("booth.html")

@app.get("/editor")
def editor(): return render_template("editor.html")

@app.get("/gallery")
def gallery(): return render_template("gallery.html")

@app.get("/studio")
def studio(): return render_template("studio.html")

@app.get("/api/photos")
def photos():
    with db() as con:
        rows = con.execute("SELECT * FROM photos ORDER BY created_at DESC").fetchall()
    return jsonify([dict(r) for r in rows])

@app.post("/api/photos")
def save_photo():
    data = request.get_json(force=True)
    try:
        im = decode_image(data.get("image", ""))
    except Exception as e:
        return jsonify(error=str(e)), 400
    pid = uuid.uuid4().hex
    filename = pid + ".jpg"
    im.save(PHOTOS / filename, "JPEG", quality=94, optimize=True)
    title = str(data.get("title", "Anı"))[:80]
    with db() as con:
        con.execute("INSERT INTO photos(id,filename,title,created_at,width,height) VALUES(?,?,?,?,?,?)",
                    (pid, filename, title, datetime.now().isoformat(timespec="seconds"), im.width, im.height))
    return jsonify(id=pid, filename=filename)

@app.get("/media/<photo_id>")
def media(photo_id):
    with db() as con:
        row = con.execute("SELECT filename FROM photos WHERE id=?", (photo_id,)).fetchone()
    if not row: abort(404)
    return send_file(PHOTOS / row["filename"], mimetype="image/jpeg")

@app.post("/api/photos/<photo_id>/favorite")
def favorite(photo_id):
    with db() as con:
        row = con.execute("SELECT favorite FROM photos WHERE id=?", (photo_id,)).fetchone()
        if not row: return jsonify(error="Fotoğraf bulunamadı"), 404
        new = 0 if row["favorite"] else 1
        con.execute("UPDATE photos SET favorite=? WHERE id=?", (new, photo_id))
    return jsonify(favorite=new)

@app.delete("/api/photos/<photo_id>")
def delete_photo(photo_id):
    with db() as con:
        row = con.execute("SELECT filename FROM photos WHERE id=?", (photo_id,)).fetchone()
        if not row: return jsonify(error="Fotoğraf bulunamadı"), 404
        con.execute("DELETE FROM photos WHERE id=?", (photo_id,))
    (PHOTOS / row["filename"]).unlink(missing_ok=True)
    return jsonify(ok=True)

@app.get("/api/settings")
def get_settings():
    with db() as con:
        rows = con.execute("SELECT key,value FROM settings").fetchall()
    return jsonify({r["key"]:r["value"] for r in rows})

@app.post("/api/settings")
def set_settings():
    values = request.get_json(force=True)
    with db() as con:
        for k,v in values.items():
            if k in {"countdown","shots","mirror","sound","quality","theme"}:
                con.execute("INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
                            (k, str(v)[:100]))
    return jsonify(ok=True)

@app.post("/api/export")
def export_image():
    data = request.get_json(force=True)
    try: im = decode_image(data.get("image",""))
    except Exception as e: return jsonify(error=str(e)), 400
    fmt = str(data.get("format","png")).lower()
    if fmt not in ("png","jpg","jpeg"): fmt = "png"
    name = "snapstudio_" + datetime.now().strftime("%Y%m%d_%H%M%S") + "." + ("jpg" if fmt in ("jpg","jpeg") else "png")
    path = EXPORTS / name
    if fmt in ("jpg","jpeg"): im.save(path, "JPEG", quality=95)
    else: im.save(path, "PNG", optimize=True)
    return send_file(path, as_attachment=True, download_name=name)

@app.get("/health")
def health(): return jsonify(status="ok", app="SNAPSTUDIO Studio")

if __name__ == "__main__":
    print("\\nSNAPSTUDIO Studio is ready: http://127.0.0.1:5000\\n")
    app.run(host="127.0.0.1", port=5000, debug=False)
