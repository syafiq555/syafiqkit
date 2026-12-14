import io
import re
import sys
import zipfile

import docx_to_md
import xlsx_to_md

MAX_DEPTH = 3


def sections(z, formulas=False, depth=1):
    parts = []
    for name in sorted(z.namelist()):
        if not name.startswith(("word/embeddings/", "xl/embeddings/", "ppt/embeddings/")) or name.endswith("/"):
            continue
        label = name.rsplit("/", 1)[-1]
        try:
            body = convert(z.read(name), formulas, depth)
            problem = None
        except Exception as error:
            body, problem = None, type(error).__name__
        if body is None:
            reason = f"damaged or unreadable, {problem}" if problem else "unsupported type"
            print(f"EMBEDDED OBJECT not converted: {name} ({reason})", file=sys.stderr)
            body = f"_(not converted: {reason}. Unzip the source file and open `{name}`.)_"
        else:
            body = re.sub(r"(?m)^(#{1,5}) ", r"#\1 ", body)
        parts.append(f"## Embedded file: {label}\n\n{body}")
    return parts


def convert(data, formulas, depth):
    if depth > MAX_DEPTH or not zipfile.is_zipfile(io.BytesIO(data)):
        return None
    z = zipfile.ZipFile(io.BytesIO(data))
    names = z.namelist()
    if "word/document.xml" in names:
        main = docx_to_md.Converter(io.BytesIO(data)).convert().strip()
    elif "xl/workbook.xml" in names:
        main = xlsx_to_md.workbook(z, formulas)
    else:
        return None
    return "\n\n".join([main] + sections(z, formulas, depth + 1))
