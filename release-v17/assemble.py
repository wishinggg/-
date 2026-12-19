#!/usr/bin/env python3
"""Reassemble the published Studio95 preview ZIP and verify every byte."""
import argparse
import hashlib
import json
from pathlib import Path
import tempfile

ROOT=Path(__file__).resolve().parent
def main():
    manifest=json.loads((ROOT/'manifest.json').read_text(encoding='utf-8'))
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('-o','--output',type=Path,default=Path(manifest['file']))
    args=parser.parse_args()
    out=args.output.resolve()
    if out.exists():
        parser.error(f'Output already exists: {out}')
    complete=hashlib.sha256()
    size=0
    with tempfile.NamedTemporaryFile(dir=out.parent,delete=False) as f:
        tmp=Path(f.name)
        try:
            for p in manifest['parts']:
                name=p['name']
                if Path(name).name!=name:
                    raise ValueError('Invalid part name')
                part=(ROOT/name).read_bytes()
                if len(part)!=p['size'] or hashlib.sha256(part).hexdigest()!=p['sha256']:
                    raise ValueError(f'Part failed verification: {name}')
                f.write(part)
                complete.update(part)
                size+=len(part)
            if size!=manifest['size'] or complete.hexdigest()!=manifest['sha256']:
                raise ValueError('Combined archive failed verification')
            f.close()
            tmp.replace(out)
        finally:
            tmp.unlink(missing_ok=True)
    print(f'{out} ({size} bytes), SHA-256 {complete.hexdigest()}')
if __name__=='__main__':main()
