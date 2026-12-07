/* LinguaMaster — all course content lives here. No server needed. */
window.LM_DATA = (function () {
  const LANGS = {
    de: { name: 'გერმანული', native: 'Deutsch', flag: 'img/flags/de.png', tts: 'de-DE', city: 'ბერლინი' },
    en: { name: 'ინგლისური', native: 'English', flag: 'img/flags/gb.png', tts: 'en-GB', city: 'ლონდონი' },
    fr: { name: 'ფრანგული', native: 'Français', flag: 'img/flags/fr.png', tts: 'fr-FR', city: 'პარიზი' },
    es: { name: 'ესპანური', native: 'Español', flag: 'img/flags/es.png', tts: 'es-ES', city: 'მადრიდი' },
    it: { name: 'იტალიური', native: 'Italiano', flag: 'img/flags/it.png', tts: 'it-IT', city: 'რომი' }
  };

  const LEVELS = [
    { id: 'A1', name: 'დამწყები' }, { id: 'A2', name: 'საბაზისო' },
    { id: 'B1', name: 'საშუალო' }, { id: 'B2', name: 'საშუალოზე მაღალი' },
    { id: 'C1', name: 'მაღალი' }, { id: 'C2', name: 'ექსპერტი' }
  ];

  // word: [georgian, de, en, fr, es, it, partOfSpeech]
  const W = (ka, de, en, fr, es, it, pos) => ({ ka, de, en, fr, es, it, pos });

  const LESSONS = [
    {
      id: 1, title: 'გაცნობა და მისალმება', img: 'img/dialogue_characters.png',
      words: [
        W('გამარჯობა', 'Hallo', 'Hello', 'Bonjour', 'Hola', 'Ciao', 'შორისდებული'),
        W('ნახვამდის', 'Tschüss', 'Goodbye', 'Au revoir', 'Adiós', 'Arrivederci', 'შორისდებული'),
        W('გმადლობ', 'Danke', 'Thank you', 'Merci', 'Gracias', 'Grazie', 'შორისდებული'),
        W('გთხოვ', 'Bitte', 'Please', "S'il vous plaît", 'Por favor', 'Per favore', 'ზმნიზედა'),
        W('დიახ', 'Ja', 'Yes', 'Oui', 'Sí', 'Sì', 'ნაწილაკი'),
        W('არა', 'Nein', 'No', 'Non', 'No', 'No', 'ნაწილაკი'),
        W('სახელი', 'der Name', 'name', 'le nom', 'el nombre', 'il nome', 'არსებითი'),
        W('მეგობარი', 'der Freund', 'friend', "l'ami", 'el amigo', "l'amico", 'არსებითი'),
        W('სტუდენტი', 'der Student', 'student', "l'étudiant", 'el estudiante', 'lo studente', 'არსებითი'),
        W('მასწავლებელი', 'der Lehrer', 'teacher', 'le professeur', 'el profesor', "l'insegnante", 'არსებითი'),
        W('დილა მშვიდობისა', 'Guten Morgen', 'Good morning', 'Bonjour', 'Buenos días', 'Buongiorno', 'ფრაზა'),
        W('როგორ ხარ?', 'Wie geht es dir?', 'How are you?', 'Comment ça va ?', '¿Cómo estás?', 'Come stai?', 'ფრაზა')
      ]
    },
    {
      id: 2, title: 'ვინ ხარ?', img: 'img/student_hero.png',
      words: [
        W('მე', 'ich', 'I', 'je', 'yo', 'io', 'ნაცვალსახელი'),
        W('შენ', 'du', 'you', 'tu', 'tú', 'tu', 'ნაცვალსახელი'),
        W('ის', 'er / sie', 'he / she', 'il / elle', 'él / ella', 'lui / lei', 'ნაცვალსახელი'),
        W('ჩვენ', 'wir', 'we', 'nous', 'nosotros', 'noi', 'ნაცვალსახელი'),
        W('ქალაქი', 'die Stadt', 'city', 'la ville', 'la ciudad', 'la città', 'არსებითი'),
        W('ქვეყანა', 'das Land', 'country', 'le pays', 'el país', 'il paese', 'არსებითი'),
        W('ასაკი', 'das Alter', 'age', "l'âge", 'la edad', "l'età", 'არსებითი'),
        W('ცხოვრება', 'wohnen', 'to live', 'habiter', 'vivir', 'abitare', 'ზმნა'),
        W('ლაპარაკი', 'sprechen', 'to speak', 'parler', 'hablar', 'parlare', 'ზმნა'),
        W('სწავლა', 'lernen', 'to learn', 'apprendre', 'aprender', 'imparare', 'ზმნა')
      ]
    },
    {
      id: 3, title: 'ქვეყნები და ენები', img: 'img/target.png',
      words: [
        W('საქართველო', 'Georgien', 'Georgia', 'la Géorgie', 'Georgia', 'la Georgia', 'საკუთარი'),
        W('გერმანია', 'Deutschland', 'Germany', "l'Allemagne", 'Alemania', 'la Germania', 'საკუთარი'),
        W('საფრანგეთი', 'Frankreich', 'France', 'la France', 'Francia', 'la Francia', 'საკუთარი'),
        W('ესპანეთი', 'Spanien', 'Spain', "l'Espagne", 'España', 'la Spagna', 'საკუთარი'),
        W('იტალია', 'Italien', 'Italy', "l'Italie", 'Italia', "l'Italia", 'საკუთარი'),
        W('ენა', 'die Sprache', 'language', 'la langue', 'el idioma', 'la lingua', 'არსებითი'),
        W('ქართული', 'Georgisch', 'Georgian', 'le géorgien', 'el georgiano', 'il georgiano', 'არსებითი'),
        W('სადაური ხარ?', 'Woher kommst du?', 'Where are you from?', "D'où viens-tu ?", '¿De dónde eres?', 'Di dove sei?', 'ფრაზა')
      ]
    },
    {
      id: 4, title: 'ოჯახი', img: 'img/star_badge.png',
      words: [
        W('დედა', 'die Mutter', 'mother', 'la mère', 'la madre', 'la madre', 'არსებითი'),
        W('მამა', 'der Vater', 'father', 'le père', 'el padre', 'il padre', 'არსებითი'),
        W('ძმა', 'der Bruder', 'brother', 'le frère', 'el hermano', 'il fratello', 'არსებითი'),
        W('და', 'die Schwester', 'sister', 'la sœur', 'la hermana', 'la sorella', 'არსებითი'),
        W('შვილი', 'das Kind', 'child', "l'enfant", 'el niño', 'il bambino', 'არსებითი'),
        W('ოჯახი', 'die Familie', 'family', 'la famille', 'la familia', 'la famiglia', 'არსებითი'),
        W('სახლი', 'das Haus', 'house', 'la maison', 'la casa', 'la casa', 'არსებითი'),
        W('სიყვარული', 'lieben', 'to love', 'aimer', 'amar', 'amare', 'ზმნა')
      ]
    },
    {
      id: 5, title: 'პროფესიები', img: 'img/medal.png',
      words: [
        W('ექიმი', 'der Arzt', 'doctor', 'le médecin', 'el médico', 'il medico', 'არსებითი'),
        W('ინჟინერი', 'der Ingenieur', 'engineer', "l'ingénieur", 'el ingeniero', "l'ingegnere", 'არსებითი'),
        W('მზარეული', 'der Koch', 'cook', 'le cuisinier', 'el cocinero', 'il cuoco', 'არსებითი'),
        W('მძღოლი', 'der Fahrer', 'driver', 'le chauffeur', 'el conductor', "l'autista", 'არსებითი'),
        W('სამუშაო', 'die Arbeit', 'work', 'le travail', 'el trabajo', 'il lavoro', 'არსებითი'),
        W('ოფისი', 'das Büro', 'office', 'le bureau', 'la oficina', "l'ufficio", 'არსებითი'),
        W('მუშაობა', 'arbeiten', 'to work', 'travailler', 'trabajar', 'lavorare', 'ზმნა')
      ]
    },
    {
      id: 6, title: 'კაფეში', img: 'img/cafe.png',
      words: [
        W('ვაშლი', 'der Apfel', 'apple', 'la pomme', 'la manzana', 'la mela', 'არსებითი'),
        W('ყავა', 'der Kaffee', 'coffee', 'le café', 'el café', 'il caffè', 'არსებითი'),
        W('ჩაი', 'der Tee', 'tea', 'le thé', 'el té', 'il tè', 'არსებითი'),
        W('წყალი', 'das Wasser', 'water', "l'eau", 'el agua', "l'acqua", 'არსებითი'),
        W('პური', 'das Brot', 'bread', 'le pain', 'el pan', 'il pane', 'არსებითი'),
        W('კაფე', 'das Café', 'café', 'le café', 'la cafetería', 'il bar', 'არსებითი'),
        W('ჭამა', 'essen', 'to eat', 'manger', 'comer', 'mangiare', 'ზმნა'),
        W('სმა', 'trinken', 'to drink', 'boire', 'beber', 'bere', 'ზმნა'),
        W('ანგარიში, თუ შეიძლება', 'Die Rechnung, bitte', 'The bill, please', "L'addition, s'il vous plaît", 'La cuenta, por favor', 'Il conto, per favore', 'ფრაზა')
      ]
    }
  ];

  // grammar: "to be" in present tense, per language
  const GRAMMAR = {
    de: { title: 'ზმნა sein – „ყოფნა“', intro: 'sein ერთ-ერთი ყველაზე მნიშვნელოვანი ზმნაა გერმანულში. ის აღნიშნავს, ვინ ან რა არის ვინმე.',
      rows: [['ich', 'bin', 'მე ვარ'], ['du', 'bist', 'შენ ხარ'], ['er / sie / es', 'ist', 'ის არის'], ['wir', 'sind', 'ჩვენ ვართ'], ['ihr', 'seid', 'თქვენ ხართ'], ['sie / Sie', 'sind', 'ისინი არიან / თქვენ ბრძ.']],
      example: ['Ich bin Student.', 'მე ვარ სტუდენტი.'] },
    en: { title: 'ზმნა to be – „ყოფნა“', intro: 'to be ინგლისურის ძირითადი ზმნაა; აწმყოში სამი ფორმა აქვს: am, is, are.',
      rows: [['I', 'am', 'მე ვარ'], ['you', 'are', 'შენ ხარ'], ['he / she / it', 'is', 'ის არის'], ['we', 'are', 'ჩვენ ვართ'], ['you (pl.)', 'are', 'თქვენ ხართ'], ['they', 'are', 'ისინი არიან']],
      example: ['I am a student.', 'მე ვარ სტუდენტი.'] },
    fr: { title: 'ზმნა être – „ყოფნა“', intro: 'être ფრანგულის ერთ-ერთი არაწესიერი ზმნაა და ყველგან გხვდება.',
      rows: [['je', 'suis', 'მე ვარ'], ['tu', 'es', 'შენ ხარ'], ['il / elle', 'est', 'ის არის'], ['nous', 'sommes', 'ჩვენ ვართ'], ['vous', 'êtes', 'თქვენ ხართ'], ['ils / elles', 'sont', 'ისინი არიან']],
      example: ['Je suis étudiant.', 'მე ვარ სტუდენტი.'] },
    es: { title: 'ზმნა ser – „ყოფნა“', intro: 'ser გამოიყენება ვინაობის, წარმოშობისა და პროფესიის აღსაწერად.',
      rows: [['yo', 'soy', 'მე ვარ'], ['tú', 'eres', 'შენ ხარ'], ['él / ella', 'es', 'ის არის'], ['nosotros', 'somos', 'ჩვენ ვართ'], ['vosotros', 'sois', 'თქვენ ხართ'], ['ellos / ellas', 'son', 'ისინი არიან']],
      example: ['Yo soy estudiante.', 'მე ვარ სტუდენტი.'] },
    it: { title: 'ზმნა essere – „ყოფნა“', intro: 'essere იტალიურის საბაზისო ზმნაა; ხშირად ნაცვალსახელი არც კი იწერება.',
      rows: [['io', 'sono', 'მე ვარ'], ['tu', 'sei', 'შენ ხარ'], ['lui / lei', 'è', 'ის არის'], ['noi', 'siamo', 'ჩვენ ვართ'], ['voi', 'siete', 'თქვენ ხართ'], ['loro', 'sono', 'ისინი არიან']],
      example: ['Io sono studente.', 'მე ვარ სტუდენტი.'] }
  };

  // gap-fill exercises on the "to be" verb
  const GAPS = {
    de: [['Ich ___ aus Georgien.', 'bin', ['bin', 'bist', 'ist']], ['Du ___ mein Freund.', 'bist', ['bin', 'bist', 'sind']], ['Er ___ Lehrer.', 'ist', ['ist', 'sind', 'seid']], ['Wir ___ Studenten.', 'sind', ['seid', 'sind', 'bin']], ['Ihr ___ in Berlin.', 'seid', ['seid', 'ist', 'bist']]],
    en: [['I ___ from Georgia.', 'am', ['am', 'is', 'are']], ['You ___ my friend.', 'are', ['am', 'is', 'are']], ['He ___ a teacher.', 'is', ['is', 'are', 'am']], ['We ___ students.', 'are', ['is', 'are', 'am']], ['It ___ a café.', 'is', ['are', 'is', 'am']]],
    fr: [['Je ___ de Géorgie.', 'suis', ['suis', 'es', 'est']], ['Tu ___ mon ami.', 'es', ['suis', 'es', 'sont']], ['Il ___ professeur.', 'est', ['est', 'êtes', 'sommes']], ['Nous ___ étudiants.', 'sommes', ['sommes', 'sont', 'êtes']], ['Vous ___ à Paris.', 'êtes', ['êtes', 'est', 'es']]],
    es: [['Yo ___ de Georgia.', 'soy', ['soy', 'eres', 'es']], ['Tú ___ mi amigo.', 'eres', ['soy', 'eres', 'son']], ['Él ___ profesor.', 'es', ['es', 'somos', 'sois']], ['Nosotros ___ estudiantes.', 'somos', ['somos', 'son', 'sois']], ['Ellos ___ de Madrid.', 'son', ['son', 'es', 'eres']]],
    it: [['Io ___ della Georgia.', 'sono', ['sono', 'sei', 'è']], ['Tu ___ mio amico.', 'sei', ['sono', 'sei', 'siamo']], ['Lui ___ insegnante.', 'è', ['è', 'siete', 'sono']], ['Noi ___ studenti.', 'siamo', ['siamo', 'siete', 'sei']], ['Voi ___ a Roma.', 'siete', ['siete', 'è', 'sei']]]
  };

  // listening: sentence spoken by the browser, pick where the person is
  const LISTEN = {
    de: [{ say: 'Ich trinke einen Kaffee im Café.', q: 'სად არის ადამიანი?', a: 'Im Café', opts: ['Im Café', 'Im Büro', 'Im Park'] },
         { say: 'Ich arbeite heute im Büro.', q: 'სად მუშაობს დღეს?', a: 'Im Büro', opts: ['Im Haus', 'Im Büro', 'Im Café'] },
         { say: 'Meine Schwester wohnt in Berlin.', q: 'ვინ ცხოვრობს ბერლინში?', a: 'die Schwester', opts: ['der Bruder', 'die Mutter', 'die Schwester'] }],
    en: [{ say: 'I am drinking a coffee in the café.', q: 'სად არის ადამიანი?', a: 'In the café', opts: ['In the café', 'In the office', 'In the park'] },
         { say: 'Today I am working in the office.', q: 'სად მუშაობს დღეს?', a: 'In the office', opts: ['At home', 'In the office', 'In the café'] },
         { say: 'My sister lives in London.', q: 'ვინ ცხოვრობს ლონდონში?', a: 'sister', opts: ['brother', 'mother', 'sister'] }],
    fr: [{ say: 'Je bois un café au café.', q: 'სად არის ადამიანი?', a: 'Au café', opts: ['Au café', 'Au bureau', 'Au parc'] },
         { say: "Aujourd'hui, je travaille au bureau.", q: 'სად მუშაობს დღეს?', a: 'Au bureau', opts: ['À la maison', 'Au bureau', 'Au café'] },
         { say: 'Ma sœur habite à Paris.', q: 'ვინ ცხოვრობს პარიზში?', a: 'la sœur', opts: ['le frère', 'la mère', 'la sœur'] }],
    es: [{ say: 'Tomo un café en la cafetería.', q: 'სად არის ადამიანი?', a: 'En la cafetería', opts: ['En la cafetería', 'En la oficina', 'En el parque'] },
         { say: 'Hoy trabajo en la oficina.', q: 'სად მუშაობს დღეს?', a: 'En la oficina', opts: ['En casa', 'En la oficina', 'En la cafetería'] },
         { say: 'Mi hermana vive en Madrid.', q: 'ვინ ცხოვრობს მადრიდში?', a: 'la hermana', opts: ['el hermano', 'la madre', 'la hermana'] }],
    it: [{ say: 'Bevo un caffè al bar.', q: 'სად არის ადამიანი?', a: 'Al bar', opts: ['Al bar', 'In ufficio', 'Al parco'] },
         { say: 'Oggi lavoro in ufficio.', q: 'სად მუშაობს დღეს?', a: 'In ufficio', opts: ['A casa', 'In ufficio', 'Al bar'] },
         { say: 'Mia sorella abita a Roma.', q: 'ვინ ცხოვრობს რომში?', a: 'la sorella', opts: ['il fratello', 'la madre', 'la sorella'] }]
  };

  const SPEAK = {
    de: [['Ich komme aus Georgien.', 'მე საქართველოდან ვარ.'], ['Ich bin Student.', 'მე სტუდენტი ვარ.'], ['Guten Morgen!', 'დილა მშვიდობისა!']],
    en: [['I come from Georgia.', 'მე საქართველოდან ვარ.'], ['I am a student.', 'მე სტუდენტი ვარ.'], ['Good morning!', 'დილა მშვიდობისა!']],
    fr: [['Je viens de Géorgie.', 'მე საქართველოდან ვარ.'], ['Je suis étudiant.', 'მე სტუდენტი ვარ.'], ['Bonjour !', 'დილა მშვიდობისა!']],
    es: [['Soy de Georgia.', 'მე საქართველოდან ვარ.'], ['Soy estudiante.', 'მე სტუდენტი ვარ.'], ['¡Buenos días!', 'დილა მშვიდობისა!']],
    it: [['Vengo dalla Georgia.', 'მე საქართველოდან ვარ.'], ['Sono studente.', 'მე სტუდენტი ვარ.'], ['Buongiorno!', 'დილა მშვიდობისა!']]
  };

  const DIALOGUE = {
    de: [['A', 'Hallo! Wie heißt du?', 'გამარჯობა! რა გქვია?'], ['B', 'Ich heiße Nino.', 'მე ნინო მქვია.'], ['A', 'Woher kommst du?', 'სადაური ხარ?'], ['B', 'Ich komme aus Georgien.', 'საქართველოდან ვარ.'], ['A', 'Möchtest du einen Kaffee?', 'ყავა ხომ არ გინდა?'], ['B', 'Ja, gerne. Danke!', 'კი, სიამოვნებით. გმადლობ!']],
    en: [['A', "Hello! What's your name?", 'გამარჯობა! რა გქვია?'], ['B', 'My name is Nino.', 'მე ნინო მქვია.'], ['A', 'Where are you from?', 'სადაური ხარ?'], ['B', "I'm from Georgia.", 'საქართველოდან ვარ.'], ['A', 'Would you like a coffee?', 'ყავა ხომ არ გინდა?'], ['B', 'Yes, please. Thank you!', 'კი, სიამოვნებით. გმადლობ!']],
    fr: [['A', "Salut ! Comment tu t'appelles ?", 'გამარჯობა! რა გქვია?'], ['B', "Je m'appelle Nino.", 'მე ნინო მქვია.'], ['A', "D'où viens-tu ?", 'სადაური ხარ?'], ['B', 'Je viens de Géorgie.', 'საქართველოდან ვარ.'], ['A', 'Tu veux un café ?', 'ყავა ხომ არ გინდა?'], ['B', 'Oui, volontiers. Merci !', 'კი, სიამოვნებით. გმადლობ!']],
    es: [['A', '¡Hola! ¿Cómo te llamas?', 'გამარჯობა! რა გქვია?'], ['B', 'Me llamo Nino.', 'მე ნინო მქვია.'], ['A', '¿De dónde eres?', 'სადაური ხარ?'], ['B', 'Soy de Georgia.', 'საქართველოდან ვარ.'], ['A', '¿Quieres un café?', 'ყავა ხომ არ გინდა?'], ['B', 'Sí, por favor. ¡Gracias!', 'კი, სიამოვნებით. გმადლობ!']],
    it: [['A', 'Ciao! Come ti chiami?', 'გამარჯობა! რა გქვია?'], ['B', 'Mi chiamo Nino.', 'მე ნინო მქვია.'], ['A', 'Di dove sei?', 'სადაური ხარ?'], ['B', 'Vengo dalla Georgia.', 'საქართველოდან ვარ.'], ['A', 'Vuoi un caffè?', 'ყავა ხომ არ გინდა?'], ['B', 'Sì, volentieri. Grazie!', 'კი, სიამოვნებით. გმადლობ!']]
  };

  const ACHIEVEMENTS = [
    { id: 'first', title: 'პირველი გაკვეთილი', img: 'img/open_book.png', test: s => s.lessonsDone.length >= 1 },
    { id: 'streak7', title: '7-დღიანი სერია', img: 'img/streak_flame.png', test: s => s.streak >= 7 },
    { id: 'words100', title: '100 სიტყვა', img: 'img/star_badge.png', test: s => s.learned.length >= 100 },
    { id: 'words20', title: '20 სიტყვა', img: 'img/flashcards.png', test: s => s.learned.length >= 20 },
    { id: 'test', title: 'ტესტი ჩაბარებულია', img: 'img/test_clipboard.png', test: s => s.bestTest >= 70 },
    { id: 'speaker', title: 'მოლაპარაკე', img: 'img/microphone.png', test: s => s.spoken >= 3 },
    { id: 'listener', title: 'ყურადღებით მსმენელი', img: 'img/headphones.png', test: s => s.listened >= 3 },
    { id: 'A1', title: 'A1 დასრულება', img: 'img/medal.png', test: s => s.lessonsDone.length >= 6 },
    { id: 'champ', title: 'ჩემპიონი', img: 'img/trophy.png', test: s => s.xp >= 1000 }
  ];

  return { LANGS, LEVELS, LESSONS, GRAMMAR, GAPS, LISTEN, SPEAK, DIALOGUE, ACHIEVEMENTS };
})();
