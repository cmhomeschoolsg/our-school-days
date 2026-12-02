import sys, os, subprocess
from sets import SETS
os.makedirs('out', exist_ok=True)
for k in (sys.argv[1:] or SETS):
    fs = []
    for i, p in enumerate(SETS[k]['panels']):
        f = f'out/{k}{i+1}.svg'; open(f, 'w').write(p); subprocess.run(['rsvg-convert', '-w', '400', f, '-o', f[:-4] + '.png']); fs.append(f[:-4] + '.png')
    subprocess.run(['convert'] + fs[:3] + ['+append', f'out/{k}_r1.png']); subprocess.run(['convert'] + fs[3:] + ['+append', f'out/{k}_r2.png'])
    subprocess.run(['convert', f'out/{k}_r1.png', f'out/{k}_r2.png', '-append', f'out/{k}_sheet.png'])
    print(k)
