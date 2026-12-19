#!/usr/bin/env python3
"""Build Studio95 v1.7 offline, preserving the original v1.5 assets."""
from pathlib import Path
import argparse
import hashlib
import zipfile

HERE=Path(__file__).resolve().parent
ENTRY='studio/index.html'
BASE_SHA='29e0b0df37a8fa635538f44157056075f447fd36'
START='const posters=[0,1,2,3].map((g,i)=>'

def replace_once(data, old, new):
    count=data.count(old)
    if count!=1:
        raise ValueError(f'{count} matches for expected game anchor {old[:120]!r}')
    return data.replace(old,new,1)

def blob_hash(path):
    size=path.stat().st_size
    h=hashlib.sha1(f'blob {size}\0'.encode())
    with path.open('rb') as inp:
        for block in iter(lambda:inp.read(1048576),b''):
            h.update(block)
    return h.hexdigest()

def get_base(path):
    if path.suffix.lower()=='.html':
        data=path.read_text(encoding='utf-8')
        if 'v1.6 技术革命 · 开发预览</footer>' not in data:
            raise ValueError('HTML must be intact Studio95 v1.6 preview.')
        return data
    with zipfile.ZipFile(path) as z:
        info=z.getinfo(ENTRY)
        if info.file_size>50_000_000:
            raise ValueError('Unexpected HTML entry size')
        data=z.read(info).decode('utf-8')
    if 'v1.6 技术革命 · 开发预览</footer>' in data:
        return data
    if blob_hash(path)!=BASE_SHA:
        raise ValueError('Base ZIP is not the verified repository v1.5 RC1 or the v1.6 preview.')
    from v16_from_rc1 import apply as v16
    return v16(data)

def patch(base):
    for old,new in [
      ('V1.6 技术革命 · 开发预览</title>','V1.7 资本时代 · 开发预览</title>'),
      ('v1.6 技术革命 · 开发预览</footer>','v1.7 资本时代 · 开发预览</footer>'),
      ('<span>V1.6 · 技术革命 · 开发预览</span>','<span>V1.7 · 资本时代 · 开发预览</span>'),
      ("modal('制作人手册',tip('1.6 开发预览", "modal('制作人手册',tip('1.7 · 点击资本中心管理股票、贷款、融资和分红；先留足运营现金。<br>1.6 开发预览"),
    ]:
        base=replace_once(base,old,new)
    base=replace_once(base,"else if(act==='buy'){cash=valuation(i);","else if(act==='buy'){cash=valuation(i);if(!eq17AcquisitionOK(cash)){toast('董事会否决：非控股时，并购最多动用扣除周转金后现金的一半。');return}")
    scripts=[]
    for name in ('v17-stocks.js','v17-banking.js','v17-equity.js','v17-capital.js'):
        js=(HERE/name).read_text(encoding='utf-8').strip()
        if not js or '</script' in js.lower():
            raise ValueError(f'Invalid inline script: {name}')
        scripts.append(js)
    style='<style>.cap17{display:grid;gap:.75rem}.cap17 input[type=number]{max-width:100%;width:8rem}.cap17 th,.cap17 td{text-align:right}.cap17 th:first-child,.cap17 td:first-child{text-align:left}.cap17 table{width:100%;border-collapse:collapse}.cap17 summary{cursor:pointer}.cap17 button:focus-visible{outline:2px solid #ffe6a1;outline-offset:2px}</style>'
    base=replace_once(base,'</style><body class="opening10">','</style>'+style+'<body class="opening10">')
    return replace_once(base,START,'\n;'.join(['']+scripts+[START]))

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('base',type=Path,nargs='?',default=HERE.parent/'Studio95-H5-v1.5-RC1-TapTap.zip')
    p.add_argument('-o','--output',type=Path,default=HERE.parent/'Studio95-H5-v1.7-Capital-Era-Preview.zip')
    a=p.parse_args()
    html=patch(get_base(a.base)).encode('utf-8')
    a.output.parent.mkdir(parents=True,exist_ok=True)
    if a.output.suffix.lower()=='.html':a.output.write_bytes(html)
    else:
        with zipfile.ZipFile(a.output,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=7) as z:z.writestr(ENTRY,html)
    print(a.output)
if __name__=='__main__':main()
