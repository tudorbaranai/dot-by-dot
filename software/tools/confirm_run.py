import serial, sys, time
s = serial.Serial(sys.argv[1], 115200, timeout=1); time.sleep(2.5); s.read(100)
def cmd(c):
    s.write((c+"\n").encode()); time.sleep(0.05)
    print(time.strftime("%H:%M:%S"), c, "->", s.readline().decode(errors="replace").strip(), flush=True)
try:
    time.sleep(8)
    for c in ["c 8 2500", "c 10 2500", "c 12 2500", "c 15 2500"]: cmd(c)
    time.sleep(3); cmd("x"); time.sleep(2)
    for ch in range(8):
        cmd(f"s {ch} 30"); time.sleep(1); cmd(f"s {ch} 150"); time.sleep(1); cmd("x")
finally:
    s.write(b"x\n"); print("DONE", flush=True)
