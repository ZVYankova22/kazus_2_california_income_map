from pathlib import Path
import json, shutil
root = Path(__file__).resolve().parent
source = root / "california_income_map" / "web"
dest = root / "docs" / "model"
if not (source / "model.json").is_file():
    raise SystemExit("Run notebook export cell first: missing california_income_map/web/model.json")
manifest = json.loads((source / "model.json").read_text(encoding="utf-8"))
files = ["model.json", "preprocessing.json"] + [p for g in manifest["weightsManifest"] for p in g["paths"]]
for name in files:
    if not (source / name).is_file():
        raise SystemExit(f"Missing export file: {name}")
for name in files:
    target = dest / name
    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(source / name, target)
print("Copied:", ", ".join(files))
