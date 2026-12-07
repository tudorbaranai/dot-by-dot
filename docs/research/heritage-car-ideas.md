# Make the car move heritage, not talk

> Research from day 1, 7 Dec. The team then picked a different idea, the drawing car in the README.
> Kept for reference: the user groups and sources may still feed into the pitch. Notes in [notes/](notes/).

**Our best bet is a car that moves heritage, not one that talks about it.** The top pick is a hand-on-car tactile tracer: a blind person rests a palm on the car and feels a Bucovina carpet or egg motif while the car traces it. Second is a gesture-adaptive "căiuț" (hobby horse) that lets a motor-impaired user perform the Malanca dance. Third is a hora leader that sends the 7/8 meter to deaf dancers as rumble on the PS2 pad. All three need no extra parts, use mecanum motion as the point rather than a gimmick, and serve a named user group. That last part matters: 25H winners have consistently served a concrete group and shown it working live ([usv.ro 2024](https://usv.ro/25husv-post-eveniment/)). The jury chair works on gesture input for low-vision and motor-impaired users and on ability-based design ([MintViz research](https://mintviz.usv.ro/research.php)). And because all three 2025 winners were conversational systems ([suceavalive.ro](https://suceavalive.ro/studentii-de-la-usv-au-creat-interfete-conversationale-cu-inteligenta-artificiala-la-concursul-25husv-2025/)), every idea below keeps speech out of the main loop. The research found prior work for each building block, but none of these heritage-plus-accessibility combinations on a mobile robot. The searches were English-only and thin in places, so read "novel" as "not found".

## Ten ideas, ranked by originality, feasibility and jury fit

| # | Idea | Heritage | Group | Feasibility | Why this rank |
|---|------|----------|-------|-------------|---------------|
| 1 | **Urmează motivul**: hand-on-car tactile motif tracer | Scoarțe, Ciocănești egg motifs | Blind / low vision | High | Mature evidence base, new content, no parts, safe demo |
| 2 | **Căiuțul meu**: ability-based gesture hobby horse | Malanca / căiuți winter theatre | Motor impairments, wheelchair users | High | The chair's own research field, turned into a performance |
| 3 | **Simte hora**: 7/8 rumble dance leader | Hora, sârba, Arcanul, Hutsul dances | Deaf / hard of hearing | High | Truest mecanum match; tactile aksak meter is an open question |
| 4 | **Cântă covorul**: music-box carpet scanner | Scoarțe, ie, Hungarian kalotaszeg embroidery | Blind; ethnic minorities | High (camera-dependent) | Soundweaving precedent, but only for sighted audiences |
| 5 | **Malanca în semne**: LSR signs summon troupe characters | Bear, Goat, căiuți, Irozii star | Deaf children (LSR) | Medium | Very original; LSR sign accuracy is the risk |
| 6 | **Chemarea trâmbiței**: hands-free herding by calls | Transhumance (UNESCO 2023), trâmbița | Motor impairments; blind | Medium | Hands-free input fits the jury; noisy room is the risk |
| 7 | **Toaca umblătoare**: walking robot semantron | Toaca at Putna and the painted monasteries | Deaf (felt rhythm); blind | Medium | Most Suceava-specific; weakest accessibility case |
| 8 | **Hora Freeze / Podul de piatră** | Hora, children's singing game | Autistic children | High | Easy, but closest to existing NAO studies |
| 9 | **Bătrâneasca din Vicov**: notation-to-motion for seated elders | Bucovina village dance sheets, Romanian notations | Elderly, wheelchair users | Medium | Novel technique; source sheets not yet read |
| 10 | **Războiul de lumină**: strafing light-loom | Scoarțe, egg bands | Low vision (weak) | Medium | Most spectacular, weakest user story, reads as "drawing robot" |

## The ten ideas in detail

### 1. Urmează motivul: a hand-on-car tracer that lets blind visitors feel folk motifs

A blind visitor rests a palm on a knob on top of the car while it slowly traces a motif at table scale: the rhombus, the ram's horns, the tree of life, the bands of a painted egg. The PS2 pad in the other hand rumbles at every corner. The visitor then picks the matching raised-line card. Why do it: small robots as moving tactile displays for blind users are a well-evidenced research line (RoboGraphics: [CU Boulder](https://www.colorado.edu/atlas/robographics-dynamic-tactile-graphics-powered-mobile-robots); BotMap: [Ducasse et al.](https://people.irisa.fr/Marc.Mace/pdfs/ducasse_j_18_1.pdf); Cellulo: [EPFL](https://infoscience.epfl.ch/record/224129)), but no source found applies it to folk ornament. That puts us on ground the jury respects, with new content.

- **Heritage:** wall carpets (scoarțe, UNESCO 2016, [list](https://en.wikipedia.org/wiki/List_of_Intangible_Cultural_Heritage_elements_in_Romania)). Bucovina egg motifs are built on **symmetry, alternation and repetition** ([Europeana](https://classic.europeana.eu/en/item/951/Culturalia_33a7e400_d12a_48b1_961d_d02230f4975a)), and Ciocănești, about 70 km from Suceava, has an egg museum with over 3,000 pieces ([RRI](https://www.rri.ro/en/features-and-reports/inside-romania/the-ethnography-museum-in-ciocanesti-id1006944.html)).
- **Group:** blind / low vision. For low vision, add a high-contrast, magnified live view of the path on the laptop, a nod to Vatavu's Senses++ project.
- **Mecanum hook:** the car moves in any direction without turning, so the knob never twists the user's wrist and rhombus diagonals come out straight. A differential-drive car would rotate the hand at every corner.
- **AI:** the camera photographs a printed motif or a real carpet. OpenCV contour extraction and simplification turn it into waypoints, and a small classifier names the motif family.
- **Parts:** a foam or bottle-cap knob, and glue-line raised cards (about €0–2). Optional: a coin vibration motor in the knob, on pin A3 through a transistor.
- **Feasibility:** High. Encoder-only paths under about 50 cm, no localisation needed.
- **Demo moment:** a blindfolded juror feels a motif and picks the right card out of three. Then the car traces a motif it has just read from a photo the juror chose.

### 2. Căiuțul meu: ability-based gestures let a motor-impaired user perform the hobby-horse dance

The user drives a costumed car "căiuț" (hobby horse) with whatever movement they can make: a head tilt, one finger, a forearm sweep. Each recognised gesture launches a full danced figure (prance, circle, bow). A 30-second calibration records the user's own range of motion and sets the thresholds. Why do it: this is the chair's own field turned into a performance, matching his projects on motor impairment and gesture input (WearSkill, MotorSkill) and on ability-based design (A(I)BILITIES) ([MintViz](https://mintviz.usv.ro/research.php)). A small input buys a rich movement, which is the whole point for someone with limited motion.

- **Heritage:** căiuții are part of the Malanca masked theatre of the upper Suceava valley ([ICR](https://www.icr.ro/uploads/files/obiceiuri-de-iarna-an-bucovina.doc); [Cajvana study](https://ceeol.com/search/article-detail?id=1193543)). Suceava holds a street parade of bears, goats and masks every December ([Observator](https://observatornews.ro/social/strazile-din-suceava-au-explodat-in-culoare-ursi-capre-si-masti-traditionale-au-cucerit-orasul-641347.html)), so the timing is right this week.
- **Group:** upper-body motor impairments and wheelchair users. Cite Gesture-A11Y, 22,854 gestures from users with visual and/or motor impairments ([W4A'25](https://mintviz.usv.ro/publications/2025.W4A.1.pdf)), and the jury's wearable and imagined-device studies ([CHI'22](https://mintviz.usv.ro/publications/2022.CHI.pdf); [CHI'26](https://mintviz.usv.ro/publications/2026.CHI.1.pdf)).
- **Mecanum hook:** one gesture triggers a figure that mixes strafe, diagonal and spin, and the horse keeps facing the audience while it moves sideways.
- **AI:** MediaPipe hand or face landmarks feed a per-user few-shot classifier (k-NN on samples recorded at calibration), with thresholds adapted to the user.
- **Parts:** a cardboard horse head and skirt. Optional: one SG90 servo on the PCA9685 for a nodding head (about €2–3).
- **Feasibility:** High. The vision models are off the shelf and the figures are scripted.
- **Demo moment:** a juror keeps both hands in their lap and makes the horse dance with head nods. A second juror recalibrates in 20 s and does the same with one finger.
- **Risk:** a gesture-controlled car alone is a hobby staple. The per-user calibration and the performance are what make it new.

### 3. Simte hora: the car leads a hora while the pad rumbles the meter for deaf dancers

The laptop beat-tracks a recording of a hora, sârba or 7/8 geampara. The car dances the floor path: sideways along the circle while facing the centre, with a "stamp" done as a quick forward-back jolt. The pad rumbles every beat, harder on the downbeat, so the 2+2+3 grouping can be felt. Why do it: early-deaf people can synchronise to vibrotactile beats ([Frontiers 2017](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5601036/)), and a vibrating glove and belt aided hearing-impaired dancers over 3 months ([DanceVibe](https://link.springer.com/10.1007/978-3-319-90740-6_2)). No folk-dance robot for deaf users was found, and whether people can feel aksak (uneven) meters through vibration appears unstudied.

- **Heritage:** the Arcanul's documented side-cross-side-hop step, with a 1530 Humor Monastery fresco said to show arcan dancers ([Wikipedia](https://en.wikipedia.org/wiki/Arcan_(dance))). Northern Moldavian men's dances move anticlockwise in unison ([Eliznik](https://eliznik.org.uk/traditions-in-romania/traditional-dance/ceata-mens-group-dances/carpathian-mens-group-dances/)). Minority bonus: Bucovina's Huțulca was inspired by the Hutsuls ([SoCal Folk Dance](https://socalfolkdance.org/dances/H/Hora_Pojorenilor.pdf)), and there is a Hutsul Arkan ([Wikipedia](https://en.wikipedia.org/wiki/Arkan_(dance))).
- **Group:** deaf / hard of hearing; seated older adults can follow with their hands.
- **Mecanum hook:** circle dances side-step along the circle while facing the centre, which is a strafe plus rotation. This is the strongest match between the chassis and the culture in all the notes.
- **AI:** beat and downbeat tracking (librosa or madmom), 2/4 vs 7/8 meter detection, and a scheduler that picks a motion primitive per beat. Do the audio on the laptop, because the robot's own motor noise skews an on-board mic ([DFRobot](https://community.dfrobot.com/makelog-312965.html)).
- **Parts:** none.
- **Feasibility:** High for tracks analysed in advance, Medium for live music.
- **Demo moment:** a juror in noise-cancelling headphones holds the pad and steps a 7/8 phrase in time with the car.
- **Risk:** Moldovan students programmed NAO humanoids to dance the hora ([noi.md](https://noi.md/md/societate/roboti-care-danseaza-hora-la-utm)), so do not claim "first robot hora". There is only one pad, so only one dancer gets rumble.

### 4. Cântă covorul: a music-box car that makes woven patterns audible to blind users

The car strafes row by row over a printed carpet or ie strip. A downward camera reads each grid cell, and the laptop plays it as a note in a folk mode, with colour setting the instrument. The pad pulses once per cell, so a symmetric motif becomes an audible palindrome. Why do it: Zsanett Szirmay's *Soundweaving* turns Eastern European folk embroidery into music-box tunes, but for sighted audiences ([Selvedge](https://www.selvedge.org/blogs/selvedge/soundweaving)). Sonified textiles for blind readers and weavers are an active ASSETS/TACCESS topic ([Desai et al.](https://aashakadesai.github.io/3559400.3565586.pdf); [Melodie](https://kborgos.github.io/docs/taccess-melodie-final.pdf)). Combining them on a mobile robot was not found.

- **Heritage:** scoarțe, ie cross-stitch; Szirmay's Hungarian link justifies adding a kalotaszeg (Transylvanian Hungarian) strip.
- **Group:** blind / low vision; ethnic minorities (Hungarian, Hutsul motifs).
- **Mecanum hook:** a sideways raster scan, like a weft thread, keeps the camera aligned with the grid without turning.
- **AI:** grid detection, k-means colour clustering, mapping to a scale, and optional symmetry detection.
- **Parts:** none if the camera can be taped facing down. Otherwise a TCS34725 colour sensor (about €3–8) on the I2C header.
- **Feasibility:** High with a USB webcam, Medium otherwise.
- **Demo moment:** with eyes closed, a juror hears two strips and says which is symmetric, or which is Romanian and which is Hungarian.
- **Combine:** pairs naturally with idea 1 (feel it, then hear it).

### 5. Malanca în semne: Deaf children summon winter-troupe characters in Romanian Sign Language

A Deaf child signs one of about five LSR (Romanian Sign Language) signs to the camera: bear, goat, horse, star. The car becomes that character and performs its signature move: the bear's collapse and revival, the goat's clacking servo jaw, the horse's prance. Why do it: sign recognition already guides Deaf visitors in a Greek museum ([SignGuide](https://ercim-news.ercim.eu/en141/special/towards-more-inclusive-museums-using-ai-guidance-in-sign-language)), and even Pepper signs Italian Sign Language poorly ([ICSR 2025](https://arxiv.org/abs/2509.09889v1)). So recognising signs, not producing them, is the right side of the problem, and no LSR heritage project was found.

- **Heritage:** the Bear dance is kept mostly in Bucovina and Moldavia ([Romania Insider](https://www.romania-insider.com/winter-holidays-and-christmas-traditions-in-romania-the-bear-dance-the-masked-carolers-and-the-goat)); the full Malanca cast is in the [ICR doc](https://www.icr.ro/uploads/files/obiceiuri-de-iarna-an-bucovina.doc).
- **Group:** Deaf children who use LSR.
- **Mecanum hook:** a different holonomic gait per character (the bear sways, the goat skips sideways).
- **AI:** MediaPipe Hands plus a small classifier trained on signs the team records, giving a novel micro-dataset.
- **Parts:** one servo for the goat jaw (about €2–3), paper masks.
- **Feasibility:** Medium. The signs must be correct LSR, so check a reference video or a Deaf signer.
- **Demo moment:** a juror learns the sign for "urs" (bear) in 10 s, signs it, and the car "dies" and revives.

### 6. Chemarea trâmbiței: hands-free herding by shepherd calls

The user whistles or hums one of four short calls (gather, go, left, stop) modelled on trâmbița signals. The laptop classifies the call, and the car, acting as sheepdog, pushes paper sheep along a route from lowland to mountain into a cardboard sheepfold (stână). Why do it: it is hands-free and sight-free input for people who cannot hold a pad, framed in Romania's 2023 UNESCO transhumance listing ([CNR-UNESCO](https://www.cnr-unesco.ro/en/activity/transhumance-the-tenth-element-of-intangible-heritage-inscribed-on-the-unesco-list)). In Bucovina the trâmbița is used to call sheep into the folds ([Wikipedia: Bucium](https://en.wikipedia.org/wiki/Bucium)).

- **Group:** motor impairments (no hands needed); blind users (audio only).
- **Mecanum hook:** it pushes sheep sideways without turning.
- **AI:** pitch-contour features plus a few-shot call classifier trained on site.
- **Parts:** a plastic whistle or recorder (about €2), paper tokens.
- **Feasibility:** Medium. A noisy hackathon room is the main risk, and pitch-based features hold up better than generic sound classifiers.
- **Demo moment:** a juror hums "gather" and the car sweeps three sheep into the fold.

### 7. Toaca umblătoare: a walking robot semantron

Two servo mallets strike a small beech board on the car while it circles a cardboard church, echoing the times when a Putna monk carried the toaca around the church ([Putna](https://www.putna.ro/en/contemporary-fathers-with-a-godly-life-icons-of-holiness)). The rhythm is learned from a recording, and the pad mirrors each strike. Why do it: the toaca is the most Suceava-specific sound object, with tempos from slow and heavy to fast and firm ([Puterea](https://www.puterea.ro/?p=479198)), and no robotic toaca was found.

- **Group:** deaf / hard of hearing (feel the rhythm); blind users (locate the car by sound). The weakest accessibility case of the top seven.
- **Mecanum hook:** it orbits with the mallet side always facing the church.
- **AI:** onset detection turns a recorded toaca into a strike schedule, and tempo varies with position.
- **Parts:** 2 servos (about €4–6), a beech offcut, wooden mallets.
- **Feasibility:** Medium. Servo strike strength is uncertain and no Bucovina rhythm transcription has been published, so record one.
- **Demo moment:** lights dimmed, the car circles the church striking an accelerating toaca while a juror feels it in the pad.

### 8. Hora Freeze / Podul de piatră: predictable folk play for autistic children

The car dances a fixed hora loop and freezes when the music stops, and the child freezes too. Rumble means "go" and stillness means "freeze", a tactile cue for children sensitive to sound. Then the child takes a turn driving. Optionally, two servo arms form the "stone bridge" that drops when the song ends. Why do it: autistic children showed more attention when dancing Dance Freeze with NAO ([PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC7985886)), and turn-taking robot games work as an observation tool ([Applied Sciences](https://doaj.org/article/644609f27e4542e7a82161c470363f53)). Folk games have not been tried.

- **Group:** autistic children. **Mecanum hook:** weak; encoders make every repeat identical, which is the point here.
- **AI:** MediaPipe Pose motion energy scores whether the child froze; the laptop detects when the music stops.
- **Parts:** none; optionally 2 servos and cardboard arms.
- **Feasibility:** High. **Demo moment:** a juror plays freeze with the car and the screen shows their freeze score.
- **Risk:** the least original idea, since the evidence is n ≤ 5 autistic children and the format copies NAO studies.

### 9. Bătrâneasca din Vicov: the car reads dance notation for seated elders

An LLM turns a Bucovina village dance teaching sheet into (beat, dx, dy, dθ) moves. The car dances it at a tempo set by the seated or wheelchair-using elder mirroring it, slowing when the camera sees them fall behind. Why do it: Romania has its own dance notations, from Proca-Ciortea's Romanotation (1956) to Vasilescu's system ([Wikipedia](https://www.wikipedia.org/wiki/Choreology); [Vasilescu sheet](https://www.socalfolkdance.org/notation/jocdezestre_vasilescu.pdf)), and a teaching sheet exists for Bătrâneasca din Vicov ([PDF](https://socalfolkdance.org/syllabi/syllabus_instructor_oakes_2018/Batrineasca_din_Vicov_Romanian.pdf)). Robot partner dance with older adults has proven feasible ([PLoS ONE, n=16](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5646767/); [care-home pilot](https://doaj.org/article/3f5c056b74cd4c9d8208156c99e254ba)).

- **Group:** elderly, wheelchair users. **Mecanum hook:** side steps along the line of dance, and turns as spins.
- **AI:** an LLM notation parser, plus pose-based lag detection that adapts the tempo. The output is motion, not talk.
- **Parts:** none. **Feasibility:** Medium. The sheets were found but not read, so hand-transcribe one as a fallback.
- **Demo moment:** paste a new count sheet live, and the car dances it 30 s later.

### 10. Războiul de lumină: a strafing light-loom that paints a carpet in light

A vertical strip of 30–60 LEDs on a mast shows one column of a carpet motif at each position while the car strafes at constant speed. The laptop webcam stacks frames into a "software long exposure", so the carpet builds up live on the projector. Why do it: it is the most spectacular, uniquely mecanum demo, building on Adafruit's column-by-column NeoPixel Painter ([Adafruit](https://learn.adafruit.com/neopixel-painter/overview)) and robot light painting ([IEEE Spectrum](https://spectrum.ieee.org/beautiful-light-paintings-from-thymio-ii)). No mecanum version was found.

- **Group:** weak; low vision benefits from huge high-contrast output, and a motor-impaired user could pick the motif by gesture (borrow from idea 2).
- **Mecanum hook:** sideways travel at a constant heading, which a differential-drive car cannot do.
- **AI:** grid quantisation and palette reduction of a real carpet photo; frame stacking.
- **Parts:** WS2812B strip and mast (about €5–10), data on A2, a separate 5 V feed for the LEDs.
- **Feasibility:** Medium. Strafe speed must be calibrated, and drift skews the image.
- **Demo moment:** lights off, the car glides 1.5 m and a carpet appears on the projector.
- **Risk:** the jury may file it with drawing robots.

## Top three: one motion engine, three abilities

**Recommendation: build idea 1 as the core, make idea 2 the second act, and keep idea 3 as a 30-second encore if time allows.** All three run on the same stack: a serial protocol from laptop to Uno carrying motion primitives (vx, vy, ω, duration) and rumble commands, encoder-timed moves on the Uno, and a laptop library of motifs and figures. What changes between them is only the input layer (hand resting on the car, adaptive gestures, music) and the output channel (motion plus rumble). That is literally **ability-based design**: the same heritage content, adapted to each person's abilities. It is the term the chair's current A(I)BILITIES project uses ([MintViz](https://mintviz.usv.ro/research.php)), so the pitch can say it plainly.

A three-minute demo could run: a blindfolded juror feels and identifies a rhombus; a second juror makes the căiuț dance with head nods after a 20-second calibration; and if it works, the car closes with a hora whose meter the first juror feels in the pad. A rough timeline: the serial protocol and encoder moves are done by hour 6, the tracer is demo-ready by hour 12, the gesture layer by hour 18, and the rest is rehearsal and slack. If parts shopping is not possible today, these three still need nothing beyond the kit, a knob and cardboard. Idea 4 is the best substitute for idea 3 if the team prefers blind users throughout.

Deliberately dropped: a dementia reminiscence cart, because 2025's second place was already a memory-recall system ([suceavalive.ro](https://suceavalive.ro/studentii-de-la-usv-au-creat-interfete-conversationale-cu-inteligenta-artificiala-la-concursul-25husv-2025/)). Also dropped: remote telepresence into inaccessible churches, because remote-driven museum robots won Tate's IK Prize back in 2014 ([Tate](https://tate.org.uk/press/press-releases/after-dark-winning-project-inaugural-ik-prize-revealed-tate-britain)).

## Caveats

**Mecanum odometry drifts.** The rollers slip sideways, especially on smooth floors, so encoder-only paths stay accurate only for small figures (keep them under about 1 m) and degrade with every spin. Test the actual floor or table surface in the first hour. If drift ruins ideas 1 or 10, an ArUco marker on the car and a webcam overhead fix it, but that uses up the camera. This is engineering judgement from the notes, not a measured figure. Also check how the 4 encoders are wired: the Uno has only two external interrupt pins, so counts may drop at speed.

**Missing and unknown parts.** The kit has no servos, ultrasonic sensor or Bluetooth module, so ideas 5, 7, 8 (bridge) and 2 (nodding head) need servos bought today. The camera is unidentified: if it is not a USB webcam the laptop can read, ideas 1, 2, 4, 5 and 8 need a phone or laptop webcam instead. The USB serial link tethers the car to the laptop, which limits spins and circling (ideas 3, 7, 9). Plan cable slack or a laptop on a rolling chair. There is one PS2 pad, so only one person gets rumble. Only A2 and A3 are free, so put LEDs or vibration motors there and servos on the PCA9685 outputs, and check the servo power rail. All prices are rough hobby-market estimates.

**Thin sources.** None of the heritage-plus-robot combinations was found anywhere, but the searches were in English only, so "novel" means "not found". There is no published Bucovina toaca rhythm transcription and no gait documentation for căiuții. No LSR dataset was verified, so the signs must be checked. The Vicov and Pojorâta dance sheets were found but not read. Tactile perception of aksak meters is an open question, so pitch it as a question, not a finding. The accessibility evidence behind these ideas is mostly small lab or feasibility studies (n of 3–16). Nothing is known about the research interests of the other two jurors (Guriță, Terenti).
