import serial, sys, time

port = sys.argv[1] if len(sys.argv) > 1 else "/dev/cu.usbserial-1130"
s = serial.Serial(port, 115200, timeout=1)
time.sleep(2.5)  # UNO se reseteaza la deschiderea portului
print(s.read(200).decode(errors="replace").strip(), flush=True)

def cmd(c):
    s.write((c + "\n").encode()); time.sleep(0.05)
    print(time.strftime("%H:%M:%S"), c, "->", s.readline().decode(errors="replace").strip(), flush=True)

try:
    time.sleep(12)
    for ch in range(16):
        cmd(f"c {ch} 2500")
        time.sleep(3)
        cmd("x")
        time.sleep(2)
finally:
    s.write(b"x\n")
    print("DONE", flush=True)
