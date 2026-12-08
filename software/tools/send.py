# Trimite comenzi la robot și așteaptă "ok"/"err" după fiecare.
# Utilizare: python send.py PORT "T" "E" "M 0 100" ...
import serial, sys, time
if sys.argv[1].startswith("tcp:"):           # tcp:IP:PORT -> prin ESP32 (WiFi)
    import socket
    _, host, port = sys.argv[1].split(":")
    sock = socket.create_connection((host, int(port)), timeout=5)
    sock.settimeout(0.2)
    class S:
        buf = b""
        def write(self, b): sock.sendall(b)
        def readline(self):
            while b"\n" not in self.buf:
                try:
                    d = sock.recv(256)
                    if not d: break
                    self.buf += d
                except socket.timeout:
                    break
            if b"\n" in self.buf:
                l, self.buf = self.buf.split(b"\n", 1); return l + b"\n"
            return b""   # linie incompletă: o păstrăm în buffer
    s = S()
else:
    s = serial.Serial(sys.argv[1], 115200, timeout=0.2)
    t = time.time()
    while time.time() - t < 4:                 # așteaptă "ready" după reset
        l = s.readline().decode(errors="replace").strip()
        if l: print("<", l, flush=True)
        if l.startswith("ready"): break
for c in sys.argv[2:]:
    if c.startswith("sleep"):
        time.sleep(float(c.split()[1])); continue
    print(">", c, flush=True)
    s.write(("$" + c + "\n").encode())
    t = time.time()
    while time.time() - t < 30:
        l = s.readline().decode(errors="replace").strip()
        if not l: continue
        print("<", l, flush=True)
        if l in ("ok", "err"): break
s.write(b"$H\n")
