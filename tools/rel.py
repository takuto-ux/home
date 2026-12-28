#!/usr/bin/env python3
"""新しい版にする：python3 tools/rel.py 20261228a "READMEに書く1行"
  - app.js の APP_VER・version.txt・index.html の ?v=・sw.js の V を同じ版にする
  - sw.js の H（ファイルごとの SHA-256）を書き直す
  - READMEの変更の記録に1行足す
確かめるだけ：python3 tools/rel.py --check （版とSHA-256がそろっていなければ 1 で終わる）
公開する前に必ず動かす。ファイルを直したあとに動かさないと、端末が新しい版を受け取れない。"""
import hashlib, os, re, sys
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
FILES = ['index.html', 'app.js', 'aictl.js', 'aictl.css', 'aiwf.js', 'aiwf.css', 'music.js', 'music.css', 'anime.js', 'anime.css', 'mado.js', 'mado.css', 'navi.js', 'navi.css', 'deal.js', 'deal.css', 'bloom.js', 'bloom-meta.js', 'bloom.css',
         'appfx.js', 'appfx.css', 'data.js', 'words.js', 'code.js', 'toeic.js', 'kanken.js', 'pref.json', 'icon-180.png', 'icon-512.png', 'manifest.webmanifest',
         'img/wx/sun.webp', 'img/wx/partly.webp', 'img/wx/cloud.webp', 'img/wx/rain.webp', 'img/wx/moon.webp']
rd = lambda p: open(p, encoding='utf8', newline='').read()
def wr(p, s): open(p, 'w', encoding='utf8', newline='').write(s)
block = lambda: 'const H = {\n' + ''.join(f"  '{f}': '{hashlib.sha256(open(f, 'rb').read()).hexdigest()}',\n" for f in FILES) + '};'
RH = re.compile(r'const H = \{\n.*?\};', re.S)

def check():
    v, bad = rd('version.txt').strip(), []
    if rd('app.js').count(f"const APP_VER = '{v}'") != 1: bad.append('app.js の APP_VER')
    if rd('sw.js').count(f"const V = '{v}'") != 1: bad.append('sw.js の V')
    if set(re.findall(r'\.(?:js|css)\?v=(\w+)"', rd('index.html'))) != {v}: bad.append('index.html の ?v=')
    used = set(re.findall(r'(?:src|href)="([\w-]+\.(?:js|css))\?v=', rd('index.html')))
    if used - set(FILES): bad.append('FILES にないファイル ' + '・'.join(sorted(used - set(FILES))))
    if RH.search(rd('sw.js'))[0] != block(): bad.append('sw.js の SHA-256')
    print('そろっています ' + v if not bad else 'そろっていません：' + '、'.join(bad)); return not bad

if sys.argv[1:] == ['--check']: sys.exit(0 if check() else 1)
if len(sys.argv) != 3 or not re.fullmatch(r'\d{8}[a-z]+', sys.argv[1]): sys.exit(__doc__)
new, line, old = sys.argv[1], sys.argv[2], rd('version.txt').strip()
if (len(new), new) <= (len(old), old) and new[:8] <= old[:8]: sys.exit(f'今の版 {old} より新しくしてください')
s = rd('app.js'); assert s.count(f"const APP_VER = '{old}'") == 1; wr('app.js', s.replace(f"const APP_VER = '{old}'", f"const APP_VER = '{new}'"))
wr('version.txt', rd('version.txt').replace(old, new))
wr('index.html', re.sub(r'(\.(?:js|css)\?v=)\w+"', lambda m: m[1] + new + '"', rd('index.html')))
s = rd('sw.js'); s = re.sub(r"const V = '\w+'", f"const V = '{new}'", s, count=1); wr('sw.js', RH.sub(lambda m: block(), s, count=1))
s = rd('README.md'); i = s.index('- 20261217u：'); wr('README.md', s[:i] + f'- {new}：{line}\n' + s[i:])
sys.exit(0 if check() else 1)
