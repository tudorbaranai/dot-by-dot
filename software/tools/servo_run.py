import serial, sys, time
s = serial.Serial(sys.argv[1], 115200, timeout=1); time.sleep(2.5); s.read(100)
def cmd(c):
    s.write((c+"\n").encode()); time.sleep(0.05)
    print(time.strftime("%H:%M:%S"), c, "->", s.readline().decode(errors="replace").strip(), flush=True)
try:
    time.sleep(7)
    for ch in (0, 1):
        for _ in range(3):
            cmd(f"s {ch} 20"); time.sleep(0.8); cmd(f"s {ch} 160"); time.sleep(0.8)
        cmd("x"); time.sleep(3)
finally:
    s.write(b"x\n"); print("DONE", flush=True)
