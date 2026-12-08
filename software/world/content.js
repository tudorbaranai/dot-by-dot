// Ia Digitală — „Satul descoperit”: conținutul satului bucovinean (texte în limba română).
// Toate textele de narațiune sunt scrise pentru vocea sintetică: fără abrevieri, fără paranteze.

export const WORLD = {
  title: 'Ia Digitală',
  subtitle: 'Satul descoperit — o călătorie prin Bucovina',
  intro:
    'Bine ai venit în satul bucovinean! Conduci mașinuța cu manetele de pe controler. ' +
    'Ascultă cu atenție: fiecare loc din sat are sunetul lui, clopote, apă, moară sau joc. ' +
    'Mergi spre sunete, descoperă poveștile și adună motivele cusute pentru ia ta.',
  outro:
    'Felicitări! Ai adunat toate motivele, iar ia ta digitală este gata. ' +
    'Fiecare semn cusut poartă o poveste: credință, casă, apă, pâine și drum. ' +
    'Așa și-au cusut bunicile dorurile pe pânză. Mulțumim că ai călătorit cu noi prin Bucovina!',
};

export const POIS = [
  {
    id: 'voronet',
    kind: 'monastery',
    name: 'Mănăstirea Voroneț',
    short: 'Ctitoria lui Ștefan cel Mare, faimoasă pentru albastrul de Voroneț.',
    narration:
      'Ai ajuns la Mănăstirea Voroneț, ridicată în anul 1488 de domnitorul Ștefan cel Mare. ' +
      'Se spune că biserica a fost construită în doar trei luni și trei săptămâni. ' +
      'Pereții ei exteriori sunt acoperiți cu fresce, iar culoarea lor albastră este cunoscută în toată lumea drept albastrul de Voroneț. ' +
      'Pe peretele de apus este pictată marea scenă a Judecății de Apoi. ' +
      'Bisericile pictate ale Bucovinei fac parte din patrimoniul mondial UNESCO. ' +
      'Ascultă clopotele și primește primul motiv: pomul vieții.',
    pos: [0, -38],
    radius: 8,
    sound: 'bells',
    color: '#1f5fa8',
    motif: {
      id: 'pomul-vietii',
      name: 'Pomul vieții',
      meaning:
        'Simbolizează legătura dintre pământ și cer și continuitatea neamului, de la strămoși la urmași. Se spune că aduce viață lungă și belșug.',
      grid: [
        '......X......',
        '.....XXX.....',
        '..X...X...X..',
        '.XXX..X..XXX.',
        '..X.X.X.X.X..',
        '.....XXX.....',
        '.X....X....X.',
        'XXX...X...XXX',
        '.X.X..X..X.X.',
        '....X.X.X....',
        '.....XXX.....',
        '......X......',
        '....XXXXX....',
      ],
      color: '#b3001b',
    },
  },
  {
    id: 'biserica-lemn',
    kind: 'wooden_church',
    name: 'Biserica de lemn',
    short: 'Biserică veche din bârne, cu acoperiș înalt de șindrilă.',
    narration:
      'Aceasta este biserica de lemn a satului. ' +
      'În Bucovina, pe lângă mănăstirile de piatră, s-au păstrat multe biserici construite din bârne groase de brad și de stejar. ' +
      'Acoperișul lor înalt, făcut din șindrilă, lasă zăpada să alunece ușor în iernile lungi. ' +
      'Meșterii îmbinau lemnul cu multă pricepere, iar înăuntru lumina vine doar prin ferestre mici. ' +
      'Duminica, aici se aude cântarea de la strană. ' +
      'Primești motivul stelei, care strălucește pe multe ii bucovinene.',
    pos: [-28, -26],
    radius: 7,
    sound: 'chant',
    color: '#6b4226',
    motif: {
      id: 'steaua',
      name: 'Steaua cu opt colțuri',
      meaning:
        'Simbolizează lumina, călăuzirea și ocrotirea. Se spune că steaua cusută pe ie veghează asupra celui care o poartă.',
      grid: [
        'X....X....X',
        '.X..XXX..X.',
        '..X.XXX.X..',
        '...X.X.X...',
        '.XX.X.X.XX.',
        'XXXX.X.XXXX',
        '.XX.X.X.XX.',
        '...X.X.X...',
        '..X.XXX.X..',
        '.X..XXX..X.',
        'X....X....X',
      ],
      color: '#1a1a1a',
    },
  },
  {
    id: 'casa',
    kind: 'house',
    name: 'Casa bucovineană',
    short: 'Casă tradițională din lemn, cu prispă și camera bună.',
    narration:
      'Ai intrat în curtea unei case bucovinene. ' +
      'Casa este din lemn, cu pereții văruiți și o prispă largă, unde familia stă la sfat în serile de vară. ' +
      'În camera bună, gazdele păstrează cele mai frumoase lucruri: ștergare, lăicere țesute în casă și hainele de sărbătoare. ' +
      'Iarna, focul din sobă adună toată familia în jurul lui. ' +
      'Bucovina este cunoscută și pentru ouăle încondeiate de Paște, decorate cu ceară și culori. ' +
      'Primești motivul rombului, numit și ochiul.',
    pos: [22, -20],
    radius: 7,
    sound: 'fire',
    color: '#3f6fa8',
    motif: {
      id: 'rombul',
      name: 'Rombul sau ochiul',
      meaning:
        'Simbolizează ogorul semănat, rodnicia și ochiul care veghează. Se spune că apără casa și familia de rele.',
      grid: [
        '.....X.....',
        '....X.X....',
        '...X...X...',
        '..X..X..X..',
        '.X..X.X..X.',
        'X..X.X.X..X',
        '.X..X.X..X.',
        '..X..X..X..',
        '...X...X...',
        '....X.X....',
        '.....X.....',
      ],
      color: '#b3001b',
    },
  },
  {
    id: 'fantana',
    kind: 'well',
    name: 'Fântâna cu cumpănă',
    short: 'Fântână de lemn cu cumpănă, locul unde se adună satul.',
    narration:
      'Aici este fântâna cu cumpănă. ' +
      'Cumpăna este o prăjină lungă, sprijinită pe un stâlp, care ajută la ridicarea găleții cu apă rece din adânc. ' +
      'În satele de demult, fântâna era un loc de întâlnire: oamenii se opreau aici să bea apă, să vorbească și să se odihnească. ' +
      'Era o faptă bună să sapi o fântână pentru drumeți. ' +
      'Ascultă clipocitul apei și primește motivul valului.',
    pos: [-18, -6],
    radius: 7,
    sound: 'water',
    color: '#7a5a3a',
    motif: {
      id: 'valul',
      name: 'Valul apei',
      meaning:
        'Simbolizează apa, curgerea vieții și curățenia. Se spune că aduce prospețime și viață lungă.',
      grid: [
        'X.....X.....X',
        '.X...X.X...X.',
        '..X.X...X.X..',
        '...X.....X...',
        '.............',
        'X.....X.....X',
        '.X...X.X...X.',
        '..X.X...X.X..',
        '...X.....X...',
      ],
      color: '#1f4e9c',
    },
  },
  {
    id: 'casa-tesatoarei',
    kind: 'loom_house',
    name: 'Casa țesătoarei',
    short: 'Războiul de țesut și acul cu care se coase ia.',
    narration:
      'Ai ajuns la casa țesătoarei. ' +
      'În lungile seri de iarnă, femeile torceau lâna, țeseau la războiul de țesut și coseau ii. ' +
      'Ia are părți cu nume frumoase: altița, banda cusută pe umăr, încrețul de sub ea și râurile care coboară pe mânecă. ' +
      'În anul 2022, arta cămășii cu altiță a fost înscrisă de UNESCO în patrimoniul cultural imaterial al umanității. ' +
      'Ascultă bătaia războiului de țesut și primește motivul căii rătăcite.',
    pos: [36, 0],
    radius: 7,
    sound: 'loom',
    color: '#8c2f39',
    motif: {
      id: 'calea-ratacita',
      name: 'Calea rătăcită',
      meaning:
        'Simbolizează drumul încâlcit al vieții. Se spune că acest model încurcă duhurile rele, ca să nu-l mai găsească pe cel care poartă ia.',
      grid: [
        'XXXXXX.XXXXXX',
        'X...........X',
        'X.XXXXXXXXX.X',
        'X.X.......X.X',
        'X.X.XX.XX.X.X',
        'X.X.X...X.X.X',
        'X.X.X.X.X.X.X',
        'X.X.X...X.X.X',
        'X.X.XXXXX.X.X',
        'X.X.......X.X',
        'X.XXXX.XXXX.X',
        'X...........X',
        'XXXXXXXXXXXXX',
      ],
      color: '#1a1a1a',
    },
  },
  {
    id: 'hora',
    kind: 'hora_square',
    name: 'Poiana horei',
    short: 'Locul unde satul se prinde în horă la sărbători.',
    narration:
      'Ai ajuns în poiana horei. ' +
      'Hora este un dans în cerc: oamenii se țin de mână și pășesc împreună, în ritmul viorii și al țambalului. ' +
      'Oricine se poate prinde în horă, tineri și bătrâni deopotrivă. ' +
      'La sărbători, fetele și femeile poartă cele mai frumoase ii. ' +
      'Pe douăzeci și patru iunie, de Sânziene, se sărbătorește Ziua Universală a Iei. ' +
      'Ascultă muzica și primește motivul soarelui, rotund ca hora.',
    pos: [0, 22],
    radius: 8,
    sound: 'hora',
    color: '#c8102e',
    motif: {
      id: 'soarele',
      name: 'Soarele',
      meaning:
        'Simbolizează lumina, căldura și viața. Se spune că soarele cusut aduce bucurie și putere celui care poartă ia.',
      grid: [
        '......X......',
        '.X....X....X.',
        '..X...X...X..',
        '...X..X..X...',
        '....XXXXX....',
        '....X...X....',
        'XXXXX.X.XXXXX',
        '....X...X....',
        '....XXXXX....',
        '...X..X..X...',
        '..X...X...X..',
        '.X....X....X.',
        '......X......',
      ],
      color: '#b3001b',
    },
  },
  {
    id: 'troita',
    kind: 'troita',
    name: 'Troița de la răscruce',
    short: 'Cruce de lemn sculptată, care veghează drumurile satului.',
    narration:
      'La această răscruce de drumuri stă o troiță. ' +
      'Troița este o cruce mare de lemn, adesea sculptată și acoperită cu o mică streașină. ' +
      'Oamenii o ridicau la intrarea în sat, lângă fântâni sau la răscruci, ca semn de credință și pentru ocrotirea celor care pleacă la drum. ' +
      'Trecătorii se opresc o clipă, își fac cruce și merg mai departe. ' +
      'Ascultă vântul care trece peste câmp și primește motivul crucii.',
    pos: [18, 12],
    radius: 7,
    sound: 'wind',
    color: '#5a3e2b',
    motif: {
      id: 'crucea',
      name: 'Crucea',
      meaning:
        'Simbolizează credința și ocrotirea. Se spune că semnul crucii cusut pe ie apără de rău.',
      grid: [
        '....XXX....',
        '.....X.....',
        '.....X.....',
        'X...XXX...X',
        'X..X.X.X..X',
        'XXXXXXXXXXX',
        'X..X.X.X..X',
        'X...XXX...X',
        '.....X.....',
        '.....X.....',
        '....XXX....',
      ],
      color: '#1a1a1a',
    },
  },
  {
    id: 'moara',
    kind: 'watermill',
    name: 'Moara de apă',
    short: 'Moară pe pârâu, unde grâul și porumbul devin făină.',
    narration:
      'Ai ajuns la moara de apă. ' +
      'Apa pârâului învârte roata mare, iar roata pune în mișcare pietrele care macină grâul și porumbul. ' +
      'Din făina de porumb se face mămăliga, iar din cea de grâu se coace pâinea. ' +
      'Pe lângă mori, în unele sate funcționau și pive, unde apa bătea țesăturile de lână ca să devină groase și calde. ' +
      'Ascultă moara și primește motivul spicului de grâu.',
    pos: [-36, 16],
    radius: 7,
    sound: 'mill',
    color: '#7d6a4f',
    motif: {
      id: 'spicul',
      name: 'Spicul de grâu',
      meaning:
        'Simbolizează rodul pământului, belșugul și pâinea de fiecare zi. Se spune că aduce casei îndestulare.',
      grid: [
        '....X....',
        '...XXX...',
        '.X..X..X.',
        '..X.X.X..',
        '...XXX...',
        '.X..X..X.',
        '..X.X.X..',
        '...XXX...',
        '.X..X..X.',
        '..X.X.X..',
        '...XXX...',
        '....X....',
        '....X....',
      ],
      color: '#c08a1e',
    },
  },
  {
    id: 'poarta',
    kind: 'gate',
    name: 'Poarta de lemn',
    short: 'Poartă sculptată, cu streașină, la intrarea în gospodărie.',
    narration:
      'În fața ta este o poartă mare de lemn, cu o streașină deasupra. ' +
      'Poarta desparte curtea casei de drum și îi întâmpină pe oaspeți. ' +
      'Meșterii o împodobeau cu sculpturi: soare, funie răsucită sau pomul vieții, semne care se credea că apără gospodăria. ' +
      'O poartă frumoasă arăta că în casă locuiesc oameni harnici și primitori. ' +
      'Ascultă păsările din livadă și primește motivul coarnelor berbecului.',
    pos: [-20, 34],
    radius: 7,
    sound: 'birds',
    color: '#8a5a2b',
    motif: {
      id: 'coarnele-berbecului',
      name: 'Coarnele berbecului',
      meaning:
        'Simbolizează puterea, hărnicia și rodnicia turmei. Se spune că apără casa și aduce spor.',
      grid: [
        '.XXXX...XXXX.',
        'X....X.X....X',
        'X.XX..X..XX.X',
        'X..X..X..X..X',
        '.XX...X...XX.',
        '......X......',
        '.....XXX.....',
        '....X.X.X....',
        '...X..X..X...',
      ],
      color: '#1a1a1a',
    },
  },
  {
    id: 'stana',
    kind: 'sheepfold',
    name: 'Stâna ciobanilor',
    short: 'Stâna de la marginea satului, cu oi, câini și caș proaspăt.',
    narration:
      'Ai ajuns la stână. ' +
      'Vara, ciobanii urcă turmele de oi pe pășunile de munte, iar toamna coboară cu ele spre sat. ' +
      'Această mutare a turmelor după anotimp se numește transhumanță și este o tradiție foarte veche. ' +
      'La stână se face caș, urdă și brânză, iar din lâna oilor se țes haine groase și calde. ' +
      'Despre viața ciobanilor vorbește și balada populară Miorița. ' +
      'Ascultă turma și primește ultimul motiv: cârligul ciobanului.',
    pos: [26, 34],
    radius: 8,
    sound: 'sheep',
    color: '#a88f6a',
    motif: {
      id: 'carligul-ciobanului',
      name: 'Cârligul ciobanului',
      meaning:
        'Simbolizează grija pentru turmă, statornicia și drumul păstoresc. Se spune că îl ocrotește pe cel care pleacă departe de casă.',
      grid: [
        '.XXX...XXX.',
        'X...X.X...X',
        'X...X.X...X',
        '....X.X....',
        '....X.X....',
        '....X.X....',
        '....X.X....',
        '....X.X....',
        '....X.X....',
        '...XX.XX...',
        '..XXX.XXX..',
      ],
      color: '#1f3a8a',
    },
  },
];

export const ACCESS = {
  help:
    'Pune căștile pe urechi. Fiecare loc din sat are sunetul lui. ' +
    'Cu cât sunetul este mai tare, cu atât ești mai aproape. ' +
    'Dacă îl auzi mai tare în urechea stângă, întoarce spre stânga. Dacă îl auzi în dreapta, întoarce spre dreapta. ' +
    'Când sunetul este la fel în ambele urechi, mergi drept înainte. ' +
    'Când ajungi, vei auzi povestea locului.',
  bunici:
    'Bună ziua și bine ați venit! Mergem încet, fără grabă, printr-un sat ca cel din copilăria dumneavoastră. ' +
    'Scrisul este mare, iar povestea fiecărui loc vă va fi citită cu glas tare.',
};
