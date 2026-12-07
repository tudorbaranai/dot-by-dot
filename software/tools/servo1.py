import serial, sys, time
s = serial.Serial(sys.argv[1], 115200, timeout=1); time.sleep(2.5); s.read(100)
def cmd(c):
    s.write((c+"\n").encode()); time.sleep(0.05)
    print(time.strftime("%H:%M:%S"), c, "->", s.readline().decode(errors="replace").strip(), flush=True)
try:
    time.sleep(8)
    for _ in range(2):
        for a in (90, 45, 90, 135):
            cmd(f"s 1 {a}"); time.sleep(2)
finally:
    s.write(b"x\n"); print("DONE", flush=True)
