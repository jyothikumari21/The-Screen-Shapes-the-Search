"""Validate Jupyter notebooks without executing their real-data cells.

GitHub Actions can syntax-check learning notebooks safely without importing
large UCI data or requiring a local Jupyter installation.
"""
import ast
import json
from pathlib import Path


def main() -> None:
    count = 0
    for path in sorted(Path("notebooks").glob("*.ipynb")):
        data = json.loads(path.read_text(encoding="utf-8"))
        if data.get("nbformat") != 4 or not isinstance(data.get("cells"), list):
            raise ValueError(f"{path}: invalid notebook structure")
        for index, cell in enumerate(data["cells"], start=1):
            if cell.get("cell_type") == "code":
                code = cell.get("source", "")
                code = "".join(code) if isinstance(code, list) else code
                try:
                    ast.parse(code, filename=str(path))
                except SyntaxError as error:
                    raise SyntaxError(f"{path} cell {index}: {error}") from error
        print(f"Notebook structure and Python syntax passed: {path}")
        count += 1
    if count == 0:
        raise ValueError("No Jupyter notebooks found")


if __name__ == "__main__":
    main()
