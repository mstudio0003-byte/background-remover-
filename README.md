# AI Image Background Remover

A local web app built with HTML, CSS, JavaScript and Python Flask. It uses `rembg` with the U²-Net model to create transparent PNG images.

## Features

- Drag-and-drop or file-picker upload
- PNG, JPG, JPEG and TIFF input (up to 20 MB)
- AI background removal using U²-Net
- Original and transparent-result previews
- Download the result as a transparent PNG
- Responsive layout inspired by the supplied reference screenshot
- Processing runs on your own Python server; images are not stored in an app gallery

## Requirements

- Python 3.11–3.13 recommended
- Internet access on the first run so rembg can download its model
- CPU is supported; processing speed depends on your computer

## Windows setup

Open Command Prompt or PowerShell in this project folder:

```powershell
py -3.11 -m venv .venv
.venv\Scripts\activate
python -m pip install --upgrade pip
pip install -r requirements.txt
python app.py
```

Then open **http://127.0.0.1:5000** in your browser.

## macOS / Linux setup

```bash
python3.11 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
pip install -r requirements.txt
python app.py
```

Then open **http://127.0.0.1:5000**.

## First run

The first background-removal request may take longer because the U²-Net model is downloaded and initialized. Later requests reuse the loaded model.

## Notes

- The output is always PNG so transparency is preserved.
- The Flask development server is intended for local testing. For public deployment, use a production WSGI server, HTTPS, request limits and suitable CPU/RAM.
- Do not expose the development server directly to the public internet.
