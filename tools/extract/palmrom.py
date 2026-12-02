"""Palm OS's own system pictures from a Palm OS ROM image, for the Palm skin's 160 x 160 screen:
    python3 -I tools/extract/palmrom.py <rom>
Tbmp 10004-10007 (the alerts' icons: information, confirmation, warning, error) and 13350 / 13351 (the slider's thumb and background),
each its deepest low-density bitmap, saved as assets/skins/palm/sprites/os<id>.png and added to the skin's manifest (tools/extract/palm.py
keeps them). The ROM's resource list: type(4) id(2) local ID(4), a local ID being 0x10000000 + the offset in the ROM."""
import json, os, re, struct, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import palm

IDS = (10004, 10005, 10006, 10007, 13350, 13351)


def main(rom):
    d = open(rom, 'rb').read()
    where = {}
    for m in re.finditer(b'Tbmp', d):
        t, rid, lid = struct.unpack('>4sHI', d[m.start():m.start() + 10])
        if 0x10000000 <= lid < 0x10000000 + len(d):
            where.setdefault(rid, lid - 0x10000000)
    man_path = os.path.join(palm.OUT, 'manifest.json')
    man = json.load(open(man_path))
    for rid in IDS:
        fam = palm.family(d[where[rid]:where[rid] + 40000])
        im = max((b for b in fam if b[2] == 72), key=lambda b: b[1])[0]
        key = 'os%d' % rid
        im.save(os.path.join(palm.OUT, 'sprites', key + '.png'), optimize=True)
        if key not in man['sprites']:
            man['sprites'].append(key)
    json.dump(man, open(man_path, 'w'), indent=1)
    print(len(IDS), 'pictures ->', palm.OUT)


if __name__ == '__main__':
    main(sys.argv[1])
