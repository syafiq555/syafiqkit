import io
import sys
import zipfile

import docx_to_md
import xlsx_to_md

MAX_DEPTH = 3


def sections(z, depth=1):
    parts = []
    for name in sorted(z.namelist()):
        if not name.startswith(("word/embeddings/", "xl/embeddings/", "ppt/embeddings/")) or name.endswith("/"):
            continue
        data = z.read(name)
        label = name.rsplit("/", 1)[-1]
        body = convert(data, depth)
        if body is None:
            print(f"EMBEDDED OBJECT not converted: {name} ({len(data)} bytes)", file=sys.stderr)
            body = f"_(not converted: {len(data)} bytes. Unzip the source file and open `{name}`.)_"
        parts.append(f"## Embedded file: {label}\n\n{body}")
    return parts


def convert(data, depth):
    if depth > MAX_DEPTH or not zipfile.is_zipfile(io.BytesIO(data)):
        return None
    z = zipfile.ZipFile(io.BytesIO(data))
    names = z.namelist()
    if "word/document.xml" in names:
        main = docx_to_md.Converter(io.BytesIO(data)).convert().strip()
    elif "xl/workbook.xml" in names:
        main = xlsx_to_md.workbook(z, False)
    else:
        return None
    return "\n\n".join([main] + sections(z, depth + 1))
