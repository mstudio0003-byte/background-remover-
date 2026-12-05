from io import BytesIO
from pathlib import Path

from flask import Flask, jsonify, render_template, request, send_file
from PIL import Image, UnidentifiedImageError
from rembg import new_session, remove

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 20 * 1024 * 1024  # 20 MB
ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "tif", "tiff"}
_session = None


def get_session():
    """Load U²-Net once and reuse it for subsequent requests."""
    global _session
    if _session is None:
        _session = new_session("u2net")
    return _session


@app.get("/")
def index():
    return render_template("index.html")


@app.post("/remove-background")
def remove_background():
    uploaded = request.files.get("image")
    if not uploaded or not uploaded.filename:
        return jsonify(error="Please choose an image first."), 400

    extension = Path(uploaded.filename).suffix.lower().lstrip(".")
    if extension not in ALLOWED_EXTENSIONS:
        return jsonify(error="Unsupported file type. Upload PNG, JPG, JPEG or TIFF."), 400

    try:
        raw = uploaded.read()
        if not raw:
            return jsonify(error="The selected file is empty."), 400

        # Verify the input before sending it to the AI model.
        with Image.open(BytesIO(raw)) as image:
            image.verify()

        result = remove(raw, session=get_session(), force_return_bytes=True)
        output = BytesIO(result)
        output.seek(0)

        return send_file(
            output,
            mimetype="image/png",
            as_attachment=False,
            download_name="background-removed.png",
        )
    except (UnidentifiedImageError, OSError):
        return jsonify(error="This image could not be read. Please try another file."), 400
    except Exception:
        app.logger.exception("Background removal failed")
        return jsonify(error="Background removal failed. Please try again."), 500


@app.errorhandler(413)
def file_too_large(_error):
    return jsonify(error="File is too large. Maximum upload size is 20 MB."), 413


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)

