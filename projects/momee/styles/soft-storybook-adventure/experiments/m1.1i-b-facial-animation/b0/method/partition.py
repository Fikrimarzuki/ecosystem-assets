"""Straight-alpha partition, reread verification and feathering. Based on the generic routine
written by Claude Code Fable 5.2 at high effort. Fixed local names and inputs at the call site."""
from pathlib import Path
import hashlib
import numpy as np
from PIL import Image

def source_over(dst: np.ndarray, src: np.ndarray) -> np.ndarray:
    """Composite straight-alpha ``src`` over ``dst`` (Porter-Duff source-over).

    Both arguments are ``uint8`` arrays of shape ``(H, W, 4)``; a new array of
    the same shape is returned. The arithmetic is integer and correctly
    rounded, so wherever one of the two inputs has zero alpha the other one
    passes through bit-exactly.

    Where the resulting alpha is zero the colour is mathematically undefined;
    this function emits RGB ``(0, 0, 0)`` there.
    """
    src_alpha = src[..., 3:].astype(np.uint32)
    dst_alpha = dst[..., 3:].astype(np.uint32)

    # Weights of each input, both scaled by 255; their sum is 255 * out_alpha.
    src_weight = src_alpha * 255
    dst_weight = dst_alpha * (255 - src_alpha)
    total = src_weight + dst_weight

    colour = (src[..., :3].astype(np.uint32) * src_weight
              + dst[..., :3].astype(np.uint32) * dst_weight)
    divisor = np.maximum(total, 1)  # colour is 0 wherever total is 0
    rgb = (2 * colour + divisor) // (2 * divisor)
    alpha = (total + 127) // 255

    return np.concatenate([rgb, alpha], axis=-1).astype(np.uint8)

def _save_png_exclusive(pixels, path):
    with Path(path).open("xb") as f:
        Image.fromarray(pixels).save(f,format="PNG")

def _load_rgba(path: Path, shape: tuple) -> np.ndarray:
    """Reopen a PNG written by this module and return its RGBA bytes."""
    with Image.open(path) as image:
        if image.mode != "RGBA":
            raise RuntimeError(f"{path.name} reopened with mode {image.mode!r}")
        pixels = np.array(image)
    if pixels.shape != shape:
        raise RuntimeError(f"{path.name} reopened with shape {pixels.shape}")
    return pixels


def _cut_layer(source: np.ndarray, region: np.ndarray) -> np.ndarray:
    """Source bytes inside ``region``, ``(0, 0, 0, 0)`` everywhere else."""
    return np.where(region[..., None], source, np.uint8(0))


def _bbox(mask: np.ndarray):
    """Bounding box of the True pixels of ``mask``, or ``None`` if empty."""
    rows = np.flatnonzero(mask.any(axis=1))
    if rows.size == 0:
        return None
    columns = np.flatnonzero(mask.any(axis=0))
    return [int(columns[0]), int(rows[0]), int(columns[-1]) + 1, int(rows[-1]) + 1]


def _sha256_file(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def _sha256_pixels(pixels: np.ndarray) -> str:
    """Digest of the raw pixel bytes in row-major order."""
    return hashlib.sha256(np.ascontiguousarray(pixels).tobytes()).hexdigest()

def write_partition(source, label_map, names, directory):
    height,width=source.shape[:2]
    directory=Path(directory)
    directory.mkdir(parents=True,exist_ok=True)
    layer_paths=[directory / (name+".png") for name in names]
    composite_path=directory / "composite.png"
    difference_path=directory / "difference.png"
    if any(p.exists() for p in [*layer_paths,composite_path,difference_path]):
        raise FileExistsError("An output already exists")
    for label, path in enumerate(layer_paths):
        _save_png_exclusive(_cut_layer(source, label_map == label), path)

    # Reopen every layer and accumulate the evidence one layer at a time.
    visible = source[..., 3] > 0
    occupancy = np.zeros((height, width), np.uint32)    # layers with any non-zero byte
    alpha_cover = np.zeros((height, width), np.uint32)  # layers with non-zero alpha
    union = np.zeros_like(source)       # bitwise OR of all layers
    composite = np.zeros_like(source)   # source-over, label 0 at the bottom
    layer_stats = []

    for label, (name, path) in enumerate(zip(names, layer_paths)):
        layer = _load_rgba(path, source.shape)
        region = label_map == label
        layer_visible = layer[..., 3] > 0

        occupancy += layer.any(axis=-1)
        alpha_cover += layer_visible
        union |= layer
        composite = source_over(composite, layer)

        layer_stats.append({
            "label": label,
            "name": name,
            "filename": path.name,
            "sha256": _sha256_file(path),
            "pixel_sha256": _sha256_pixels(layer),
            "bbox": _bbox(region),
            "visible_bbox": _bbox(layer_visible),
            "pixel_count": int(np.count_nonzero(region)),
            "visible_pixel_count": int(np.count_nonzero(layer_visible)),
            "matches_labels": bool(np.array_equal(layer, _cut_layer(source, region))),
        })

    overlap = occupancy > 1
    uncovered = visible & (alpha_cover == 0)
    visible_equal = (np.array_equal(composite[..., 3], source[..., 3])
                     and np.array_equal(composite[visible, :3], source[visible, :3]))
    invisible_rgb_equal = np.array_equal(union[~visible, :3], source[~visible, :3])

    # Source-over cannot carry colour under zero alpha, so the saved composite
    # takes those RGB bytes from the union of the (disjoint) layers instead.
    assembled = composite.copy()
    hidden = composite[..., 3] == 0
    assembled[hidden, :3] = union[hidden, :3]
    _save_png_exclusive(assembled, composite_path)

    reopened = _load_rgba(composite_path, source.shape)
    difference = np.abs(reopened.astype(np.int16) - source.astype(np.int16))
    difference = difference.max(axis=-1).astype(np.uint8)
    _save_png_exclusive(difference, difference_path)

    checks = {
        "layers_match_labels": all(entry["matches_labels"] for entry in layer_stats),
        "disjoint": not overlap.any(),
        "covers_visible": not uncovered.any(),
        "visible_equal": visible_equal,
        "invisible_rgb_equal": invisible_rgb_equal,
        "composite_identical": not difference.any(),
    }
    checks = {name: bool(passed) for name, passed in checks.items()}

    stats = {
        "ok": all(checks.values()),
        "checks": checks,
        "size": [width, height],
        "source": {
            "pixel_sha256": _sha256_pixels(source),
            "visible_bbox": _bbox(visible),
            "visible_pixel_count": int(np.count_nonzero(visible)),
            "invisible_pixel_count": int(np.count_nonzero(~visible)),
            "invisible_nonzero_rgb_pixel_count": int(
                np.count_nonzero(~visible & source[..., :3].any(axis=-1))),
        },
        "layers": layer_stats,
        "overlap_pixel_count": int(np.count_nonzero(overlap)),
        "uncovered_visible_pixel_count": int(np.count_nonzero(uncovered)),
        "composite": {
            "filename": composite_path.name,
            "sha256": _sha256_file(composite_path),
            "pixel_sha256": _sha256_pixels(reopened),
            "bbox": _bbox(reopened[..., 3] > 0),
        },
        "difference": {
            "filename": difference_path.name,
            "sha256": _sha256_file(difference_path),
            "bbox": _bbox(difference > 0),
            "max": int(difference.max()),
            "differing_pixel_count": int(np.count_nonzero(difference)),
        },
    }


    if not stats['ok']:
        raise ValueError(stats['checks'])
    return stats

def _capped_squared_distance(core: np.ndarray, reach: int) -> np.ndarray:
    """Squared Euclidean distance from each pixel to the nearest core pixel.

    Exact for every pixel within ``reach`` of the core; all other pixels get
    a value of at least ``(reach + 1) ** 2``. Runs in ``O(reach)`` array passes.
    """
    far = (reach + 1) ** 2

    # Pass 1: squared distance to the nearest core pixel in the same column.
    column = np.where(core, 0, far).astype(np.int64)
    for step in range(1, reach + 1):
        cost = step * step
        column[step:] = np.minimum(column[step:], np.where(core[:-step], cost, far))
        column[:-step] = np.minimum(column[:-step], np.where(core[step:], cost, far))

    # Pass 2: combine the column distances of neighbouring columns.
    squared = column.copy()
    for step in range(1, reach + 1):
        cost = step * step
        squared[:, step:] = np.minimum(squared[:, step:], column[:, :-step] + cost)
        squared[:, :-step] = np.minimum(squared[:, :-step], column[:, step:] + cost)
    return squared

def feather_core(core, allowed, radius):
    if (core & ~allowed).any():
        raise ValueError("Protected pixel in replacement core")
    squared=_capped_squared_distance(core,radius)
    edge=allowed & ~core & (squared<=radius**2)
    mask=np.zeros(core.shape,np.uint8)
    mask[edge]=np.rint(255*(1-np.sqrt(squared[edge])/(radius+1))).astype(np.uint8)
    mask[core]=255
    return mask

