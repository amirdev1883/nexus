"""Bounded Linux document parser. Run in a separate Python process."""

import resource
import sys
from pathlib import Path
from zipfile import ZipFile


def parse(path: Path, ext: str) -> str:
    if ext == ".pdf":
        from pypdf import PdfReader

        return "\n".join(
            f"Page {i + 1}\n{p.extract_text()}"
            for i, p in enumerate(PdfReader(path).pages)
        )
    if ext == ".docx":
        from docx import Document

        with ZipFile(path) as archive:
            if sum(x.file_size for x in archive.infolist()) > 30000000:
                raise ValueError
        return "\n".join(p.text for p in Document(str(path)).paragraphs)

    raise ValueError


if __name__ == "__main__":
    resource.setrlimit(resource.RLIMIT_CPU, (8, 9))
    resource.setrlimit(resource.RLIMIT_AS, (512 * 1024**2, 512 * 1024**2))
    text = parse(Path(sys.argv[1]), sys.argv[2])
    if len(text) > 2000000:
        raise ValueError
    sys.stdout.buffer.write(text.encode())
