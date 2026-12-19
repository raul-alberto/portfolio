# Builds the "Download Both" archive, but only from the two genuine CVs. Run from new-portfolio/:
#   python scripts/build-cv-zip.py
# Afterwards set `file` for 'ca' and 'both' in CV_DOWNLOADS (js/content.js).
import pathlib, sys, zipfile

root = pathlib.Path(__file__).resolve().parent.parent
pt = root / 'cv' / 'Raul-Alberto-CV-Portugal.pdf'
ca = root / 'cv' / 'Raul-Resume-Canada.pdf'
out = root / 'cv' / 'Raul-Alberto-CV-Portugal-Canada.zip'

missing = [str(p) for p in (pt, ca) if not p.is_file()]
if missing:
    sys.exit('Not built. Missing: ' + ', '.join(missing))
for p in (pt, ca):
    if p.read_bytes()[:5] != b'%PDF-':
        sys.exit(f'Not built. {p} is not a PDF.')
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
    z.write(pt, 'Raul-CV-Portugal.pdf')
    z.write(ca, 'Raul-Resume-Canada.pdf')
print('wrote', out)
