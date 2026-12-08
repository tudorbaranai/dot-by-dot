import serial, sys, time
s = serial.Serial(sys.argv[1], 115200, timeout=1); time.sleep(2.5); s.read(100)
end = time.time() + 120
try:
    while time.time() < end:
        for a in (90, 0, 90, 180):
            s.write(f"s 1 {a}\n".encode()); time.sleep(1.5)
finally:
    s.write(b"x\n"); print("DONE", flush=True)
