"""Reconstruct the exact v1.6 game from the archived v1.5 RC1."""
from pathlib import Path
import json
from engine_patch16 import apply as add_engine
HERE=Path(__file__).resolve().parent
def apply(html):
    html=add_engine(html)
    for old,new in json.loads((HERE/'v16-hardware-hooks.json').read_text(encoding='utf-8')):
        if html.count(old)!=1:
            raise ValueError(f'Unexpected v1.5 HTML around {old[:100]!r}')
        html=html.replace(old,new,1)
    return html
