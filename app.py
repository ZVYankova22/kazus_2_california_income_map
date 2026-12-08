from pathlib import Path

from flask import Flask

DOCS_DIR = Path(__file__).resolve().parent / "docs"

app = Flask(
    __name__,
    static_folder=str(DOCS_DIR),
    static_url_path="",
)


@app.get("/")
def index():
    return app.send_static_file("index.html")


if __name__ == "__main__":
    app.run()
