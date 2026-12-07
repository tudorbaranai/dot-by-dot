# Accessibility technology combining mobile robots / AI with cultural heritage, for under-served groups

Scope note: catalogue of approaches, studies and projects (numbered C1-C30) where a mobile robot or AI makes heritage (art, craft, dance, music, oral tradition, architecture) accessible to under-served groups. Researched December 2026; publication years noted. Each entry: what it does / group / evidence / link. The Romanian 25-hour hackathon adaptation for the car (4WD mecanum, Arduino Uno, encoder motors, servos, PS2 gamepad with rumble, camera, laptop AI over USB serial) is under each section's **Inferences**, because those adaptations are our proposals, not sourced facts. Where no source was found, that is stated under **Gaps**.

---

## 1. Haptic / kinesthetic guidance robots for blind users (following a robot, robotic canes, tangible swarm robots, robot-made tactile graphics)

### Takeaway
There is a mature research line (2017-2026) on **small wheeled robots as moving tactile displays** for blind users (RoboGraphics, BotMap, SwarmHaptics, tangible treasure-hunt robot) and on **guide robots in museums** (Kayukawa CHI'23 suitcase robot, CHI'26 group-tour robot, WanderGuide). None of the ones found applies this to folk patterns or architecture. A mecanum car that a blind person "holds and follows" while it traces the outline of a motif or a church floor plan fits directly into this line and is rare in heritage.

### Cited Findings
- **C1. RoboGraphics (ASSETS 2019, Univ. of Colorado Boulder).** Small robots move over a touchscreen tablet that carries a static tactile overlay, so the tactile graphic changes over time. A Braille Assistant app makes the robots form Braille characters. *Group:* blind / low-vision. *Evidence:* the authors report that participants explored data quickly and accurately (lab study). — [RoboGraphics, CU Boulder ATLAS](https://www.colorado.edu/atlas/robographics-dynamic-tactile-graphics-powered-mobile-robots); [NSF PAR copy](https://par.nsf.gov/biblio/10165067)
- **C2. Haptic Video Player (CU Boulder).** Uses off-the-shelf robots as a tactile display for video annotations. The authors stress that a robot swarm is modular, so robots can be added or removed, and that robots convey information by moving over a surface to draw shapes or point a direction. — [NSF PAR](https://par.nsf.gov/servlets/purl/10094096)
- **C3. BotMap (Ducasse et al., 2018).** Small actuated tabletop robots stand for landmarks on a digital map and move when the map is panned or zoomed, so blind users get an interactive tactile map. — [Ducasse et al. PDF](https://people.irisa.fr/Marc.Mace/pdfs/ducasse_j_18_1.pdf)
- **C4. Tangible robot in a collaborative treasure hunt for visually impaired people (Chibaudel et al., 2020).** A small tangible robot is used in a collaborative game. The paper argues that tangible interfaces suit this group because they rely on manipulation and haptic feedback. — [Chibaudel et al. PDF](https://people.irisa.fr/Marc.Mace/pdfs/chibaudel_q_20_1.pdf)
- **C5. SwarmHaptics (Stanford, CHI 2019).** A swarm of small wheeled robots acts as a haptic display that touches or pushes the user. It was not designed for blind users, but it shows that robots can deliver haptic patterns. — [Stanford HCI](https://hci.stanford.edu/publications/paper.php?id=367)
- **FluxMarker (ASSETS 2017)**, a non-robotic precursor: dynamic magnetic tactile markers on static raised-line graphics, designed to be low-cost and scalable. — [arXiv 1708.03783](https://arxiv.org/pdf/1708.03783)
- **US patent 9372095: mobile robots moving on a visual display.** Robots track the visual features of a drawing (street or transit maps). Each robot has its own texture, which marks a different information layer. The patent presents this as cheaper than swell paper, which it calls expensive and time-consuming. — [USPTO PDF](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/9372095)
- **C6. Museum navigation robot for blind visitors (Kayukawa et al., CHI 2023, CMU/Miraikan).** A suitcase-shaped autonomous robot that a blind visitor steers toward chosen exhibits, with audio descriptions along the route. *Evidence:* field study at a science museum, where participants accepted the robot well. — [CMU RI](https://ri.cmu.edu/publications/enhancing-blind-visitors-autonomy-in-a-science-museum-using-an-autonomous-navigation-robot); [preprint](https://wotipati.github.io/projects/CHI2023_MuseumTour/paper/CHI'23_MuseumTour_preprint.pdf)
- **C7. Robot for blind people in mixed sighted group tours (Hu, Kuribayashi et al., 2026 preprint / CHI 2026).** Based on interviews with 5 blind people and 5 museum experts, the robot helps the blind user follow the human guide, signal the guide, and get descriptions of nearby positions and surroundings. *Evidence:* field study with 8 blind participants. — [arXiv 2602.04458](https://arxiv.org/html/2602.04458v2)
- **WanderGuide (2025):** an indoor robotic guide without a map, built for exploration by blind people (only the paper's reference list was retrieved; method not verified). — [arXiv 2502.08906](https://arxiv.org/pdf/2502.08906)
- **GuideCopter (CHI 2021):** a drone-based precise haptic guidance interface for blind or visually impaired people. — [GuideCopter PDF](https://researchgate.net/profile/Matthias-Kranz-2/publication/351419461_GuideCopter_-_A_Precise_Drone-Based_Haptic_Guidance_Interface_for_Blind_or_Visually_Impaired_People/links/60b7149992851cde884a9007/GuideCopter-A-Precise-Drone-Based-Haptic-Guidance-Interface-for-Blind-or-Visually-Impaired-People.pdf)
- **Shape-changing haptic navigation interface (Scientific Reports, Dec 2024)** for people with vision impairment. — [DOAJ](https://doaj.org/article/f30d40182eca4088b51baf08e377dde1)
- **Tactile replicas plus audio for blind / partially sighted visitors:** conservation rules that forbid touching originals limit access. This motivates replicas and robot surrogates. — [PMC12349205](https://pmc.ncbi.nlm.nih.gov/articles/PMC12349205/)

### Inferences (car adaptations, our proposals)
- **"Follow-the-motif" kinesthetic tracer (from C1-C3, C5).** A blind user rests a hand on a 3D-printed handle or knob on top of the car. The mecanum base can move in any direction without turning (holonomic), so it can trace the outline of a Romanian motif exactly: *romb* (diamond), *coarnele berbecului* (ram's horns), *pomul vieții* (tree of life), the cross-stitch grid of an *ie* blouse. Encoders give repeatable paths. Each motif is stored as a waypoint list on the laptop. The camera can read a printed motif and vectorise it with OpenCV, so a new pattern becomes a path. The PS2 rumble motor gives a pulse at every corner or colour change. In 25 h this is achievable: path following is open-loop on encoders, with no SLAM.
- **Floor-plan walker (C6, C7).** The car drives the floor plan of a wooden church from Maramureș, or the Voroneț monastery (Suceava county, relevant to a USV jury), at 1:20 scale on a table. The user follows it with a hand, and audio is triggered at the narthex, the nave and the altar. Rumble marks thresholds.
- **Swarm-of-one proxy (C1, C3).** RoboGraphics and BotMap need many robots. One mecanum car can stand in for a swarm by visiting the points one after another while the laptop speaks "point 3 of 7". This is cheaper, and honest about the trade-off.
- The positioning against the literature is clear: C1-C5 use maps and charts, and **no source found applies robot tactile tracing to folk ornament or textile heritage**.

### Gaps
- No verified study on a "robotic cane" applied to heritage. No specific toio-based ASSETS 2023/24 paper for blind users was confirmed in this search.
- WanderGuide's method and results were not verified (only its reference list was retrieved).

---

## 2. Sonification of visual art / patterns for blind users (folk patterns, textiles)

### Takeaway
Textile accessibility for blind makers is an active ASSETS/CHI/TACCESS topic: embroidered tactile graphics with sonification, the audio-enhanced loom Melodie, and blind weavers in Simphony. A Hungarian designer (Szirmay, *Soundweaving*) already turns Eastern European folk embroidery into music, but for sighted audiences. **No study was found that sonifies folk embroidery for blind users.** That is the open niche.

### Cited Findings
- **C8. Embroidered tactile graphics + sonification (Desai, Potluri, Lewis, Campos; 2022-2023).** Embroidery and sonification are presented together as a low-cost combination for blind / low-vision readers that fits into maker workflows. *Evidence:* ongoing work, early-stage. — [Desai et al. PDF](https://aashakadesai.github.io/3559400.3565586.pdf); [NSF PAR](https://par.nsf.gov/biblio/10465906); [FiberArts & Sonification](https://aaleyahlewis.github.io/documents/FiberArts_and_Sonification%20(2).pdf)
- **C9. Melodie (Borgos-Rodriguez, Das, Piper; ACM TACCESS).** An interactive floor loom that senses the weaving and gives audio feedback, made for weavers with vision impairments. This is a design inquiry. — [Melodie PDF](https://kborgos.github.io/docs/taccess-melodie-final.pdf)
- **C10. Simphony (Das, Gergle, Piper; CHI 2023).** Studies how blind weavers work with sighted instructors on fabric pattern design. — [Crossref DOI 10.1145/3544548.3581047](https://api.crossref.org/works/10.1145%2F3544548.3581047)
- **C11. Soundweaving (Zsanett Szirmay, Hungary).** Turns traditional Eastern European folk embroideries into punched cards for music boxes, which play gentle melodies. The audience is sighted. — [Selvedge](https://www.selvedge.org/blogs/selvedge/soundweaving)
- **Interactive sound textiles with blind participants (older study).** Blind and visually impaired participants wove small fabric samples that made sound effects when touched or squeezed. — [CORE PDF](https://core.ac.uk/download/82980149.pdf)
- **Aural Textiles (Journal of Textile Design Research and Practice, 2019).** Uses spectrograms of sound recordings as the source for knitted and woven patterns, the inverse direction (sound to pattern). — [Academia.edu](https://www.academia.edu/37354381/Aural_Textiles_Beyond_visual_pattern_making)

### Inferences (car adaptations)
- **"Music-box car" for the blind (C11 + C8).** The car drives slowly over a long printed strip of an *ie* motif, or a woven *covor* (rug) or *ștergar* (towel), with a downward-facing camera. The laptop turns each column of the cross-stitch grid into notes: row = pitch on a Romanian folk mode (for example the Dorian #4 used in doinas), colour = timbre (red = fiddle, black = cimpoi, the Romanian bagpipe). The PS2 rumble pulses on each stitch, so a blind user holding the pad hears and feels the pattern. This is Soundweaving made **for blind users, and mobile**, and nothing found does it.
- **Hungarian link:** citing Szirmay (a Hungarian designer, folk embroidery) gives a natural bridge to Hungarian minority heritage in Transylvania (for example *kalotaszegi* embroidery).
- **Two-way mode (Aural Textiles):** the user hums a melody and the car "draws" a motif by driving it. This is a stretch goal.

### Gaps
- No user study found that measures blind users' recognition of folk motifs from sonification. Evidence on sonified textiles is design inquiries, not controlled trials.
- No Romanian-specific heritage sonification project found.

---

## 3. Robots and dance for blind / deaf people; robots as dance partners for elderly / wheelchair users

### Takeaway
There is solid evidence that deaf people can synchronise to **vibrotactile beats**, and wearable vibrating dance aids exist (DanceVibe). Robot partner-dance for older adults has been shown feasible: PLoS ONE 2017 with n=16, and a 2022 care-home pilot. **No robot dance partner for wheelchair users and no folk-dance robot for deaf users was found**, so a hora / sârba "lead robot" with gamepad rumble beat is novel.

### Cited Findings
- **C12. Feeling the Beat (Frontiers in Neuroscience, 2017).** Tested 7 early-deaf and 14 hearing people bouncing in time to beats from a vibrating platform, with no sound. Hearing participants did better with sound than with vibration alone. Deaf participants could synchronise to the vibrotactile beat. — [PMC5601036](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5601036/); [Frontiers](https://www.frontiersin.org/journals/neuroscience/articles/10.3389/fnins.2017.00507/full)
- **C13. DanceVibe (Springer conference paper, ~2018).** A glove and belt that replay the music's beats as vibrations for hearing-impaired dancers. *Evidence:* 35 volunteers over 3 months. The authors report it adds to visual cues during learning and improves dance performance. — [Springer](https://link.springer.com/10.1007/978-3-319-90740-6_2); [EUDL PDF](https://eudl.eu/pdf/10.1007/978-3-319-90740-6_2)
- A vibrating dance floor lets dancers "feel the beat" (encyclopedia entry). — [Sage](https://sk.sagepub.com/ency/edvol/embed/music-in-the-social-and-behavioral-sciences/chpt/vibrotactile-devices-the-deaf)
- **C14. Robot for partner dance-based exercise with older adults (Chen et al., PLoS ONE 2017, Illinois / Georgia Tech / Emory).** A wheeled human-scale robot with arms, using admittance control, led 16 healthy older adults through a "Partnered Stepping Task" of forward and backward steps. *Evidence:* participants rated it useful, easy to use and enjoyable, which shows feasibility. — [PMC5646767](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5646767/)
- **C15. Social robot leading dance in long-term care (Univ. of Toronto, Robotics, 2022).** In a pilot, both staff and residents had positive attitudes toward robot-facilitated dance. — [DOAJ / Robotics](https://doaj.org/article/3f5c056b74cd4c9d8208156c99e254ba)
- A 2024-25 TU/e student project proposed Pepper as a dance leader for physical therapy with older adults who have mobility problems (concept only). — [TU/e wiki](https://dsdwiki.wtb.tue.nl/wiki/PRE2024_3_Group9)

### Inferences (car adaptations)
- **"Hora car" for deaf dancers (C12, C13).** The laptop runs beat tracking (for example librosa) on a recording of a *hora* or *sârba*, or reads a MIDI file. The car performs the dance's floor pattern: the hora circle, 3 steps right and 1 back, which mecanum strafing does well. Each PS2 pad (one per dancer) rumbles on every beat, with a stronger rumble on the downbeat. Deaf dancers follow the car visually and feel the meter through the pad. Romanian dances use asymmetric meters (*geampara* 7/8 = 2+2+3), and vibrotactile cueing of 7/8 is a nice research hook.
- **Wheelchair hora (C14, C15).** The car leads a wheelchair user or a seated older adult through a scaled-down hora on the floor. The user mirrors it with a wheelchair or hand gestures. Admittance control is too complex for the Uno in 25 h. Use a simpler "lead and pause" mode: the car waits when the camera loses the person.
- Romanian 7/8 / *aksak* meters are rare in vibrotactile work. **No source checked** whether tactile perception of aksak meters has been studied. This could be framed as an open question for the jury.

### Gaps
- No study found on robot dance partners for wheelchair users, or on folk dance specifically with robots for deaf or blind people.
- DanceVibe's exact year and venue were not confirmed beyond the Springer chapter link (EAI series, ~2018).

---

## 4. Reminiscence therapy with robots for elderly / dementia (traditional songs / objects); social robots in Romanian elder care

### Takeaway
Robot-mediated reminiscence and music for people with dementia is at the **feasibility stage**: small samples (5-12), consistent positive engagement such as singing along and laughter, and no large RCTs. Reminiscence therapy itself has evidence for mood and communication. In Romania, UPB's AI-MAS group (ROBIN, ActivRobo, AMIRO) works with Pepper on assisted living, but **no Romanian reminiscence-with-heritage robot study was found**.

### Cited Findings
- **C16. Pepper robot-mediated reminiscence (IEEE, 2023).** Tested with 12 participants, 7 of them living with dementia. The robot showed memory triggers on its tablet and held a relatable conversation. *Evidence:* overall positive experience, and participants laughed and sang along. — [IEEE 10136814](https://ieeexplore.ieee.org/document/10136814)
- **C17. "Music robot" for people with dementia (TU Delft, 2018).** Pepper played favourite music to 7 people with dementia. It often got strong positive responses, but participants expected it to understand every word, which it could not. — [TU Delft repository](https://repository.tudelft.nl/record/uuid:e558c8cc-baa3-4881-a992-f714055a4dee); [related](https://repository.tudelft.nl/record/uuid:60649023-1c39-4067-9640-4e69df23be17)
- **Eva robot, music plus conversation (2018 workshop):** 5 people with dementia over 2 months. Preliminary results suggest the participants adopted it. — [arXiv 1812.07613](https://arxiv.org/pdf/1812.07613)
- A robot supporting group exercise, reminiscence and music bingo at a day centre over 3 weeks was judged useful, especially for leading the steps of a group activity. — [TU Delft PDF](https://pure.tudelft.nl/ws/portalfiles/portal/233925205/3678957.3688616.pdf)
- A cognitive exercise study with a social robot for people with Alzheimer's and related dementias (2024) states that reminiscence therapy can improve mood and communication. — [PubMed 38495392](https://pubmed.ncbi.nlm.nih.gov/38495392/); [PMC10939081](https://pmc.ncbi.nlm.nih.gov/articles/PMC10939081)
- **MARIO (EU, 3 countries):** a companion robot for people with dementia gave a point of interest and more social and cognitive engagement. Some carers worried that robots could replace staff. — [PMC7699754](https://pmc.ncbi.nlm.nih.gov/articles/PMC7699754)
- A scoping review says studies of social robots for older adults are still of low quality because of methodological limitations. — [PMC9379790](https://pmc.ncbi.nlm.nih.gov/articles/PMC9379790)
- **C18. Romania: UPB AI-MAS group.** ROBIN (project 72PCCDI, coordinated by University Politehnica of Bucharest) includes ROBIN-Dialog (Romanian natural language understanding and generation for assistive robots) and ROBIN-Social. ActivRobo uses Pepper to monitor daily activities and detect dangerous situations such as falls of the elderly. The AMIRO framework was deployed and evaluated on Pepper (Sensors, 2020). — [ROBIN report 2021 (RO)](https://aimas.cs.pub.ro/robin/wp-content/uploads/2021/07/ROBIN_Raport_Etapa_IV_2021.pdf); [ActivRobo](https://aimas.cs.pub.ro/activrobo/en/); [AIMAS assistive robotics slides](https://aimas.cs.pub.ro/wp-content/uploads/2018/10/Assistive-Robotics-Robots-in-AAL-Environments-AIMAS.pdf); [AMIRO / Sensors 2020 PDF](https://rcastoragev2.blob.core.windows.net/e51df1f73760e2a141eacfaee15377a8/PMC7766942.pdf)

### Inferences (car adaptations)
- **"Ladă de zestre" (dowry chest) reminiscence car (C16, C17).** The car drives between real objects on a care-home table: a *ie*, a wooden spoon, a photo of a village fair, a *fluier* (shepherd's flute). Camera plus a laptop object classifier (or ArUco tags, more robust in 25 h) recognises each object. The laptop plays a matching song (*doină*, *colind*, *bocet*) and asks one reminiscence prompt in Romanian, or in Hungarian or Ukrainian for minority residents. A carer drives with the PS2 pad, which keeps the human in control and answers MARIO's "replacement" concern.
- **Low-expectation design:** C17 found that people with dementia expected full speech understanding. The car is visibly a "toy cart", which lowers that expectation. Use button-based prompts rather than open dialogue.
- **Jury angle:** a link to UPB ROBIN-Dialog (Romanian speech for assistive robots) gives credibility as a Romanian-language pipeline.

### Gaps
- No Romanian-language or Romanian-heritage reminiscence robot study found. Pepper's role inside ROBIN itself (as opposed to ActivRobo) is unconfirmed.
- No robot reminiscence RCT was found. The evidence is feasibility and qualitative.

---

## 5. Robots for autistic children: structured / predictable play, folk games, music

### Takeaway
NAO-based **dance games** (Dance Freeze, Dance-with-me) show more attention and engagement with the robot for autistic children, in very small samples (3-5 autistic children). **No folk-dance or folk-game robot study for autism was found.** Structured, repetitive folk dances (hora steps, children's singing games) are a natural fit for robot-led predictable play.

### Cited Findings
- **C19. Dance Freeze with NAO (Barnes et al., 2020/2021).** 12 typically developing children and 3 autistic children played Dance Freeze with NAO or with a human. *Evidence:* autistic children showed more attention and engagement when dancing with the robot. Upbeat music produced more movement than calm music. The sample is very small. — [PMC7985886](https://pmc.ncbi.nlm.nih.gov/articles/PMC7985886); [VTechWorks](https://vtechworks.lib.vt.edu/items/95b51466-f0bf-499d-8ba8-16a39018efd3)
- **C20. "Dance with me" / "Touch me" NAO games for turn-taking (Applied Sciences, Aug 2022).** Compared 5 autistic and 5 typically developing preschoolers. Autistic children showed lower levels of turn-taking, so the game was useful as a diagnostic or observation tool. — [DOAJ](https://doaj.org/article/644609f27e4542e7a82161c470363f53)
- A review of NAO in autism treatment covers joint attention, motor skills and imitation of robot dance steps for physical activity. — [UC Davis Aggie Transcript](https://aggietranscript.ucdavis.edu/articles/review-nao-robot-treatments-children-autism-spectrum-disorder); [PMC9532014](https://pmc.ncbi.nlm.nih.gov/articles/PMC9532014)

### Inferences (car adaptations)
- **"Hora Freeze" (C19).** The car dances a fixed, predictable hora pattern while a folk tune plays, then freezes when the music stops. The child's PS2 pad rumbles "go" and goes still on "freeze", so the cue is tactile as well as audio and suits children who are sensitive to sound. The child takes a turn by driving the car with the pad (turn-taking as in C20). The camera counts the child's movement for a simple engagement metric.
- **Predictability as a feature:** encoders make the car's motion exactly repeatable. Show a visual schedule (picture cards on the laptop) of the steps before each dance.
- **Romanian children's singing games** such as "Podul de piatră" (the stone bridge game, similar to London Bridge) can be turned into a car game: two servo "arms" form the bridge and come down when the song ends.

### Gaps
- No study found that uses folk or traditional games or dances with robots for autistic children. All evidence has n ≤ 5 autistic participants.

---

## 6. Sign language and robots / AI applied to heritage

### Takeaway
AI sign-language **recognition and avatars** are already deployed in museums (SignGuide at the Archaeological Museum of Thessaloniki; ARCHES and SiMAX avatars in Austrian and UK museums). **Robot signing** has been tested on Pepper for Italian Sign Language (ICSR 2025), with limited intelligibility. Nothing found for Romanian Sign Language (LSR) in heritage.

### Cited Findings
- **C21. SignGuide (FORTH / Thessaloniki).** A mobile museum guide for Deaf and hard-of-hearing visitors at the Archaeological Museum of Thessaloniki. Visitors sign a question (recorded on the phone), a deep-learning model matches it to known questions, and the answer comes back as a pre-recorded sign video or from a signing avatar. — [ERCIM News 141](https://ercim-news.ercim.eu/en141/special/towards-more-inclusive-museums-using-ai-guidance-in-sign-language); [FORTH project](https://www.ics.forth.gr/cvrl/project/15221?lang=en)
- **C22. ARCHES (Horizon 2020, grant 693229, about 2016-2019; V&A lead museum, 5 partner museums, 200 disabled participants).** Outputs: 2.5D tactile reliefs semi-automatically generated from 2D artworks and milled (a relief printer was also patented), a signing avatar by Sign Time (English, Spanish, Austrian-German sign), multimedia guides, apps and games. It was a finalist for the Horizon Impact Award 2020. — [CORDIS article](https://cordis.europa.eu/article/id/413505); [CORDIS reporting](https://cordis.europa.eu/project/id/693229/reporting); [V&A blog](https://www.vam.ac.uk/blog/projects/accessible-resources-for-cultural-heritage-ecosystems); [EC news](https://commission.europa.eu/news-and-media/news/reas-arches-project-short-listed-horizon-impact-award-2020-09-18_en). The sources disagree on the end date, which is uncertain (around Sept 2019).
- **SiMAX (EU):** a signing avatar with a hybrid workflow in which human translators correct machine suggestions, cheaper than filming interpreters. One stated target is museum tour guides. — [CORDIS](https://cordis.europa.eu/article/id/421525-animated-figure-translates-digital-content-into-sign-language?format=pdf)
- **C23. Pepper robot producing Italian Sign Language (ICSR 2025).** The authors conclude that future work needs multimodal support (a screen or an expressive avatar) and participatory design with Deaf users. This implies a robot's arms alone are limited for signing. — [arXiv 2509.09889](https://arxiv.org/abs/2509.09889v1)
- **University of York "virtual signer" (2018):** an avatar that translates text into several national sign languages, intended for touch screens at transport hubs and tourist sites. — [York news](https://www.york.ac.uk/news-and-events/news/2018/research/avatar-signer-deaf/)

### Inferences (car adaptations)
- Robot **signing** with servo arms is not realistic in 25 h, and C23 shows even Pepper struggles. Use **AI sign recognition** instead (C21 pattern). A Deaf visitor signs a few LSR signs (for example "biserică" = church, "ie", "dans" = dance, "unde?" = where?) to the car's camera. The laptop runs MediaPipe Hands plus a small classifier. The car then drives to the matching exhibit and shows a captioned or LSR video on the laptop screen. The PS2 rumble replaces audio attention cues ("I'm here").
- A tiny LSR vocabulary of about 10 heritage signs is a credible 25-h scope and, as far as the search found, a novel dataset.

### Gaps
- No Romanian Sign Language (LSR) heritage or museum AI project found. No LSR recognition dataset was verified.
- No outcome evaluation with visitors was found for SignGuide.

---

## 7. Minority language preservation with AI (Romanian dialects, Hutsul, Lipovan Russian, Romani) and robot approaches

### Takeaway
**Hutsul has fresh AI resources (2025-2026):** the first ASR corpus (VarDial 2026), an expanded 60.63 h corpus (UNLP 2026), and an LLM translator ("Vuyko Mistral") with a 7,320-pair lexicon. Romanian regional dialects have the RoDia speech dataset (2023). **No AI speech resources were found for Romani or Lipovan Russian, and no robot-based minority-language preservation project was found.** Hutsuls live in northern Romania (Maramureș / Suceava), which is directly relevant to a USV jury.

### Cited Findings
- **C24. ASR resources for the Hutsul dialect of Ukrainian (Kyslyi, Orlovskyi, Khomenko, Onyshchenko, Guzii; VarDial 2026).** The first dedicated Hutsul ASR corpus, built mainly from a native speaker reading the novel "Dido Yvanchyk". Scripts, alignment tools and training recipes are public. — [ACL Anthology 2026.vardial-1.15](https://aclanthology.org/2026.vardial-1.15/)
- **Expanded Hutsul corpus (UNLP 2026):** 40 sources, 60.63 h of audio (broadcast, field recordings, student reading, YouTube podcasts). — [ACL Anthology 2026.unlp-1.16](https://aclanthology.org/2026.unlp-1.16.pdf)
- **Vuyko Mistral (2025):** adapts LLMs for translation between Hutsul and standard Ukrainian, with a 7,320-pair Hutsul–Ukrainian lexicon. — [arXiv 2506.07617](https://arxiv.org/pdf/2506.07617)
- **C25. RoDia (2023):** a Romanian dialect identification dataset with speech from 5 regions of Romania, 2 h manually annotated. — [arXiv 2309.03378](https://arxiv.org/html/2309.03378v3)
- Hutsul dialect background. — [Wikipedia](https://en.wikipedia.org/wiki/Hutsul_dialect)

### Inferences (car adaptations)
- **"Village storyteller car" (oral tradition).** The car drives to labelled spots on a map of Bukovina / Maramureș (a Hutsul village, a Lipovan village in the Danube Delta, a Hungarian village in Harghita). At each stop it plays an oral-history snippet in the local variety, and the laptop shows a standard-Romanian transcript and translation. For Hutsul, Whisper fine-tuned with the public VarDial 2026 recipes is possible in principle. In 25 h, use pre-transcribed clips and present the pipeline as future work.
- **Dialect quiz with RoDia:** the user speaks a word, the laptop guesses the region (Moldova, Banat, ...), and the car drives to that region on a floor map. This makes dialect diversity tangible for children.
- Lipovan Russian and Romani are the honest gap and a call to action: "no ASR corpus exists, so this car is a collection device". The car can record elders' speech at each stop, with consent.

### Gaps
- No AI corpus found for Romani or Lipovan Russian (one search). No robot-based minority-language project found.
- Hungarian-in-Romania (Csángó) AI resources were not searched.

---

## 8. Romanian research groups (USV MintViz / Prof. Radu-Daniel Vatavu, UPB, UTCN) on accessible interaction or heritage; remaining groups (motor disabilities, dyslexia)

### Takeaway
Vatavu's MintViz Lab (USV Suceava, MANSiD centre) has run a decade of accessibility projects: **visual impairment and gesture input (2015-17), motor impairment and touch gestures (2017-18), low-vision augmentation with wearables (Senses++, 2018-20), motor impairment with smartwatches, glasses and rings (WearSkill, 2020-22), ability-based design (Sensorimotor Realities, 2021-23), and generative AI for users with disabilities (A(I)BILITIES, 2025-26).** Ideas that use **gesture input from users with motor or visual impairments, ring or wearable input, ability-based adaptation, and AI** will resonate with him. UPB AI-MAS (ROBIN, ActivRobo) covers Romanian-language assistive robots. Nothing found on UTCN heritage accessibility.

### Cited Findings
- **MintViz research themes:** AI and information visualisation for HCI and Ambient Intelligence; machine learning in HCI; touch, free-hand and whole-body gesture; mobiles and wearables; UX for smart environments; ambient media. — [MintViz home](https://mintviz.usv.ro/)
- **MintViz accessibility projects** (from the research page): **A(I)BILITIES** 2025-2026, generative AI for interactive technology adapted to users with disabilities (ability-based design); **Sensorimotor Realities** 2021-2023, physical-digital reality for sensorimotor abilities; **WearSkill** 2020-2022, effects of motor impairment on gesture input with smartwatches, glasses and rings; **Senses++** 2018-2020, vision augmentation with smart wearables for low vision; **MotorSkill** 2017-2018, motor impairment and touch gestures; **GI-VisImp** 2015-2017, visual impairment and gesture input. Other projects: Multimodal Haptic with Touch Device (2020-24), SuperXR (2025-27), RadarSense, PSY-KINESICS (whole-body gesture). — [MintViz research](https://mintviz.usv.ro/research.php); [GIVISIMP](https://mintviz.usv.ro/projects/GIVISIMP/index.php)
- **Key papers:** CHI 2017 (Vatavu), improving gesture recognition accuracy on touchscreens for users with low vision. IEEE Pervasive Computing 2018 (Vatavu, Gheran, Schipor), the impact of low vision on touch gestures. RoCHI 2018 (Gheran, Vatavu), smart rings and finger-augmentation devices as assistive devices. CHI 2022 (Vatavu, Ungurean), gesture input with upper-body wearables, including rings, for users with upper-body motor impairments. **CHI 2026** (Vatavu, Ungurean), eliciting accessible interactions from users with motor impairments through *imagined* input devices. UIST 2021 demo, **GestuRING** (579 gesture-to-function mappings for smart rings, used to improve a ring app for users with motor impairments). **W4A 2025, Gesture-A11Y**, a database of 22,854 gesture records from users with visual and/or motor impairments. — [CHI 2022 PDF](https://mintviz.usv.ro/publications/2022.CHI.pdf); [CHI 2026 PDF](https://mintviz.usv.ro/publications/2026.CHI.1.pdf); [UIST 2021 PDF](https://mintviz.usv.ro/publications/2021.UIST.2.pdf); [W4A 2025 PDF](https://mintviz.usv.ro/publications/2025.W4A.1.pdf); [W4A 2025 #2](https://mintviz.usv.ro/publications/2025.W4A.2.pdf); [RoCHI 2018](https://mintviz.usv.ro/publications/RoCHI2018_1.pdf); [IJHCI 2017](https://mintviz.usv.ro/publications/ijhci2017(2).pdf); [UCLouvain repository copy](https://research.dial.uclouvain.be/bitstreams/504d7ed5-b304-470f-bc5f-d448219870b7/download)
- **UPB AI-MAS:** ROBIN (72PCCDI), ActivRobo (Pepper, fall detection for elderly), AMIRO framework on Pepper. — see C18 links above, e.g. [ActivRobo](https://aimas.cs.pub.ro/activrobo/en/)
- **C26. Motor disabilities, telepresence for heritage: Virgil robot, Racconigi Castle, Italy (Germak et al., 2015).** A telepresence robot driven by museum guides lets visitors explore parts of a heritage site they cannot physically reach. — [Politecnico di Torino IRIS](https://iris.polito.it/retrieve/handle/11583/2627314/118279); [CORE](https://core.ac.uk/works/70464019)

### Inferences (jury resonance and car adaptations)
- **Ability-based input mapping (WearSkill, GestuRING, CHI 2026 imagined devices).** Let the car be driven by **whatever input the user can perform**: the PS2 pad for typical users, large free-hand gestures seen by the camera (MediaPipe) for users with limited grip, or a single switch or head movement. The laptop maps the input to car motion and adapts thresholds to the user's range of motion, which is ability-based design. Cite Gesture-A11Y (W4A 2025) and the CHI 2022 wearables study in the pitch. A phone-as-"ring" (IMU on a finger strap) can nod to GestuRING.
- **Telepresence for motor-impaired visitors (C26).** The car with its camera explores a scale model or a real room, such as a narrow wooden church or a cellar of a Saxon fortified church, that wheelchair users cannot enter. The user drives it from the laptop or with gestures, which links to Vatavu's motor-impairment work.
- **Low vision (Senses++).** The laptop shows a high-contrast, magnified camera view of the motif under the car, with colours remapped for low vision. This builds on the sonification idea in section 2.
- **Shortlist of novel combinations for the pitch:** (a) folk-motif kinesthetic tracer plus sonification plus rumble (blind / low vision); (b) hora car with 7/8 vibrotactile beat (deaf, elderly, wheelchair); (c) dowry-chest reminiscence car (dementia); (d) gesture-driven ability-based telepresence into inaccessible heritage (motor impairments, the Vatavu fit); (e) LSR sign-to-exhibit (Deaf). (a) + (d) together give the strongest jury alignment.
- **Dyslexia:** no robot-heritage dyslexia study was found. A plausible car idea is a car that "reads aloud" Romanian folk-tale text cards as it drives over them, with syllables highlighted on the laptop, but this has no evidence base from this search.

### Gaps
- No UTCN (Cluj) heritage-accessibility or robotics-accessibility work was identified in this search.
- No MintViz paper on cultural heritage or museums was found. The heritage link is our bridge, not the lab's prior work.
- No study found on robots or AI for dyslexic learners in a heritage context. Ethnic-minority heritage (Roma, Lipovan) robot projects were not found either.
- The MintViz publications page URL (publications.php) returned 404, so the full 2023-2026 publication list was not verified. Paper titles above come from search snippets of the lab's own PDFs.
