import serial, sys, time
s = serial.Serial(sys.argv[1], 115200, timeout=1)
end = time.time() + float(sys.argv[2])
while time.time() < end:
    l = s.readline().decode(errors="replace").strip()
    if l: print(time.strftime("%H:%M:%S"), l, flush=True)
