"""Verify the original milestone manifests and the two workspace runtime inputs."""
from hashlib import sha256
from pathlib import Path
import json
import os

ROOT = Path(__file__).resolve().parents[1]
EXP = ROOT.parent
packets = [
    "m1.2a-full-body-mom",
    "m1.2b0-full-body-layer-preparation",
    "m1.2b1-full-body-facial-adaptation/b1a",
    "m1.2b1-full-body-facial-adaptation/b1b",
    "m1.2c0-full-body-motion-prototype",
    "m1.2c1a-arm-preparation",
    "m1.2c1b0-static-greeting-pose",
    "m1.2c1b1-first-waving-animation",
    "m1.2c1b2-intermediate-greeting-pose",
    "m1.2c1b3-complete-greeting-motion",
    "m1.2c1b4a-lower-arm-transition-refinement",
    "m1.2c1b4b-lower-arm-transition-artwork",
]
records = {}
for packet in packets:
    directory = EXP / packet
    manifest = directory / "SHA256SUMS"
    count = 0
    for line in manifest.read_text().splitlines():
        expected, filename = line.split(maxsplit=1)
        digest = sha256((directory / filename.lstrip("*")).read_bytes()).hexdigest()
        if digest != expected:
            raise ValueError(f"Source mismatch: {packet}/{filename}")
        count += 1
    records[packet] = {"verified": count, "manifestSha256": sha256(manifest.read_bytes()).hexdigest()}

extra = [ROOT / "../../../../review/m1.0h/bedroom-composition-study-v2.room-only.@1x.png",
         ROOT / "../../../../../../../app-momee/apps/web/node_modules/phaser/dist/phaser.min.js"]
hashes = {os.path.relpath(p, ROOT): sha256(p.read_bytes()).hexdigest() for p in extra}
report = {"sourceEntriesVerified": sum(p["verified"] for p in records.values()),
          "manifestsRelativeToExperiments": records, "additionalInputSha256RelativeToExperiment": hashes}
assert report["sourceEntriesVerified"] == 343
(ROOT / "review/source-verification.json").write_text(json.dumps(report, indent=2) + "\n")
print("Verified", report["sourceEntriesVerified"], "source entries across", len(records), "manifests.")

