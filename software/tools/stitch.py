"""Generează comenzi de cusătură (X-uri pe grilă) cu corecția de calibrare și le trimite la robot.

Utilizare:
  python stitch.py tcp:IP:3333 row 4 20        # rând de 4 X-uri de 20 mm
  python stitch.py tcp:IP:3333 grid FILE 15    # grilă din fișier text ('X' = cusătură), celulă 15 mm
"""
import subprocess, sys, os

PEN_HOP = 30   # cât se ridică pixul între linii (grade)
PEN_DOWN = 0  # pix montat perpendicular: jos = 0° (sincron cu "S 90 0")
DRIFT = 0.1  # la fiecare mm lateral, mașina alunecă 0.1 mm înainte -> compensăm


def corr(dx, dy):
    return dx, dy - DRIFT * dx


class Plan:
    def __init__(self):
        self.cmds, self.x, self.y, self.pen = [], 0.0, 0.0, None

    def pen_set(self, down):
        if self.pen != down:
            # între linii pixul se ridică doar puțin (PEN_HOP); la final urcă de tot cu "P 0"
            self.cmds.append(f"A {PEN_DOWN if down else PEN_DOWN + PEN_HOP}")
            self.cmds.append("sleep 0.2" if down else "sleep 0.25")
            self.pen = down

    def go(self, x, y, down=False):
        dx, dy = x - self.x, y - self.y
        if abs(dx) < 0.05 and abs(dy) < 0.05:
            return
        self.pen_set(down)
        cx, cy = corr(dx, dy)
        self.cmds.append(f"M {cx:.2f} {cy:.2f}")
        self.x, self.y = x, y

    def stitch(self, cx, cy, s):
        """X cu centrul în (cx, cy), latura s; ordinea minimizează drumul cu pixul sus."""
        h = s / 2 * 0.85  # puțin mai mic decât celula, ca X-urile să nu se suprapună
        self.go(cx - h, cy - h)
        self.go(cx + h, cy + h, down=True)
        self.go(cx + h, cy - h)              # salt înapoi, nu lateral
        self.go(cx - h, cy + h, down=True)


def grid_cells(rows, cell):
    """rows: listă de stringuri, rândul 0 = sus. Parcurgere șerpuită (boustrophedon)."""
    cells = []
    n = len(rows)
    for r, line in enumerate(rows):
        cols = [c for c, ch in enumerate(line) if ch in "Xx#"]
        if r % 2:
            cols.reverse()
        for c in cols:
            cells.append((c * cell, (n - 1 - r) * cell))
    return cells


def main():
    port, mode = sys.argv[1], sys.argv[2]
    p = Plan()
    if mode in ("row", "col"):
        n, s = int(sys.argv[3]), float(sys.argv[4])
        cells = [(i * s, 0) if mode == "row" else (0, i * s) for i in range(n)]
        cell = s
    else:
        rows = [l.rstrip("\n") for l in open(sys.argv[3]) if l.strip()]
        cell = float(sys.argv[4])
        cells = grid_cells(rows, cell)
    for cx, cy in cells:
        p.stitch(cx, cy, cell)
    p.pen_set(False)
    p.go(0, 0)  # înapoi la start
    p.cmds.append("P 0")  # la final pixul sus de tot
    print(f"{len(cells)} cusături, {len(p.cmds)} comenzi", flush=True)
    here = os.path.dirname(os.path.abspath(__file__))
    subprocess.run([sys.executable, os.path.join(here, "send.py"), port, "H"] + p.cmds)


if __name__ == "__main__":
    main()
