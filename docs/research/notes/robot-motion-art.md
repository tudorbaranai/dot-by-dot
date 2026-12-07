# Small mobile robots as an artistic, performative and sensory medium (for a 4WD mecanum car, Romanian folk heritage)

Scope note: I researched this on 2026-12-07. The target platform is a 4WD mecanum car with an Arduino Uno, a motor shield and a laptop, plus cheap add-ons. Catalogue entries are numbered **T1–T22** across the sections. Each entry gives: what it is, example(s) with link and year, extra hardware with approximate cost and difficulty, and a heritage mapping. **Prices are my own rough 2026 hobby-market estimates, not sourced figures.** Heritage mappings are my design inferences, not sourced claims. The Romanian heritage facts I use (scoarțe carpet motifs, ouă încondeiate wax-resist eggs, hora/Căluș dances, doina) are general background that I did not source in this research, so verify them before putting them on a pitch slide.

## 1. Long-exposure light painting with robots: examples, sync, results

### Takeaway
This is the cheapest high-impact technique, and it has a long track record (Roomba art around 2011, Thymio II in 2014). An LED on a moving robot plus a camera held open for 30 s to a few minutes gives gallery-quality images. The mecanum drive's sideways strafing adds a second mode that differential robots can't do well: "pixel-column" painting, where a vertical LED strip shows one column of a bitmap per position, so a whole carpet motif appears in a single photo.

### Cited Findings

**T1. Path-traced light painting (robot = moving brush)**
- Mariane Brodier pre-programmed a Thymio II (about US$100, with programmable LEDs) to drive line-and-curve trajectories in a dark room. The shutter stayed open "a minute or two" and the LEDs cycled colours during each sequence. Results included Tangram outlines, a crop-circle-inspired design, and two-colour dotted lines. IEEE Spectrum, Feb 2014 — [IEEE Spectrum](https://spectrum.ieee.org/beautiful-light-paintings-from-thymio-ii)
- One Thymio image came from the robot oscillating at the end of an unrolling wire: no movement plan, just colour plus physics. — [IEEE Spectrum](https://spectrum.ieee.org/beautiful-light-paintings-from-thymio-ii)
- Roomba art: the IBR Algorithm Group at TU Braunschweig put bright LEDs on Roombas and shot long exposures (PetaPixel coverage 2011). There is also a Flickr "Roomba Art" pool, and one Gizmodo example was an 11-minute exposure of a Roomba cleaning a room. — [PetaPixel 2011](https://petapixel.com/2011/06/30/light-painting-art-done-using-swarms-of-robot-vacuum-cleaners); [Make](https://makezine.com/article/craft/roomba-art); [Gizmodo](https://gizmodo.com/geometric-light-paintings-drawn-by-roombas-472822871)
- Thymio robots also made light paintings by line-following a grey value on a black-to-white gradient strip with their floor sensors, so the "barcode" printed on the floor shaped the light path. — [IEEE Spectrum](https://spectrum.ieee.org/thymio-robots-turn-barcodes-into-light-paintings)
- A chalk-art robot builder (Hackaday, Jan 2025) tested the robot's paths with an LED and a GoPro as light painting before switching to real chalk. This is a useful debugging trick. — [Hackaday 2025](https://hackaday.com/2025/01/31/automating-the-process-of-drawing-with-chalk)
- Extra hardware: 1 RGB LED or a short WS2812B strip (about €3–8). Camera: a DSLR in bulb mode or a phone app with manual or long exposure. Difficulty: easy.
- Heritage mapping: trace scoarță motifs (rhombs, hooks, the "tree of life") or egg motifs in coloured light. Mecanum can draw straight diagonal lines without turning, so rhombs and zig-zags come out crisp. Each colour layer can be a separate exposure or pass.

**T2. Pixel-column "POV" light painting (robot strafes, strip shows bitmap columns)**
- Adafruit's NeoPixel Painter: an Arduino Uno reads an image from an SD card and shows it column by column on a NeoPixel strip while it moves past a tripod-mounted camera. The Uno is recommended over the Mega because of SPI and SD speed. — [Adafruit](https://learn.adafruit.com/neopixel-painter/overview)
- A CNC rig moved a single RGB LED row by row to plot a bitmap. The builder notes that many cameras cap exposures at 30 s, which limits how many pixels fit in one shot (bulb mode removes the cap). — [Hackster](https://www.hackster.io/gatoninja236/creating-images-using-one-led-06e78f)
- A servo arm light painter showed SD bitmap data on an LED while sweeping. — [RobotShop community](https://community.robotshop.com/robots/show/light-painter-arm)
- Extra hardware: a 30–60 LED WS2812B strip mounted vertically on a mast (about €5–10). Bitmaps can come from the laptop over serial instead of an SD card. Watch Uno RAM (3 bytes per LED). Difficulty: medium. The constant strafe speed has to be calibrated against the column timing.
- Heritage mapping: a carpet motif or a row of egg motifs, "woven" in light one column at a time. The column-by-column process loosely mirrors how a loom builds a carpet row by row (my analogy).

**T3. Syncing the camera to the robot**
- Arduino can fire the camera by replaying IR remote codes (Adafruit captured Nikon ML-L3 codes and replayed them with PWM), or switch a wired or IR remote through a transistor or relay. — [Adafruit intervalometer](https://learn.adafruit.com/ir-sensor/making-an-intervalometer); [Star Trails PDF](https://archive.org/download/Arduino-2013-02/Star-Trails.pdf)
- Some cameras start and stop a BULB exposure with two IR remote presses (for example Sony with its remote option enabled). Compatibility varies by brand and model. — [Sony support](https://www.sony.ca/en/electronics/support/digital-cameras-interchangeable-lens-cameras/articles/00021769); [smatrig manual](https://www.scribd.com/document/608005036/smatrig21-manual)
- Triggertrap is an open-source, Arduino-based camera triggering platform with IR. — [GitHub Triggertrap](https://github.com/srinivasandelta/Triggertrap)
- Extra hardware: IR LED plus resistor (under €1). Simpler still, the laptop triggers a phone or webcam capture and stacks frames (see Inferences).

### Inferences
- For a hackathon, the most robust sync is "software long exposure". The laptop records webcam or phone video of the dark arena and takes a per-pixel max ("lighten" blend) across frames. You get the same look as a long exposure without camera IR codes, and you can show the image building up live on a projector. This is my suggestion, not a sourced project.
- T2 is the strongest "only a mecanum car can do this" demo, because a differential car can't translate sideways at constant heading.
- The final images look like glowing geometric line drawings on black: Tangram outlines, spirals, dotted colour lines (Thymio, Roomba examples).

### Gaps
- I found no published example of a mecanum or omni car doing bitmap-column light painting. It looks novel, but I can't confirm it hasn't been done.
- Exact camera settings (ISO, aperture) for robot light painting weren't given in the sources I fetched.

## 2. Robots leaving temporary marks: sand, salt, flour, rice, coffee, chalk, water, UV and glow-in-the-dark (which need no pen lift?)

### Takeaway
Two techniques need no mechanical pen lift at all. **UV LEDs on phosphorescent material** (just switch the LED on or off) and **gravity-fed sand or salt dispensers** (a servo opens or closes a chute) both produce temporary marks. UV is the cleanest for an indoor stage. Water on a hydrochromic "Buddha board" fades on its own in minutes. Chalk and raked sand need a servo lift.

### Cited Findings

**T4. UV-LED "glow writing" on phosphorescent surfaces (no pen lift, self-erasing)**
- Make's "Glow-in-the-dark robot plot clock" uses an Arduino Uno, two 9 g servos, a UV LED and phosphorescent material. The author swapped an earlier UV laser for a cheap LED and got a similar effect. — [Make](https://makezine.com/projects/glow-in-the-dark-robot-plot-clock)
- A hobbyist fitted an S2 Scribbler mobile robot with a UV LED array to plot 8x8 bit graphics on phosphorescent material. The forum discussed about 365 nm UV LEDs versus a 405 nm UV laser. — [Parallax forum](https://forums.parallax.com/discussion/comment/1191655)
- A Hackaday.io project builds reusable UV-plus-glow displays for clock, weather and messages. — [Hackaday.io](https://hackaday.io/project/179950-uv-glow-in-the-dark-laser-displays)
- Patent US8308315 describes a hand-held writer with a column of LEDs flashed in sequence while moving over a UV-sensitive surface. That is exactly a "dot-matrix" glow writer, and the images fade over time. — [Google Patents](https://patents.google.com/patent/US8308315)
- Glow time is limited, so multiple passes or refreshes may be needed (search summary of the projects above).
- Extra hardware: 1–8 UV LEDs (365–405 nm, about €2–6) under the chassis, close to the floor, plus a glow-in-the-dark vinyl sheet, paper or painted board (about €10–25 for about 1 m²). Difficulty: easy. A row of UV LEDs plus mecanum strafing gives a "glow dot-matrix printer". Safety: 365 nm UV needs eye care.
- Heritage mapping: draw a carpet border or egg motif that glows and then slowly fades. That is a poetic "disappearing heritage" story. The robot redraws it on demand, so preservation is the narrative.

**T5. Water marks on hydrochromic boards (self-erasing in minutes)**
- Evil Mad Scientist's WaterColorBot painted plain water on a Buddha Board to make a "water clock". Marks are black when wet and fade as the water evaporates, over a few minutes. The board showed surface wear after about 12 hours of continuous robot painting (2014). — [Evil Mad Scientist 2014](https://www.evilmadscientist.com/2014/watercolorbot-water-clock)
- Scribit (a wall-drawing robot) erases its marks thermally: re-passing over the special ink heats it to about 149 °F (65 °C) so it disappears. Heating is probably too power-hungry for an Uno-powered car. — [Fast Company](https://www.fastcompany.com/90174561/at-last-the-perfect-robot-for-designers)
- Extra hardware: a Buddha-board-style water canvas (about €15–30 for A3, more for larger), plus a wet sponge or brush lowered by a servo or an always-down felt wick fed from a small reservoir. Difficulty: easy to medium. Board size limits the arena.
- Heritage mapping: the robot "writes" ephemeral motifs that vanish like oral tradition. Good contrast with T4 (light versus water).

**T6. Dispensed granular trails: coloured sand, salt, flour, rice, coffee (servo chute = no pen lift)**
- Arduino Blog, May 2023: a small Arduino robot opens a chute on a dispenser to drop a trail of fine sand in a spiral when no obstacles are near, and it also destroys its own art. — [Arduino Blog 2023](https://blog.arduino.cc/2023/05/22/this-strange-little-robot-both-creates-and-destroys-art/)
- A UBC student robot paints with six colours of sand over up to 6 m x 6 m in 1 cm "sand pixels", using gravity-fed dispensers and stepper-driven omni-wheels. That is an omnidirectional precedent. — [UBC cIRcle](https://circle.ubc.ca/handle/2429/43250)
- The Skryf robots write "temporal poetry" with sand. — [Make](https://makezine.com/article/technology/robotics/the-skryf-robots-write-temporal-poetry-with-sand)
- Extra hardware: a funnel or bottle reservoir with an SG90 servo gate (about €3), plus fine dry coloured salt or sand (salt and food colouring cost almost nothing). Rice and coffee grounds flow less evenly. Difficulty: easy to medium (clogging, flow rate versus speed).
- Heritage mapping: the closest analogue to Indian rangoli and kolam floor art (see T20). Romanian carpet motifs could be laid in coloured salt in traditional red, black and white. I found no sources on flour specifically.

**T7. Raked or dragged sand drawing (needs a servo lift)**
- Disney Research Zurich and ETH Zurich's BeachBot draws large sand pictures with a rake-like tool, computing trajectories from line drawings (big pieces still need manual adjustment). — [IEEE Spectrum](https://spectrum.ieee.org/disney-research-beachbot)
- Pablo Odysseus (Hackaday Prize 2017) is an autonomous beach-art rover on Arduino Mega plus Micros that rakes patterns. — [Arduino Blog 2017](https://blog.arduino.cc/2017/04/18/pablo-odysseus-is-an-autonomus-bot-that-rakes-art-in-the-sand); [Hackaday 2017](https://hackaday.com/2017/04/29/hackaday-prize-an-autonomous-beach-art-robot)
- Ivan Miranda's tracked beach-bot (2020 version) has about 50 SG90 servos that drag or lift pins, which makes it a moving dot-matrix printer in sand. It weighs about 31 lb, uses 3 Arduino Megas, and its design files weren't published (original 2018). — [Arduino Blog 2020](https://blog.arduino.cc/2020/06/22/this-arduino-controlled-robot-leaves-messages-in-the-sand/); [Hackaday 2020](https://hackaday.com/2020/06/24/tracked-robot-makes-sand-drawings)
- Extra hardware: 1–3 servos with stylus pins dragging in a shallow sand tray (about €5–10). Difficulty: medium. A small car in a sandbox is feasible, but sand gets into TT gearboxes.
- Heritage mapping: a "mini Ivan Miranda" with 3–5 servo pins lays carpet-row patterns while strafing. Each pass is one weft row.

**T8. Chalk-drawing car (servo chalk lift)**
- Instructables "Drawing Car": a smart-car kit with an Arduino Uno and a servo-lifted chalk arm that draws sound levels as it drives. — [Instructables](https://www.instructables.com/Drawing-Car-Arduino)
- An mBot runs G-code to trace sidewalk chalk patterns. — [Hackster](https://www.hackster.io/bkjdave/robo-sidewalk-chalk-tracer-3e0f2d)
- ChalkJET (UC Berkeley ME102, 2009; Make article 2014) sprays chalk dots timed by wheel encoders, so a cart prints bitmaps. — [Make](https://makezine.com/2014/08/25/the-chalkjet-writing-machine)
- Chalk robot that draws from digital designs (Hackaday, Jan 2025). — [Hackaday 2025](https://hackaday.com/2025/01/31/automating-the-process-of-drawing-with-chalk)
- Extra hardware: servo plus chalk holder with spring pressure (about €3). Difficulty: easy. Needs a rough dark surface (a blackboard sheet or slate on the floor).

### Inferences
- Ranked for a 25 h indoor demo: T4 UV glow (no lift, no mess, self-erasing, dramatic in the dark) > T6 coloured salt (tactile, photogenic, but messy) > T5 water board (small arena) > T8 chalk > T7 sand rake.
- Mecanum wheels can smear granular trails, because the rollers slip sideways. Dispense from the rear centre and drive the pattern so the wheels don't re-cross fresh lines, or put the dispenser on a boom. This is engineering inference, not sourced.
- Dead-reckoning drift on mecanum wheels will distort large figures. Small figures (under 1 m), or laptop webcam tracking with an ArUco marker on top, would help.

### Gaps
- **Water on hot surfaces**: I found no robot project that draws with water on a heated surface.
- I found no project using flour, rice or coffee grounds specifically, only sand and salt.
- I found no source on how long typical glow-in-the-dark vinyl stays visible after UV-LED writing at robot speeds. Test it on site.

## 3. Robot dance and choreography: beat tracking, swarms, traditional dances, omnidirectional robots

### Takeaway
The standard architecture is a beat tracker, then a library of motion primitives, then a scheduler that picks primitives on beats. It runs well with the laptop doing the audio analysis and streaming moves to the Uno. There is clear precedent for robots performing **traditional folk dances** as heritage preservation (Japanese, Taiwanese, Chinese Yangko, Thai). I found no mecanum-specific dance research, which leaves an open niche. Mecanum's strafe-while-spinning suits sideways-stepping circle dances.

### Cited Findings

**T9. Beat-synchronised choreography from a primitive library**
- An ETH Zurich legged-robot system uses a beat tracker, then a choreographer that chooses dance motion primitives from a library (search summary of a CEUR paper). — [CEUR-WS Vol-3810](https://ceur-ws.org/Vol-3810/paper13.pdf)
- Du et al. (ICRA 2019) split swarm choreography into motion primitives, transitions and synchronisation, validated on 25 quadrotors. — [arXiv 1810.03572](https://arxiv.org/abs/1810.03572)
- Arduino-level beat detection: an Uno plus an MSGEQ7 graphic-equaliser chip detected beats and broadcast IR codes (MakeIt Labs). — [Hackaday.io 158310](https://hackaday.io/project/158310)
- A DFRobot tank listens to song frequencies and moves by the notes it hears. The author warns that the robot's own motor noise skews the readings. — [DFRobot makelog](https://community.dfrobot.com/makelog-312965.html)
- A two-wheel balancing robot timed moves from MIDI file events. — [Instructables](https://instructables.com/Dancing-TWIP-Robot-1)
- Arduino's retired "RobotDiscoBot" example plays melodies and runs a dance from a text string of commands (scripted, not live). — [Arduino docs](https://docs.arduino.cc/retired/library-examples/robot-control-library/RobotDiscoBot)
- Theoretical "Dancing problem" papers (DISC 2025; arXiv 2508.15484) study luminous robots forming pattern sequences. They are theory only. — [arXiv 2508.15484](https://arxiv.org/html/2508.15484v1)
- Extra hardware: none if the laptop does beat tracking and sends commands over USB serial or Bluetooth (an HC-05 is about €4). Optional on-board MAX9814 mic (about €3). Difficulty: medium.
- Heritage mapping: choreograph hora (circle, sideways steps: mecanum strafe plus orbit), sârba (fast), or Căluș figures. Map the asymmetric "aksak" meters of some Balkan and Romanian dances to irregular step timing. Laptop beat tracking handles this better than a fixed-BPM scheduler (my inference).

**T10. Robots performing traditional/folk dances (heritage precedent)**
- Ikeuchi et al. use humanoids to preserve and analyse Japanese and Taiwanese folk dances ("learning from observation"). An HRP-1S learned a Japanese folk dance by watching a human. — [Springer chapter](https://rd.springer.com/chapter/10.1007/978-3-319-25739-6_9); [U-Tokyo PDF 2004](https://www.cvl.iis.u-tokyo.ac.jp/research_2004/dance_imitation.pdf)
- 16 Unitree H1 humanoids performed the Yangko folk dance with handkerchiefs alongside 16 humans at China's Spring Festival Gala (Jan 2025). Unitree called it AI-driven; Fox described it as preset from dancer data. — [CGTN 2025](https://news.cgtn.com/news/2025-01-28/China-s-humanoid-robots-dance-at-Spring-Festival-Gala-1AxqtzRznmU/share_amp.html); [Fox News](https://foxnews.com/tech/humanoid-robots-bust-dance-moves-alongside-humans.print)
- Humanoid robots performed the local traditional dance daikan bayashi in Kurashiki, Japan (June 2026). — [The Star, Jul 2026](https://www.thestar.com.my/aseanplus/aseanplus-news/2026/07/26/humanoid-robots-showcase-traditional-japanese-dance-and-conversation-in-okayama)
- MIT Media Lab "Cyber Subin" builds computational models of traditional Thai dance as an improvising partner rather than an archive. — [MIT Media Lab](https://www.media.mit.edu/projects/cyber-subin/overview/)
- Extra hardware: a costume (paper or fabric skirt, a handkerchief on a servo arm, about €3). Toio's paper-craft costumes are a good model (see T16). Difficulty: easy to medium.
- Heritage mapping: a "robot hora". Encode the floor paths of a Romanian dance (circle, step-left/step-right, stamp = quick forward-back jerk), and add a servo "handkerchief" or a mini-costume in traditional dress colours.

### Inferences
- The robot's own motor noise interferes with an on-board mic (DFRobot finding), so beat tracking on the laptop is the safer architecture.
- Mecanum's holonomic moves (strafe, diagonal, spin-in-place, spin while translating) give a far richer primitive vocabulary than the differential robots in all the hobby examples. That's a talking point for judges.

### Gaps
- No academic or maker project found specifically on mecanum or omni-wheel robot dance.
- No source found of any robot performing a Romanian dance.

## 4. Sonification and robots as musical instruments (motor music, pattern-to-sound)

### Takeaway
Stepper music is well documented, but a mecanum car usually has DC motors. These can still "sing": drive the motor-driver PWM at audible note frequencies (Arduino `tone()` through an L293D) with the wheels lifted or blocked, or vary speed so the whine changes pitch. The richer heritage idea is **colour-to-note sonification**: a colour sensor reads a printed carpet or egg pattern and turns it into a melody, so the "carpet is the score". Root ("Draw a Song") and Ozobot show this in education.

### Cited Findings

**T11. Motor-whine music (DC or stepper motors as the instrument)**
- Stepper principle: the motor sings when stepped at note frequencies. There are many builds, such as a Super Mario music box with 3 steppers and MIDI-to-stepper projects. — [Hackster](https://www.hackster.io/hmkim/play-a-song-with-stepper-motor-c32ee9); [Hackster news](https://blog.hackster.io/musical-stepper-motors-play-the-super-mario-theme-740798535d4c); [GitHub MIDI-Stepper-Motor-Music](https://github.com/barlowtj48/MIDI-Stepper-Motor-Music)
- DC motor songs: an Arduino drives an L293D at note frequencies with `tone()`. With the shaft blocked, you hear the motor switching at that frequency. — [Instructables](https://www.instructables.com/Making-Songs-With-an-Arduino-and-a-DC-Motor)
- An alternative is changing voltage or speed so the rotation sound gives different notes. — [Hackaday.io musical DC motor](https://hackaday.io/project/10757-musical-dc-motor)
- PWM frequency for smooth low-speed driving (under 100 Hz suggested by Adafruit) conflicts with audible-note PWM. A car that drives and sings needs separate modes. — [Adafruit](https://learn.adafruit.com/improve-low-speed-performance-of-brushed-dc-motors.md?view=all); [MotorBeat arXiv 2022](https://arxiv.org/pdf/2210.00903)
- Extra hardware: none (or a €1 piezo or small speaker as a fallback). Difficulty: medium, because the shield's PWM pins and timers clash with `tone()`. Check which pins the shield uses.
- Heritage mapping: the car "sings" a folk tune (a doina line or a hora melody) through its four wheels, as a four-voice "taraf" (my inference: one motor per voice, with timer limits). Then it dances to the same tune (T9).

**T12. Colour-to-note sonification of a printed pattern ("play the carpet")**
- iRobot Root's "Draw a Song": coloured marker strokes read by Root's colour sensor become a sensor song. — [iRobot Education](https://edu.irobot.com/learning-library/draw-a-song)
- A Tufts student robot detects colours in its path and plays the matched musical note (Candy Land Music Robot, 2020). — [Tufts EDL 2020](https://sites.tufts.edu/edl2020/2020/07/24/candy-land-music-robot)
- Ozobot reads colour sequences on drawn lines as commands. — [Digital Technologies Hub](https://www.digitaltechnologieshub.edu.au/media/fxhb1c1j/introduction-to-ozobot-and-colour-codes_ozobot-activity-sheets.pdf)
- Adafruit colour-sensing music player. — [Adafruit](https://learn.adafruit.com/color-sensing-music-player/use)
- Extra hardware: a TCS34725 or TCS3200 colour sensor (about €3–8), plus a piezo, or better, laptop MIDI synth (a folk instrument soundfont such as pan flute or cimbalom) over serial. Difficulty: easy to medium.
- Heritage mapping: print a Romanian carpet or egg motif as a strip or grid. The car strafes row by row, reads each colour cell and plays it as a note or drone, with a rhombus giving a rising and falling phrase. Red/black/white/ochre palettes map to scale degrees. Mecanum strafing gives clean raster scanning, like a loom's weft.

**T13. Path or position sonification (robot as theremin or gestural instrument)**
- Ozobot Evo theremin lesson (OzoBlockly) turns the robot into a simple theremin. — [Ozobot Classroom PDF (2026)](https://classroom.ozobot.com/wp-content/uploads/2026/07/Evo-Theremin.MejqlBlTRfWAyTeAXvdjlwGE.pdf)
- "RoboTunes" (ICARA 2024) uses the about 3 cm Ozobot Evo, whose colour sensor follows lines and executes colour-coded instructions, for music programming. — [RoboTunes PDF 2024](https://mobile.aau.at/publications/youssefi-2024-icara-robotunes.pdf)
- Extra hardware: none beyond laptop tracking (webcam plus ArUco marker) or the car's own commanded velocities. Difficulty: easy, since sound is generated on the laptop.
- Heritage mapping: as the car draws a motif (T1/T4), its x position maps to pitch and its speed to loudness. You hear the motif's symmetry: a symmetric carpet motif gives a palindromic melody.

### Inferences
- The best combined demo is a single loop: the car reads a carpet strip (T12), plays it (T11/T12), then draws it in UV glow (T4) or light (T1). That is "seeing, hearing and drawing heritage".

### Gaps
- No source found of a mecanum or 4WD car playing music through its drive motors while moving, only static motors.
- I did not verify which Arduino timers a specific motor shield uses (L293D "AFMotor" clone versus TB6612). Check the board.

## 5. Robots as haptic or tactile interfaces (follow the robot to feel a shape)

### Takeaway
There is a mature HCI line: Cellulo (holonomic, backdrivable, haptic tabletop robots on printed sheets), SwarmHaptics, RoboGraphics and BotMap for blind users. Small wheeled robots can let people feel shapes by resting a hand on them or following them. A mecanum car is too big and stiff for true force feedback, but "hand-on-robot guided tracing" plus vibration cues at motif nodes is feasible.

### Cited Findings

**T14. Guided tracing / haptic shape display**
- Cellulo (EPFL; ICRA 2016, HRI 2017; Özgür PhD 2018) is a holonomic, haptic-feedback handheld robot that localises on printed sheets with a microdot pattern. It uses a permanent-magnet-assisted ball drive, costs about €125 per robot as a prototype, and was tested with 370+ children. — [EPFL Infoscience HRI 2017](https://infoscience.epfl.ch/record/224129); [Cellulo paper PDF](https://infoscience.epfl.ch/record/224129/files/paper.pdf?version=1); [Thesis 2018](https://infoscience.epfl.ch/record/234374)
- SwarmHaptics (Kim and Follmer, CHI 2019): a swarm of small wheeled Zooids applies haptic patterns to the hand or arm, for example remote social touch. More robots give more urgent and arousing stimuli. — [Stanford HCI](https://hci.stanford.edu/publications/paper.php?id=367)
- RoboGraphics (Guinness et al., ASSETS 2019): a tablet plus static tactile overlays plus small mobile robots let 7 visually impaired participants explore data quickly and accurately. — [CU ATLAS](https://www.colorado.edu/atlas/robographics-dynamic-tactile-graphics-powered-mobile-robots)
- BotMap (Ducasse et al., ACM TOCHI 2018): robots mark landmarks on a tabletop map and reposition when it pans or zooms, so blind users could plan journeys independently. — [Ducasse PDF](https://people.irisa.fr/Marc.Mace/pdfs/ducasse_j_18_1.pdf)
- Cobot tactile display (Gill and Pawluk, Sensors 2022): a mobile robot with a pin display and haptic virtual fixtures. Four BVI participants found it easy to use. — [PMC 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9230892)
- Extra hardware: a coin vibration motor (about €1) and a capacitive or button "hand present" sensor (about €1). Optional encoders for push-back detection. Difficulty: medium.
- Heritage mapping: "touch the carpet". A visitor, ideally blindfolded or visually impaired, rests a palm on the car while it traces a scoarță motif slowly. It buzzes at each corner or hook, and the laptop speaks the motif name and meaning. This is an accessibility angle for heritage museums.

### Inferences
- True force-feedback (Cellulo-style backdrivability) isn't realistic with geared TT motors and an Uno. Position-guided tracing plus vibrotactile cues is the honest hackathon version.

### Gaps
- No source found applying tabletop haptic robots to textile or folk-pattern heritage specifically.

## 6. Robots in weaving and textiles (shuttles, laying yarn on the floor)

### Takeaway
The literature is thin. The closest art-robotics precedent is Stuttgart's mobile robots that lay fibre filaments between anchor points on walls. I found no robot that lays yarn patterns on the floor or acts as a loom shuttle. That gap is a novelty opportunity, but it carries execution risk.

### Cited Findings

**T15. Thread or yarn laying between pegs ("string-art carpet")**
- University of Stuttgart's Mobile Robotic Fabrication System for Filament Structures: small cooperating robots carry carbon-fibre spools and pass thread between anchor points on walls (TechCrunch coverage). — [TechCrunch](https://techcrunch.com/?p=1362925)
- Industrial mobile robots handle yarn cones in textile mills (a Spanish pilot), which is not art. — [engineering.com](https://www.engineering.com/mobile-robotics-moves-to-the-textile-industry/)
- Extra hardware: a free-spinning yarn spool on a vertical axle with a guide eyelet on a low boom (about €2), plus a pegboard or nails on a board as anchors. Difficulty: medium to hard (tension, tangling, path planning around pegs).
- Heritage mapping: the car "weaves" a rhomb-and-hook carpet motif in red wool around pegs on a grid, a literal textile that physically remains after the demo. Mecanum strafing helps it wrap pegs without three-point turns.

**Loom-shuttle robot:** no source found (see Gaps).

### Inferences
- A lower-risk textile hybrid is T6 or T2 rendered row by row, which shows the weaving logic (warp and weft raster) without real thread.

### Gaps
- No project found where a mobile robot acts as a loom shuttle or lays yarn on the floor. My searches returned only industrial creel and doffing patents.

## 7. Robots as game pieces or tangible interfaces on a table (Cellulo, Zooids, toio, ShapeBots)

### Takeaway
Tabletop tangible robots (Zooids, toio, Cellulo, ShapeBots) localise on a mat or by projector, and act as both display pixels and input handles. A single mecanum car is much bigger, but it can become a floor-scale "tangible piece" on a printed heritage board, tracked by a laptop webcam. Toio's paper-craft costumes and ShapeBots' extendable actuators give cheap expressive add-ons.

### Cited Findings

**T16. Tangible piece on a printed board / swarm UI concepts**
- Zooids (Le Goc et al., UIST 2016): "swarm user interfaces" from 2.6 cm wheeled robots, tracked by a high-speed DLP projector, with capacitive touch, acting as both display and input. — [Stanford HCI](https://hci.stanford.edu/publications/paper.php?id=341); [PDF](https://aviz.fr/wiki/uploads/Research/swarmui.pdf). (Year from my background knowledge; the page fetched did not show it.)
- Sony toio (announced June 2017): small cube robots that localise on printed mats. Paper-craft costumes turn them into walking characters or grippers, and an education lesson has children build instruments with toio. — [Hackaday 2017](https://hackaday.com/2017/06/08/sony-unveils-swarm-robots-for-kids); [Engadget 2017](https://www.engadget.com/2017/06/13/sonys-fantastical-toio-cubes-combine-robotics-with-papercraft); [AFREL toio education](https://afrel.co.jp/global/toio/)
- Cellulo also works as a tangible on printed activity sheets (see T14). — [EPFL](https://infoscience.epfl.ch/record/224129)
- Extra hardware: a printed mat (A0 print about €10–20), and an ArUco marker on the car plus a laptop webcam with OpenCV for pose. Difficulty: medium.
- Heritage mapping: an A0 printed "carpet board" as a game. Visitors pick a motif square and the car drives to it, plays its sound (T12) and tells its story. Or visitors push the car (sensed via webcam) to "draw" and the laptop completes the symmetric carpet motif.

**T17. Shape-changing add-ons (ShapeBots)**
- ShapeBots (Suzuki et al., UIST 2019): swarm robots with thin (2.5 cm) highly extendable linear actuators inspired by tape measures. They change shape to show data, act as controllers, or move objects. — [arXiv 1909.03372](https://arxiv.org/pdf/1909.03372); [Hackster](https://www.hackster.io/news/shapebots-swarming-robots-can-change-their-configuration-to-handle-different-tasks-59a5ae926e1d)
- Extra hardware: 1–2 SG90 servos raising a flag, banner or paper "costume" element (about €3–6). A tape-measure actuator with a small N20 motor is possible but harder. Difficulty: easy (servo).
- Heritage mapping: the car raises an embroidered-style banner or a "tree of life" cut-out at dramatic moments in the dance (T10), or a servo "handkerchief" for hora or Căluș.

### Inferences
- Webcam tracking also fixes the mecanum dead-reckoning drift problem for T1, T4 and T6, so it is a high-value shared component across techniques.

### Gaps
- No tabletop tangible project with folk heritage content was found.

## 8. Car-like or small robots recreating traditional folk art forms anywhere in the world

### Takeaway
The clearest precedents are **rangoli and kolam** floor-art robots in India, framed explicitly as heritage preservation, and the **EggBot** with its wax "Electro-Kistka" for Ukrainian pysanky-style eggs. The EggBot is directly relevant because Romanian ouă încondeiate also use wax resist (background knowledge). Art-robotics performance (Sougwen Chung) offers a human-robot co-creation framing.

### Cited Findings

**T18 / T20. Rangoli/kolam robots (folk floor art)**
- An Arduino Uno with 2 servos traces rangoli on the ground. The builders admit the results were rough. — [Arduino Project Hub](https://projecthub.arduino.cc/RoboticsEveryDay/042820c2-9d21-423b-95b9-4c5b8e0fa7f3); [Instructables](https://www.instructables.com/Rangoli-Making-Robot-Sand-Art-Making-Robot-Arduino)
- Rang-Bot: a Cartesian CNC moves a colour dispenser to reproduce a rangoli image on the floor (60 cm workspace, 22 W). — [SlideShare](https://www.slideshare.net/slideshow/the-rang-bot-cnc-rangoli-maker-242068801/242068801)
- An IJERT paper frames CNC (GRBL, toolpath generation) as preservation of rangoli and kolam, which are transmitted orally and by observation and so vulnerable to loss (IJERT Vol. 15, Issue 8; year inferred from the volume as about 2026, not confirmed). — [IJERT](https://www.ijert.org/using-cnc-techniques-to-preserve-traditional-floor-arts-a-digital-manufacturing-approach-ijertv15is080291)
- Kolam is a line drawing of straight lines, curves and loops around a grid of dots, which makes it suited to algorithmic drawing. — [Wikipedia: Kolam](https://en.wikipedia.com/wiki/Kolam)
- Extra hardware: as T6 (salt or sand dispenser) or T4. Difficulty: medium.
- Heritage mapping: a direct template. Romanian scoarță and egg motifs are also grid-based geometric patterns (my observation), so the same "dot grid to toolpath" pipeline applies, and the same "oral tradition at risk" preservation story fits.

**T19. EggBot and wax-resist egg decoration (pysanky)**
- EggBot (original concept by motion-control artist Bruce Shapiro, 1990): a 2D plotter wrapped around a rotating egg, with a servo pen lift. Evil Mad Scientist's Electro-Kistka wax pen enables wax-resist dyeing "in the same style as Ukrainian pysanky". The original kit has been discontinued; the Bantam Tools EggBot and open-source DIY GRBL/Uno versions exist. — [Hackaday 2014](https://hackaday.com/2014/04/15/the-egg-bot-gets-a-little-wax-stabby); [EMSL kistka tag](https://evilmadscientist.com/tag/kistka); [Make](https://makezine.com/article/craft/fine-art/how-the-original-eggbot-was-hatched); [Instructables DIY Arduino EggBot](https://instructables.com/DIY-Arduino-Based-EggBot)
- The EggBot FAQ says machine-made egg art is fine unless passed off as handmade pysanky, a useful ethics talking point for the heritage pitch. — [Hackaday 2014](https://hackaday.com/2014/04/15/the-egg-bot-gets-a-little-wax-stabby)
- Extra hardware (car adaptation): not a car technique as such. A cheap hybrid is the car carrying an egg on a servo-rotated cradle past a fixed marker, or the car "unrolling" the egg's motif band on the floor (T1/T4/T6). Difficulty: medium to hard for actual eggs.
- Heritage mapping: Romanian painted eggs. Have the car draw the flattened band of an egg motif in light or glow, then show the same motif projected on a 3D egg on the laptop.

**T21. Human-robot co-drawing performance (Sougwen Chung, D.O.U.G.)**
- D.O.U.G._1 (2015) is an arm mimicking Chung's hand via computer vision. D.O.U.G._2 (2017) was trained on her drawing gestures. D.O.U.G._L.A.S. / *Omnia per Omnia* (2018) is a swarm of mobile robots painting with her, steered by NYC surveillance-camera motion data. Sources disagree on whether that data was live or used for training. — [MIT Docubase](https://docubase.mit.edu/project/drawing-operations); [MIT Tech Review 2025](https://www.technologyreview.com/2025/02/17/1111387/ai-sougwen-chung-art-robots-collaboration/amp/); [sougwen.com](https://sougwen.com/work/collectivity-drawing-operations)
- The performances are improvised, about 9 minutes per painting. — [sougwen.com](https://sougwen.com/work/collectivity-drawing-operations)
- Extra hardware: laptop webcam to see a human's strokes. Difficulty: medium.
- Heritage mapping: "symmetry duet". A person draws half a carpet motif on a whiteboard or sheet, the laptop mirrors it (scoarțe are typically mirror-symmetric, which is background knowledge), and the car completes the other half in chalk, salt or light.

**T22. Swarm or group art workshops with small robots (education framing)**
- ECAL's "Thymio meets ECAL" workshop had students program 50 Thymios to write words combined into sentences. ECAL's Thymio installation "Error is Human" was commissioned by the Vitra Design Museum. — [ECAL](https://ecal.ch/en/feed/projects/5928/thymio-meets-ecal); [ECAL Error is Human](https://ecal.ch/en/feed/projects/5711/error-is-human/)
- Heritage mapping: if several teams or cars are available, each car draws one motif tile and together they compose a full carpet (a swarm "șezătoare", the traditional communal craft gathering; my framing).

### Inferences
- Best "heritage plus robot" storytelling precedents to cite in a pitch: the rangoli/kolam preservation paper (T20), the EggBot/pysanky kistka (T19), Yangko and Japanese folk dance robots (T10), and Cellulo-style accessible tangibles (T14).
- **Shortlist for a 25 h build on Uno + shield + laptop (my ranking):**
  1. **T2 + T3** mecanum strafe bitmap light painting of a carpet motif (strip about €8, high wow factor, uniquely mecanum).
  2. **T4** UV-LED glow writing on phosphorescent sheet ("fading heritage", no pen lift, about €20).
  3. **T12 + T11** "play the carpet": colour sensor reads a printed motif and outputs folk-instrument notes from the laptop and/or motor whine (about €5).
  4. **T9 + T10 + T17** robot hora: laptop beat tracking, mecanum strafe/orbit primitives, servo handkerchief (about €3).
  5. **T6 / T20** coloured-salt carpet motif (rangoli-style dispenser, about €3, messy but tactile).
  6. **T14** touch-the-carpet guided tracing for blind visitors (about €2).
- Shared infrastructure that makes several of these work: laptop to Uno serial protocol (move primitives plus LED/servo commands), webcam ArUco tracking for drift correction, and a motif library (grid bitmaps of carpet and egg motifs) reused for light, glow, salt and sound.
- Mecanum wheels have big rollers and drift on smooth floors. Test the arena surface (carpet versus vinyl versus a glow sheet) early. This is practical engineering inference.

### Gaps
- No project found where a car-like robot recreates Romanian folk art (carpets, eggs, dances or music). That supports novelty, but my searches were English-language only. I did not search Romanian-language sources ("robot covor", "ouă încondeiate robot").
- I found no sources on robot loom shuttles, water-on-hot-surface drawing, or mecanum-specific dance or art.
- Some years (Zooids 2016) come from my background knowledge rather than fetched pages. BeachBot's year wasn't confirmed in what I read.
