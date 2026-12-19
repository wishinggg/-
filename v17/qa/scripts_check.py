from html.parser import HTMLParser
from pathlib import Path
import subprocess, sys
class Scripts(HTMLParser):
 def __init__(self): super().__init__(convert_charrefs=False); self.code=[]; self.buf=None
 def handle_starttag(self, tag, attrs):
  if tag=='script': self.buf=[] if dict(attrs).get('type','') in ('','text/javascript','module','application/javascript') and not dict(attrs).get('src') else None
 def handle_endtag(self, tag):
  if tag=='script' and self.buf is not None: self.code.append(''.join(self.buf)); self.buf=None
 def handle_data(self, data):
  if self.buf is not None: self.buf.append(data)
if __name__=='__main__':
 p=Scripts()
 p.feed(Path(sys.argv[1]).read_text())
 assert len(p.code)>1, "Unexpected script count"
 src=Path('qa'); src.mkdir(exist_ok=True)
 for i,c in enumerate(p.code):
  j=src/f'check-{i}.js';j.write_text(c); subprocess.run(['node','--check',j],check=True)
 print(f'{len(p.code)} inline scripts parsed successfully')
