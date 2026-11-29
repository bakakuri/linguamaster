/* LinguaOS V15.0: editorial B2–C2 practice, authored independent of user vocabulary JSON.
   Exact-answer checks are practice aids, not professional CEFR grading. */
const grammarData={
  "B2": [
    {
      "title": "Konjunktiv II – höfliche Bitten",
      "intro": "მეორე კავშირებითი ფორმა თავაზიან თხოვნას გამოხატავს. könnte, würde და hätte ხშირად გამოიყენება.",
      "rule": "Könnten Sie mir bitte helfen?",
      "examples": [
        [
          "Wenn ich Zeit hätte, würde ich kommen.",
          "დრო რომ მქონდეს, მოვიდოდი."
        ],
        [
          "Könntest du das bitte wiederholen?",
          "შეგიძლია, გთხოვ, ეს გაიმეორო?"
        ]
      ],
      "questions": [
        {
          "type": "choice",
          "q": "აირჩიე გერმანული წინადადება, რომელიც შეესაბამება თარგმანს: „დრო რომ მქონდეს, მოვიდოდი.“",
          "a": [
            "Könntest du das bitte wiederholen?",
            "Könnten Sie mir bitte helfen?",
            "Wenn ich Zeit hätte, würde ich kommen."
          ],
          "correct": 2,
          "why": "შეადარე გერმანული წინადადების აზრი ქართულ თარგმანს."
        },
        {
          "type": "fill",
          "q": "Wenn ich Zeit ___, würde ich kommen.",
          "accepted": [
            "hätte"
          ],
          "correctText": "hätte",
          "why": "გაითვალისწინე თემის წესი და სიტყვის სწორი ფორმა."
        },
        {
          "type": "order",
          "q": "დაალაგე სიტყვები სწორ გერმანულ წინადადებად:",
          "sentence": "Könntest du das bitte wiederholen?",
          "correctText": "Könntest du das bitte wiederholen?",
          "why": "დაიცავი სიტყვათა თანმიმდევრობა და პუნქტუაცია."
        },
        {
          "type": "rewrite",
          "q": "თარგმნე გერმანულად: „დრო რომ მქონდეს, მოვიდოდი.“",
          "accepted": [
            "Wenn ich Zeit hätte, würde ich kommen."
          ],
          "correctText": "Wenn ich Zeit hätte, würde ich kommen.",
          "why": "ეს არის ერთი ნიმუშური სწორი ფორმულირება; სხვა სწორი ვარიანტი ავტომატურად შესაძლოა არ ჩაითვალოს."
        }
      ]
    },
    {
      "title": "Irreale Bedingungen in der Vergangenheit",
      "intro": "წარსულში შეუსრულებელი პირობა გამოიყენებს hätte/wäre + Partizip II-ს; შედეგშიც იგივე კონსტრუქციაა.",
      "rule": "Wenn ich früher losgefahren wäre, hätte ich den Zug erreicht.",
      "examples": [
        [
          "Wenn sie mehr gelernt hätte, hätte sie die Prüfung bestanden.",
          "მეტი რომ ესწავლა, გამოცდას ჩააბარებდა."
        ],
        [
          "Wenn wir gewusst hätten, wären wir gekommen.",
          "რომ გვცოდნოდა, მოვიდოდით."
        ]
      ],
      "questions": [
        {
          "type": "choice",
          "q": "აირჩიე გერმანული წინადადება, რომელიც შეესაბამება თარგმანს: „მეტი რომ ესწავლა, გამოცდას ჩააბარებდა.“",
          "a": [
            "Wenn sie mehr gelernt hätte, hätte sie die Prüfung bestanden.",
            "Wenn wir gewusst hätten, wären wir gekommen.",
            "Wenn ich früher losgefahren wäre, hätte ich den Zug erreicht."
          ],
          "correct": 0,
          "why": "შეადარე გერმანული წინადადების აზრი ქართულ თარგმანს."
        },
        {
          "type": "fill",
          "q": "Wenn sie mehr gelernt ___, hätte sie bestanden.",
          "accepted": [
            "hätte"
          ],
          "correctText": "hätte",
          "why": "გაითვალისწინე თემის წესი და სიტყვის სწორი ფორმა."
        },
        {
          "type": "order",
          "q": "დაალაგე სიტყვები სწორ გერმანულ წინადადებად:",
          "sentence": "Wenn wir gewusst hätten, wären wir gekommen.",
          "correctText": "Wenn wir gewusst hätten, wären wir gekommen.",
          "why": "დაიცავი სიტყვათა თანმიმდევრობა და პუნქტუაცია."
        },
        {
          "type": "rewrite",
          "q": "თარგმნე გერმანულად: „მეტი რომ ესწავლა, გამოცდას ჩააბარებდა.“",
          "accepted": [
            "Wenn sie mehr gelernt hätte, hätte sie die Prüfung bestanden."
          ],
          "correctText": "Wenn sie mehr gelernt hätte, hätte sie die Prüfung bestanden.",
          "why": "ეს არის ერთი ნიმუშური სწორი ფორმულირება; სხვა სწორი ვარიანტი ავტომატურად შესაძლოა არ ჩაითვალოს."
        }
      ]
    },
    {
      "title": "Passiv im Präsens und Präteritum",
      "intro": "პროცესის პასივი: werden + Partizip II. წარსულში wird-ის ნაცვლად wurde გამოიყენება.",
      "rule": "Der Bericht wird heute geschrieben.",
      "examples": [
        [
          "Die Straße wird renoviert.",
          "გზის შეკეთება მიმდინარეობს."
        ],
        [
          "Die Brücke wurde letztes Jahr gebaut.",
          "ხიდი გასულ წელს აშენდა."
        ]
      ],
      "questions": [
        {
          "type": "choice",
          "q": "აირჩიე გერმანული წინადადება, რომელიც შეესაბამება თარგმანს: „გზის შეკეთება მიმდინარეობს.“",
          "a": [
            "Der Bericht wird heute geschrieben.",
            "Die Straße wird renoviert.",
            "Die Brücke wurde letztes Jahr gebaut."
          ],
          "correct": 1,
          "why": "შეადარე გერმანული წინადადების აზრი ქართულ თარგმანს."
        },
        {
          "type": "fill",
          "q": "Die Straße ___ renoviert.",
          "accepted": [
            "wird"
          ],
          "correctText": "wird",
          "why": "გაითვალისწინე თემის წესი და სიტყვის სწორი ფორმა."
        },
        {
          "type": "order",
          "q": "დაალაგე სიტყვები სწორ გერმანულ წინადადებად:",
          "sentence": "Die Brücke wurde letztes Jahr gebaut.",
          "correctText": "Die Brücke wurde letztes Jahr gebaut.",
          "why": "დაიცავი სიტყვათა თანმიმდევრობა და პუნქტუაცია."
        },
        {
          "type": "rewrite",
          "q": "თარგმნე გერმანულად: „გზის შეკეთება მიმდინარეობს.“",
          "accepted": [
            "Die Straße wird renoviert."
          ],
          "correctText": "Die Straße wird renoviert.",
          "why": "ეს არის ერთი ნიმუშური სწორი ფორმულირება; სხვა სწორი ვარიანტი ავტომატურად შესაძლოა არ ჩაითვალოს."
        }
      ]
    },
    {
      "title": "Zustandspassiv mit sein",
      "intro": "მდგომარეობის პასივი აღწერს დასრულებული მოქმედების შედეგს: sein + Partizip II.",
      "rule": "Die Tür ist geschlossen.",
      "examples": [
        [
          "Das Fenster ist geöffnet.",
          "ფანჯარა ღიაა."
        ],
        [
          "Die Aufgabe ist bereits erledigt.",
          "დავალება უკვე შესრულებულია."
        ]
      ],
      "questions": [
        {
          "type": "choice",
          "q": "აირჩიე გერმანული წინადადება, რომელიც შეესაბამება თარგმანს: „ფანჯარა ღიაა.“",
          "a": [
            "Die Aufgabe ist bereits erledigt.",
            "Die Tür ist geschlossen.",
            "Das Fenster ist geöffnet."
          ],
          "correct": 2,
          "why": "შეადარე გერმანული წინადადების აზრი ქართულ თარგმანს."
        },
        {
          "type": "fill",
          "q": "Die Aufgabe ___ bereits erledigt.",
          "accepted": [
            "ist"
          ],
          "correctText": "ist",
          "why": "გაითვალისწინე თემის წესი და სიტყვის სწორი ფორმა."
        },
        {
          "type": "order",
          "q": "დაალაგე სიტყვები სწორ გერმანულ წინადადებად:",
          "sentence": "Die Aufgabe ist bereits erledigt.",
          "correctText": "Die Aufgabe ist bereits erledigt.",
          "why": "დაიცავი სიტყვათა თანმიმდევრობა და პუნქტუაცია."
        },
        {
          "type": "rewrite",
          "q": "თარგმნე გერმანულად: „ფანჯარა ღიაა.“",
          "accepted": [
            "Das Fenster ist geöffnet."
          ],
          "correctText": "Das Fenster ist geöffnet.",
          "why": "ეს არის ერთი ნიმუშური სწორი ფორმულირება; სხვა სწორი ვარიანტი ავტომატურად შესაძლოა არ ჩაითვალოს."
        }
      ]
    },
    {
      "title": "Relativsätze mit Präpositionen",
      "intro": "მიმართებითი ნაცვალსახელი წინდებულთან ერთად ირჩევა სქესისა და ბრუნვის მიხედვით: mit dem, über die და ა.შ.",
      "rule": "Das ist der Kollege, mit dem ich arbeite.",
      "examples": [
        [
          "Das ist die Frau, über die wir gesprochen haben.",
          "ეს არის ქალი, რომელზეც ვისაუბრეთ."
        ],
        [
          "Hier steht das Haus, in dem ich geboren wurde.",
          "აქ დგას სახლი, სადაც დავიბადე."
        ]
      ],
      "questions": [
        {
          "type": "choice",
          "q": "აირჩიე გერმანული წინადადება, რომელიც შეესაბამება თარგმანს: „ეს არის ქალი, რომელზეც ვისაუბრეთ.“",
          "a": [
            "Das ist die Frau, über die wir gesprochen haben.",
            "Hier steht das Haus, in dem ich geboren wurde.",
            "Das ist der Kollege, mit dem ich arbeite."
          ],
          "correct": 0,
          "why": "შეადარე გერმანული წინადადების აზრი ქართულ თარგმანს."
        },
        {
          "type": "fill",
          "q": "Das ist die Frau, über ___ wir gesprochen haben.",
          "accepted": [
            "die"
          ],
          "correctText": "die",
          "why": "გაითვალისწინე თემის წესი და სიტყვის სწორი ფორმა."
        },
        {
          "type": "order",
          "q": "დაალაგე სიტყვები სწორ გერმანულ წინადადებად:",
          "sentence": "Hier steht das Haus, in dem ich geboren wurde.",
          "correctText": "Hier steht das Haus, in dem ich geboren wurde.",
          "why": "დაიცავი სიტყვათა თანმიმდევრობა და პუნქტუაცია."
        },
        {
          "type": "rewrite",
          "q": "თარგმნე გერმანულად: „ეს არის ქალი, რომელზეც ვისაუბრეთ.“",
          "accepted": [
            "Das ist die Frau, über die wir gesprochen haben."
          ],
          "correctText": "Das ist die Frau, über die wir gesprochen haben.",
          "why": "ეს არის ერთი ნიმუშური სწორი ფორმულირება; სხვა სწორი ვარიანტი ავტომატურად შესაძლოა არ ჩაითვალოს."
        }
      ]
    },
    {
      "title": "Infinitiv mit um ... zu",
      "intro": "მიზნის გამოსახატავად, როცა ორივე მოქმედების სუბიექტი ერთია, გამოიყენება um ... zu + Infinitiv.",
      "rule": "Ich lerne, um die Prüfung zu bestehen.",
      "examples": [
        [
          "Er spart Geld, um ein Fahrrad zu kaufen.",
          "ის ფულს აგროვებს ველოსიპედის საყიდლად."
        ],
        [
          "Sie geht früh, um den Bus zu erreichen.",
          "ის ადრე მიდის ავტობუსზე მისასწრებად."
        ]
      ],
      "questions": [
        {
          "type": "choice",
          "q": "აირჩიე გერმანული წინადადება, რომელიც შეესაბამება თარგმანს: „ის ფულს აგროვებს ველოსიპედის საყიდლად.“",
          "a": [
            "Ich lerne, um die Prüfung zu bestehen.",
            "Er spart Geld, um ein Fahrrad zu kaufen.",
            "Sie geht früh, um den Bus zu erreichen."
          ],
          "correct": 1,
          "why": "შეადარე გერმანული წინადადების აზრი ქართულ თარგმანს."
        },
        {
          "type": "fill",
          "q": "Er spart Geld, ___ ein Fahrrad zu kaufen.",
          "accepted": [
            "um"
          ],
          "correctText": "um",
          "why": "გაითვალისწინე თემის წესი და სიტყვის სწორი ფორმა."
        },
        {
          "type": "order",
          "q": "დაალაგე სიტყვები სწორ გერმანულ წინადადებად:",
          "sentence": "Sie geht früh, um den Bus zu erreichen.",
          "correctText": "Sie geht früh, um den Bus zu erreichen.",
          "why": "დაიცავი სიტყვათა თანმიმდევრობა და პუნქტუაცია."
        },
        {
          "type": "rewrite",
          "q": "თარგმნე გერმანულად: „ის ფულს აგროვებს ველოსიპედის საყიდლად.“",
          "accepted": [
            "Er spart Geld, um ein Fahrrad zu kaufen."
          ],
          "correctText": "Er spart Geld, um ein Fahrrad zu kaufen.",
          "why": "ეს არის ერთი ნიმუშური სწორი ფორმულირება; სხვა სწორი ვარიანტი ავტომატურად შესაძლოა არ ჩაითვალოს."
        }
      ]
    },
    {
      "title": "ohne ... zu und statt ... zu",
      "intro": "ohne ... zu ნიშნავს „ამის გაუკეთებლად“, statt ... zu — „ამის ნაცვლად“. ინფინიტივი წინადადების ბოლოსაა.",
      "rule": "Sie ging, ohne sich zu verabschieden.",
      "examples": [
        [
          "Er ging nach Hause, ohne etwas zu sagen.",
          "ის სახლში წავიდა, არაფერი უთქვამს."
        ],
        [
          "Statt zu warten, rief sie an.",
          "ლოდინის ნაცვლად, მან დარეკა."
        ]
      ],
      "questions": [
        {
          "type": "choice",
          "q": "აირჩიე გერმანული წინადადება, რომელიც შეესაბამება თარგმანს: „ის სახლში წავიდა, არაფერი უთქვამს.“",
          "a": [
            "Statt zu warten, rief sie an.",
            "Sie ging, ohne sich zu verabschieden.",
            "Er ging nach Hause, ohne etwas zu sagen."
          ],
          "correct": 2,
          "why": "შეადარე გერმანული წინადადების აზრი ქართულ თარგმანს."
        },
        {
          "type": "fill",
          "q": "Er ging nach Hause, ___ etwas zu sagen.",
          "accepted": [
            "ohne"
          ],
          "correctText": "ohne",
          "why": "გაითვალისწინე თემის წესი და სიტყვის სწორი ფორმა."
        },
        {
          "type": "order",
          "q": "დაალაგე სიტყვები სწორ გერმანულ წინადადებად:",
          "sentence": "Statt zu warten, rief sie an.",
          "correctText": "Statt zu warten, rief sie an.",
          "why": "დაიცავი სიტყვათა თანმიმდევრობა და პუნქტუაცია."
        },
        {
          "type": "rewrite",
          "q": "თარგმნე გერმანულად: „ის სახლში წავიდა, არაფერი უთქვამს.“",
          "accepted": [
            "Er ging nach Hause, ohne etwas zu sagen."
          ],
          "correctText": "Er ging nach Hause, ohne etwas zu sagen.",
          "why": "ეს არის ერთი ნიმუშური სწორი ფორმულირება; სხვა სწორი ვარიანტი ავტომატურად შესაძლოა არ ჩაითვალოს."
        }
      ]
    },
    {
      "title": "Temporale Nebensätze mit nachdem",
      "intro": "nachdem აღნიშნავს წინმსწრებ მოქმედებას. ხშირად გამოიყენება Plusquamperfekt და Präteritum/Perfekt.",
      "rule": "Nachdem er gegessen hatte, ging er spazieren.",
      "examples": [
        [
          "Nachdem wir angekommen waren, riefen wir an.",
          "მისვლის შემდეგ დავრეკეთ."
        ],
        [
          "Nachdem sie fertig war, verließ sie das Büro.",
          "საქმეს რომ მორჩა, ოფისი დატოვა."
        ]
      ],
      "questions": [
        {
          "type": "choice",
          "q": "აირჩიე გერმანული წინადადება, რომელიც შეესაბამება თარგმანს: „მისვლის შემდეგ დავრეკეთ.“",
          "a": [
            "Nachdem wir angekommen waren, riefen wir an.",
            "Nachdem sie fertig war, verließ sie das Büro.",
            "Nachdem er gegessen hatte, ging er spazieren."
          ],
          "correct": 0,
          "why": "შეადარე გერმანული წინადადების აზრი ქართულ თარგმანს."
        },
        {
          "type": "fill",
          "q": "Nachdem wir angekommen ___, riefen wir an.",
          "accepted": [
            "waren"
          ],
          "correctText": "waren",
          "why": "გაითვალისწინე თემის წესი და სიტყვის სწორი ფორმა."
        },
        {
          "type": "order",
          "q": "დაალაგე სიტყვები სწორ გერმანულ წინადადებად:",
          "sentence": "Nachdem sie fertig war, verließ sie das Büro.",
          "correctText": "Nachdem sie fertig war, verließ sie das Büro.",
          "why": "დაიცავი სიტყვათა თანმიმდევრობა და პუნქტუაცია."
        },
        {
          "type": "rewrite",
          "q": "თარგმნე გერმანულად: „მისვლის შემდეგ დავრეკეთ.“",
          "accepted": [
            "Nachdem wir angekommen waren, riefen wir an."
          ],
          "correctText": "Nachdem wir angekommen waren, riefen wir an.",
          "why": "ეს არის ერთი ნიმუშური სწორი ფორმულირება; სხვა სწორი ვარიანტი ავტომატურად შესაძლოა არ ჩაითვალოს."
        }
      ]
    },
    {
      "title": "während und bevor",
      "intro": "während ორი მოქმედების ერთდროულობას აჩვენებს, bevor — მომდევნო მოქმედებამდე პერიოდს.",
      "rule": "Während ich koche, hört er Musik.",
      "examples": [
        [
          "Bevor du gehst, schließ bitte das Fenster.",
          "წასვლამდე, გთხოვ, ფანჯარა დახურე."
        ],
        [
          "Während sie liest, spielt das Kind.",
          "სანამ ის კითხულობს, ბავშვი თამაშობს."
        ]
      ],
      "questions": [
        {
          "type": "choice",
          "q": "აირჩიე გერმანული წინადადება, რომელიც შეესაბამება თარგმანს: „წასვლამდე, გთხოვ, ფანჯარა დახურე.“",
          "a": [
            "Während ich koche, hört er Musik.",
            "Bevor du gehst, schließ bitte das Fenster.",
            "Während sie liest, spielt das Kind."
          ],
          "correct": 1,
          "why": "შეადარე გერმანული წინადადების აზრი ქართულ თარგმანს."
        },
        {
          "type": "fill",
          "q": "___ du gehst, schließ bitte das Fenster.",
          "accepted": [
            "Bevor"
          ],
          "correctText": "Bevor",
          "why": "გაითვალისწინე თემის წესი და სიტყვის სწორი ფორმა."
        },
        {
          "type": "order",
          "q": "დაალაგე სიტყვები სწორ გერმანულ წინადადებად:",
          "sentence": "Während sie liest, spielt das Kind.",
          "correctText": "Während sie liest, spielt das Kind.",
          "why": "დაიცავი სიტყვათა თანმიმდევრობა და პუნქტუაცია."
        },
        {
          "type": "rewrite",
          "q": "თარგმნე გერმანულად: „წასვლამდე, გთხოვ, ფანჯარა დახურე.“",
          "accepted": [
            "Bevor du gehst, schließ bitte das Fenster."
          ],
          "correctText": "Bevor du gehst, schließ bitte das Fenster.",
          "why": "ეს არის ერთი ნიმუშური სწორი ფორმულირება; სხვა სწორი ვარიანტი ავტომატურად შესაძლოა არ ჩაითვალოს."
        }
      ]
    },
    {
      "title": "Je ... desto",
      "intro": "ორი პარალელური ცვლილების დასაკავშირებლად გამოიყენება je ... desto/umso.",
      "rule": "Je mehr ich übe, desto sicherer werde ich.",
      "examples": [
        [
          "Je früher wir starten, desto besser ist es.",
          "რაც უფრო ადრე დავიწყებთ, მით უკეთესია."
        ],
        [
          "Je länger er wartet, desto unruhiger wird er.",
          "რაც უფრო დიდხანს ელოდება, მით მეტად ღელავს."
        ]
      ],
      "questions": [
        {
          "type": "choice",
          "q": "აირჩიე გერმანული წინადადება, რომელიც შეესაბამება თარგმანს: „რაც უფრო ადრე დავიწყებთ, მით უკეთესია.“",
          "a": [
            "Je länger er wartet, desto unruhiger wird er.",
            "Je mehr ich übe, desto sicherer werde ich.",
            "Je früher wir starten, desto besser ist es."
          ],
          "correct": 2,
          "why": "შეადარე გერმანული წინადადების აზრი ქართულ თარგმანს."
        },
        {
          "type": "fill",
          "q": "Je früher wir starten, ___ besser ist es.",
          "accepted": [
            "desto"
          ],
          "correctText": "desto",
          "why": "გაითვალისწინე თემის წესი და სიტყვის სწორი ფორმა."
        },
        {
          "type": "order",
          "q": "დაალაგე სიტყვები სწორ გერმანულ წინადადებად:",
          "sentence": "Je länger er wartet, desto unruhiger wird er.",
          "correctText": "Je länger er wartet, desto unruhiger wird er.",
          "why": "დაიცავი სიტყვათა თანმიმდევრობა და პუნქტუაცია."
        },
        {
          "type": "rewrite",
          "q": "თარგმნე გერმანულად: „რაც უფრო ადრე დავიწყებთ, მით უკეთესია.“",
          "accepted": [
            "Je früher wir starten, desto besser ist es."
          ],
          "correctText": "Je früher wir starten, desto besser ist es.",
          "why": "ეს არის ერთი ნიმუშური სწორი ფორმულირება; სხვა სწორი ვარიანტი ავტომატურად შესაძლოა არ ჩაითვალოს."
        }
      ]
    },
    {
      "title": "N-Deklination",
      "intro": "ზოგი მამრობითი არსებითი სახელი Akkusativ, Dativ და Genitiv-ში იღებს -n/-en დაბოლოებას.",
      "rule": "Ich helfe dem Studenten.",
      "examples": [
        [
          "Ich kenne den Kollegen schon lange.",
          "კოლეგას დიდი ხანია ვიცნობ."
        ],
        [
          "Wir sprechen mit dem Kunden.",
          "კლიენტს ვესაუბრებით."
        ]
      ],
      "questions": [
        {
          "type": "choice",
          "q": "აირჩიე გერმანული წინადადება, რომელიც შეესაბამება თარგმანს: „კოლეგას დიდი ხანია ვიცნობ.“",
          "a": [
            "Ich kenne den Kollegen schon lange.",
            "Wir sprechen mit dem Kunden.",
            "Ich helfe dem Studenten."
          ],
          "correct": 0,
          "why": "შეადარე გერმანული წინადადების აზრი ქართულ თარგმანს."
        },
        {
          "type": "fill",
          "q": "Ich kenne den ___ schon lange.",
          "accepted": [
            "Kollegen"
          ],
          "correctText": "Kollegen",
          "why": "გაითვალისწინე თემის წესი და სიტყვის სწორი ფორმა."
        },
        {
          "type": "order",
          "q": "დაალაგე სიტყვები სწორ გერმანულ წინადადებად:",
          "sentence": "Wir sprechen mit dem Kunden.",
          "correctText": "Wir sprechen mit dem Kunden.",
          "why": "დაიცავი სიტყვათა თანმიმდევრობა და პუნქტუაცია."
        },
        {
          "type": "rewrite",
          "q": "თარგმნე გერმანულად: „კოლეგას დიდი ხანია ვიცნობ.“",
          "accepted": [
            "Ich kenne den Kollegen schon lange."
          ],
          "correctText": "Ich kenne den Kollegen schon lange.",
          "why": "ეს არის ერთი ნიმუშური სწორი ფორმულირება; სხვა სწორი ვარიანტი ავტომატურად შესაძლოა არ ჩაითვალოს."
        }
      ]
    },
    {
      "title": "Partizip I als Adjektiv",
      "intro": "Partizip I ზმნის ფუძეს ემატება -d და ზედსართავის დაბოლოება: lachend, wartend.",
      "rule": "Die wartenden Fahrgäste sind müde.",
      "examples": [
        [
          "Das spielende Kind lacht.",
          "მოთამაშე ბავშვი იცინის."
        ],
        [
          "Die steigenden Preise machen uns Sorgen.",
          "მზარდი ფასები გვაწუხებს."
        ]
      ],
      "questions": [
        {
          "type": "choice",
          "q": "აირჩიე გერმანული წინადადება, რომელიც შეესაბამება თარგმანს: „მოთამაშე ბავშვი იცინის.“",
          "a": [
            "Die wartenden Fahrgäste sind müde.",
            "Das spielende Kind lacht.",
            "Die steigenden Preise machen uns Sorgen."
          ],
          "correct": 1,
          "why": "შეადარე გერმანული წინადადების აზრი ქართულ თარგმანს."
        },
        {
          "type": "fill",
          "q": "Das ___ Kind lacht.",
          "accepted": [
            "spielende"
          ],
          "correctText": "spielende",
          "why": "გაითვალისწინე თემის წესი და სიტყვის სწორი ფორმა."
        },
        {
          "type": "order",
          "q": "დაალაგე სიტყვები სწორ გერმანულ წინადადებად:",
          "sentence": "Die steigenden Preise machen uns Sorgen.",
          "correctText": "Die steigenden Preise machen uns Sorgen.",
          "why": "დაიცავი სიტყვათა თანმიმდევრობა და პუნქტუაცია."
        },
        {
          "type": "rewrite",
          "q": "თარგმნე გერმანულად: „მოთამაშე ბავშვი იცინის.“",
          "accepted": [
            "Das spielende Kind lacht."
          ],
          "correctText": "Das spielende Kind lacht.",
          "why": "ეს არის ერთი ნიმუშური სწორი ფორმულირება; სხვა სწორი ვარიანტი ავტომატურად შესაძლოა არ ჩაითვალოს."
        }
      ]
    },
    {
      "title": "Partizip II als Adjektiv",
      "intro": "Partizip II ხშირად გამოხატავს დასრულებულ მდგომარეობას და ბრუნვის მიხედვით იღებს ზედსართავის დაბოლოებას.",
      "rule": "Die geschriebene Nachricht ist kurz.",
      "examples": [
        [
          "Der reparierte Computer funktioniert wieder.",
          "შეკეთებული კომპიუტერი ისევ მუშაობს."
        ],
        [
          "Wir lesen den veröffentlichten Bericht.",
          "გამოქვეყნებულ ანგარიშს ვკითხულობთ."
        ]
      ],
      "questions": [
        {
          "type": "choice",
          "q": "აირჩიე გერმანული წინადადება, რომელიც შეესაბამება თარგმანს: „შეკეთებული კომპიუტერი ისევ მუშაობს.“",
          "a": [
            "Wir lesen den veröffentlichten Bericht.",
            "Die geschriebene Nachricht ist kurz.",
            "Der reparierte Computer funktioniert wieder."
          ],
          "correct": 2,
          "why": "შეადარე გერმანული წინადადების აზრი ქართულ თარგმანს."
        },
        {
          "type": "fill",
          "q": "Der ___ Computer funktioniert wieder.",
          "accepted": [
            "reparierte"
          ],
          "correctText": "reparierte",
          "why": "გაითვალისწინე თემის წესი და სიტყვის სწორი ფორმა."
        },
        {
          "type": "order",
          "q": "დაალაგე სიტყვები სწორ გერმანულ წინადადებად:",
          "sentence": "Wir lesen den veröffentlichten Bericht.",
          "correctText": "Wir lesen den veröffentlichten Bericht.",
          "why": "დაიცავი სიტყვათა თანმიმდევრობა და პუნქტუაცია."
        },
        {
          "type": "rewrite",
          "q": "თარგმნე გერმანულად: „შეკეთებული კომპიუტერი ისევ მუშაობს.“",
          "accepted": [
            "Der reparierte Computer funktioniert wieder."
          ],
          "correctText": "Der reparierte Computer funktioniert wieder.",
          "why": "ეს არის ერთი ნიმუშური სწორი ფორმულირება; სხვა სწორი ვარიანტი ავტომატურად შესაძლოა არ ჩაითვალოს."
        }
      ]
    },
    {
      "title": "Indirekte Fragen",
      "intro": "არაპირდაპირ შეკითხვაში კითხვითი სიტყვა ან ob კავშირს იწყებს და ზმნა ბოლოში დგება.",
      "rule": "Ich weiß nicht, ob er heute kommt.",
      "examples": [
        [
          "Können Sie mir sagen, wann der Zug abfährt?",
          "შეგიძლიათ მითხრათ, როდის გადის მატარებელი?"
        ],
        [
          "Sie fragt, warum das Treffen ausfällt.",
          "ის კითხულობს, რატომ უქმდება შეხვედრა."
        ]
      ],
      "questions": [
        {
          "type": "choice",
          "q": "აირჩიე გერმანული წინადადება, რომელიც შეესაბამება თარგმანს: „შეგიძლიათ მითხრათ, როდის გადის მატარებელი?“",
          "a": [
            "Können Sie mir sagen, wann der Zug abfährt?",
            "Sie fragt, warum das Treffen ausfällt.",
            "Ich weiß nicht, ob er heute kommt."
          ],
          "correct": 0,
          "why": "შეადარე გერმანული წინადადების აზრი ქართულ თარგმანს."
        },
        {
          "type": "fill",
          "q": "Können Sie mir sagen, ___ der Zug abfährt?",
          "accepted": [
            "wann"
          ],
          "correctText": "wann",
          "why": "გაითვალისწინე თემის წესი და სიტყვის სწორი ფორმა."
        },
        {
          "type": "order",
          "q": "დაალაგე სიტყვები სწორ გერმანულ წინადადებად:",
          "sentence": "Sie fragt, warum das Treffen ausfällt.",
          "correctText": "Sie fragt, warum das Treffen ausfällt.",
          "why": "დაიცავი სიტყვათა თანმიმდევრობა და პუნქტუაცია."
        },
        {
          "type": "rewrite",
          "q": "თარგმნე გერმანულად: „შეგიძლიათ მითხრათ, როდის გადის მატარებელი?“",
          "accepted": [
            "Können Sie mir sagen, wann der Zug abfährt?"
          ],
          "correctText": "Können Sie mir sagen, wann der Zug abfährt?",
          "why": "ეს არის ერთი ნიმუშური სწორი ფორმულირება; სხვა სწორი ვარიანტი ავტომატურად შესაძლოა არ ჩაითვალოს."
        }
      ]
    },
    {
      "title": "Verben mit festen Präpositionen",
      "intro": "ზმნებს ხშირად სჭირდება კონკრეტული წინდებული და ბრუნვა: sich interessieren für + Akk., warten auf + Akk.",
      "rule": "Ich interessiere mich für Geschichte.",
      "examples": [
        [
          "Wir warten auf den nächsten Zug.",
          "შემდეგ მატარებელს ველოდებით."
        ],
        [
          "Sie nimmt an dem Kurs teil.",
          "ის კურსში მონაწილეობს."
        ]
      ],
      "questions": [
        {
          "type": "choice",
          "q": "აირჩიე გერმანული წინადადება, რომელიც შეესაბამება თარგმანს: „შემდეგ მატარებელს ველოდებით.“",
          "a": [
            "Ich interessiere mich für Geschichte.",
            "Wir warten auf den nächsten Zug.",
            "Sie nimmt an dem Kurs teil."
          ],
          "correct": 1,
          "why": "შეადარე გერმანული წინადადების აზრი ქართულ თარგმანს."
        },
        {
          "type": "fill",
          "q": "Wir warten ___ den nächsten Zug.",
          "accepted": [
            "auf"
          ],
          "correctText": "auf",
          "why": "გაითვალისწინე თემის წესი და სიტყვის სწორი ფორმა."
        },
        {
          "type": "order",
          "q": "დაალაგე სიტყვები სწორ გერმანულ წინადადებად:",
          "sentence": "Sie nimmt an dem Kurs teil.",
          "correctText": "Sie nimmt an dem Kurs teil.",
          "why": "დაიცავი სიტყვათა თანმიმდევრობა და პუნქტუაცია."
        },
        {
          "type": "rewrite",
          "q": "თარგმნე გერმანულად: „შემდეგ მატარებელს ველოდებით.“",
          "accepted": [
            "Wir warten auf den nächsten Zug."
          ],
          "correctText": "Wir warten auf den nächsten Zug.",
          "why": "ეს არის ერთი ნიმუშური სწორი ფორმულირება; სხვა სწორი ვარიანტი ავტომატურად შესაძლოა არ ჩაითვალოს."
        }
      ]
    },
    {
      "title": "Modalverben in der Vergangenheit",
      "intro": "მოდალური ზმნის წარსულში, მეორე ინფინიტივთან ერთად, Perfekt-ში გამოიყენება Doppelinfinitiv.",
      "rule": "Ich habe länger arbeiten müssen.",
      "examples": [
        [
          "Er hat gestern länger bleiben müssen.",
          "მას გუშინ უფრო დიდხანს დარჩენა მოუწია."
        ],
        [
          "Wir haben das Problem lösen können.",
          "პრობლემის გადაჭრა შევძელით."
        ]
      ],
      "questions": [
        {
          "type": "choice",
          "q": "აირჩიე გერმანული წინადადება, რომელიც შეესაბამება თარგმანს: „მას გუშინ უფრო დიდხანს დარჩენა მოუწია.“",
          "a": [
            "Wir haben das Problem lösen können.",
            "Ich habe länger arbeiten müssen.",
            "Er hat gestern länger bleiben müssen."
          ],
          "correct": 2,
          "why": "შეადარე გერმანული წინადადების აზრი ქართულ თარგმანს."
        },
        {
          "type": "fill",
          "q": "Er hat gestern länger bleiben ___.",
          "accepted": [
            "müssen"
          ],
          "correctText": "müssen",
          "why": "გაითვალისწინე თემის წესი და სიტყვის სწორი ფორმა."
        },
        {
          "type": "order",
          "q": "დაალაგე სიტყვები სწორ გერმანულ წინადადებად:",
          "sentence": "Wir haben das Problem lösen können.",
          "correctText": "Wir haben das Problem lösen können.",
          "why": "დაიცავი სიტყვათა თანმიმდევრობა და პუნქტუაცია."
        },
        {
          "type": "rewrite",
          "q": "თარგმნე გერმანულად: „მას გუშინ უფრო დიდხანს დარჩენა მოუწია.“",
          "accepted": [
            "Er hat gestern länger bleiben müssen."
          ],
          "correctText": "Er hat gestern länger bleiben müssen.",
          "why": "ეს არის ერთი ნიმუშური სწორი ფორმულირება; სხვა სწორი ვარიანტი ავტომატურად შესაძლოა არ ჩაითვალოს."
        }
      ]
    }
  ],
  "C1": [
    {
      "title": "Konjunktiv I in der indirekten Rede",
      "intro": "ირიბ მეტყველებაში Konjunktiv I ნათქვამისგან მოსაუბრის დისტანცირებას გამოხატავს. er sei, sie habe ტიპური ფორმებია.",
      "rule": "Er sagt, er sei unschuldig.",
      "examples": [
        [
          "Die Ministerin erklärte, die Lage sei stabil.",
          "მინისტრმა განაცხადა, რომ მდგომარეობა სტაბილურიაო."
        ],
        [
          "Der Sprecher betont, man habe Fortschritte gemacht.",
          "სპიკერი ხაზს უსვამს, რომ პროგრესი მიღწეულიაო."
        ]
      ],
      "questions": [
        {
          "type": "choice",
          "q": "აირჩიე გერმანული წინადადება, რომელიც შეესაბამება თარგმანს: „მინისტრმა განაცხადა, რომ მდგომარეობა სტაბილურიაო.“",
          "a": [
            "Die Ministerin erklärte, die Lage sei stabil.",
            "Der Sprecher betont, man habe Fortschritte gemacht.",
            "Er sagt, er sei unschuldig."
          ],
          "correct": 0,
          "why": "შეადარე გერმანული წინადადების აზრი ქართულ თარგმანს."
        },
        {
          "type": "fill",
          "q": "Die Ministerin erklärte, die Lage ___ stabil.",
          "accepted": [
            "sei"
          ],
          "correctText": "sei",
          "why": "გაითვალისწინე თემის წესი და სიტყვის სწორი ფორმა."
        },
        {
          "type": "order",
          "q": "დაალაგე სიტყვები სწორ გერმანულ წინადადებად:",
          "sentence": "Der Sprecher betont, man habe Fortschritte gemacht.",
          "correctText": "Der Sprecher betont, man habe Fortschritte gemacht.",
          "why": "დაიცავი სიტყვათა თანმიმდევრობა და პუნქტუაცია."
        },
        {
          "type": "rewrite",
          "q": "თარგმნე გერმანულად: „მინისტრმა განაცხადა, რომ მდგომარეობა სტაბილურიაო.“",
          "accepted": [
            "Die Ministerin erklärte, die Lage sei stabil."
          ],
          "correctText": "Die Ministerin erklärte, die Lage sei stabil.",
          "why": "ეს არის ერთი ნიმუშური სწორი ფორმულირება; სხვა სწორი ვარიანტი ავტომატურად შესაძლოა არ ჩაითვალოს."
        }
      ]
    },
    {
      "title": "Indirekte Rede mit Konjunktiv II",
      "intro": "როცა Konjunktiv I ემთხვევა Indikativ-ს, გასარჩევად ხშირად იყენებენ Konjunktiv II-ს.",
      "rule": "Sie sagten, sie hätten keine Zeit.",
      "examples": [
        [
          "Die Zeugen erklärten, sie hätten nichts gesehen.",
          "მოწმეებმა განაცხადეს, რომ არაფერი უნახავთ."
        ],
        [
          "Sie berichteten, sie wären bereits abgereist.",
          "მათ თქვეს, რომ უკვე გამგზავრებულიყვნენ."
        ]
      ],
      "questions": [
        {
          "type": "choice",
          "q": "აირჩიე გერმანული წინადადება, რომელიც შეესაბამება თარგმანს: „მოწმეებმა განაცხადეს, რომ არაფერი უნახავთ.“",
          "a": [
            "Sie sagten, sie hätten keine Zeit.",
            "Die Zeugen erklärten, sie hätten nichts gesehen.",
            "Sie berichteten, sie wären bereits abgereist."
          ],
          "correct": 1,
          "why": "შეადარე გერმანული წინადადების აზრი ქართულ თარგმანს."
        },
        {
          "type": "fill",
          "q": "Die Zeugen erklärten, sie ___ nichts gesehen.",
          "accepted": [
            "hätten"
          ],
          "correctText": "hätten",
          "why": "გაითვალისწინე თემის წესი და სიტყვის სწორი ფორმა."
        },
        {
          "type": "order",
          "q": "დაალაგე სიტყვები სწორ გერმანულ წინადადებად:",
          "sentence": "Sie berichteten, sie wären bereits abgereist.",
          "correctText": "Sie berichteten, sie wären bereits abgereist.",
          "why": "დაიცავი სიტყვათა თანმიმდევრობა და პუნქტუაცია."
        },
        {
          "type": "rewrite",
          "q": "თარგმნე გერმანულად: „მოწმეებმა განაცხადეს, რომ არაფერი უნახავთ.“",
          "accepted": [
            "Die Zeugen erklärten, sie hätten nichts gesehen."
          ],
          "correctText": "Die Zeugen erklärten, sie hätten nichts gesehen.",
          "why": "ეს არის ერთი ნიმუშური სწორი ფორმულირება; სხვა სწორი ვარიანტი ავტომატურად შესაძლოა არ ჩაითვალოს."
        }
      ]
    },
    {
      "title": "Nominalisierung von Verben",
      "intro": "ფორმალურ ტექსტში ზმნისგან მიღებული არსებითი სახელები უფრო კომპაქტურ სტილს ქმნის.",
      "rule": "Die Entscheidung fiel nach langer Diskussion.",
      "examples": [
        [
          "Die Überprüfung der Daten dauert länger.",
          "მონაცემების შემოწმებას მეტი დრო სჭირდება."
        ],
        [
          "Die Einführung des Systems erfolgt im Mai.",
          "სისტემის დანერგვა მაისში მოხდება."
        ]
      ],
      "questions": [
        {
          "type": "choice",
          "q": "აირჩიე გერმანული წინადადება, რომელიც შეესაბამება თარგმანს: „მონაცემების შემოწმებას მეტი დრო სჭირდება.“",
          "a": [
            "Die Einführung des Systems erfolgt im Mai.",
            "Die Entscheidung fiel nach langer Diskussion.",
            "Die Überprüfung der Daten dauert länger."
          ],
          "correct": 2,
          "why": "შეადარე გერმანული წინადადების აზრი ქართულ თარგმანს."
        },
        {
          "type": "fill",
          "q": "Die ___ der Daten dauert länger.",
          "accepted": [
            "Überprüfung"
          ],
          "correctText": "Überprüfung",
          "why": "გაითვალისწინე თემის წესი და სიტყვის სწორი ფორმა."
        },
        {
          "type": "order",
          "q": "დაალაგე სიტყვები სწორ გერმანულ წინადადებად:",
          "sentence": "Die Einführung des Systems erfolgt im Mai.",
          "correctText": "Die Einführung des Systems erfolgt im Mai.",
          "why": "დაიცავი სიტყვათა თანმიმდევრობა და პუნქტუაცია."
        },
        {
          "type": "rewrite",
          "q": "თარგმნე გერმანულად: „მონაცემების შემოწმებას მეტი დრო სჭირდება.“",
          "accepted": [
            "Die Überprüfung der Daten dauert länger."
          ],
          "correctText": "Die Überprüfung der Daten dauert länger.",
          "why": "ეს არის ერთი ნიმუშური სწორი ფორმულირება; სხვა სწორი ვარიანტი ავტომატურად შესაძლოა არ ჩაითვალოს."
        }
      ]
    },
    {
      "title": "Verbalisierung nominaler Strukturen",
      "intro": "არსებითი კონსტრუქციები ზმნურად შეიძლება გადაიწეროს, რაც ტექსტს უფრო ნათელს ხდის.",
      "rule": "Nach Abschluss der Arbeiten wird die Straße geöffnet.",
      "examples": [
        [
          "Nachdem die Arbeiten abgeschlossen wurden, wird die Straße geöffnet.",
          "სამუშაოების დასრულების შემდეგ გზა გაიხსნება."
        ],
        [
          "Weil die Kosten steigen, sparen viele Haushalte.",
          "რადგან ხარჯები იზრდება, ბევრი ოჯახი ზოგავს."
        ]
      ],
      "questions": [
        {
          "type": "choice",
          "q": "აირჩიე გერმანული წინადადება, რომელიც შეესაბამება თარგმანს: „სამუშაოების დასრულების შემდეგ გზა გაიხსნება.“",
          "a": [
            "Nachdem die Arbeiten abgeschlossen wurden, wird die Straße geöffnet.",
            "Weil die Kosten steigen, sparen viele Haushalte.",
            "Nach Abschluss der Arbeiten wird die Straße geöffnet."
          ],
          "correct": 0,
          "why": "შეადარე გერმანული წინადადების აზრი ქართულ თარგმანს."
        },
        {
          "type": "fill",
          "q": "___ die Arbeiten abgeschlossen wurden, wird die Straße geöffnet.",
          "accepted": [
            "Nachdem"
          ],
          "correctText": "Nachdem",
          "why": "გაითვალისწინე თემის წესი და სიტყვის სწორი ფორმა."
        },
        {
          "type": "order",
          "q": "დაალაგე სიტყვები სწორ გერმანულ წინადადებად:",
          "sentence": "Weil die Kosten steigen, sparen viele Haushalte.",
          "correctText": "Weil die Kosten steigen, sparen viele Haushalte.",
          "why": "დაიცავი სიტყვათა თანმიმდევრობა და პუნქტუაცია."
        },
        {
          "type": "rewrite",
          "q": "თარგმნე გერმანულად: „სამუშაოების დასრულების შემდეგ გზა გაიხსნება.“",
          "accepted": [
            "Nachdem die Arbeiten abgeschlossen wurden, wird die Straße geöffnet."
          ],
          "correctText": "Nachdem die Arbeiten abgeschlossen wurden, wird die Straße geöffnet.",
          "why": "ეს არის ერთი ნიმუშური სწორი ფორმულირება; სხვა სწორი ვარიანტი ავტომატურად შესაძლოა არ ჩაითვალოს."
        }
      ]
    },
    {
      "title": "Partizipialattribute",
      "intro": "გაშლილი ზედსართავი ჯგუფი არსებით სახელამდე დგას და ხშირად მიმართებით წინადადებას ცვლის.",
      "rule": "Der gestern veröffentlichte Bericht enthält neue Zahlen.",
      "examples": [
        [
          "Die seit Monaten diskutierte Reform wird beschlossen.",
          "თვეების განმავლობაში განხილულ რეფორმას ამტკიცებენ."
        ],
        [
          "Die stark gestiegenen Kosten belasten das Budget.",
          "მკვეთრად გაზრდილი ხარჯები ბიუჯეტს აწვება."
        ]
      ],
      "questions": [
        {
          "type": "choice",
          "q": "აირჩიე გერმანული წინადადება, რომელიც შეესაბამება თარგმანს: „თვეების განმავლობაში განხილულ რეფორმას ამტკიცებენ.“",
          "a": [
            "Der gestern veröffentlichte Bericht enthält neue Zahlen.",
            "Die seit Monaten diskutierte Reform wird beschlossen.",
            "Die stark gestiegenen Kosten belasten das Budget."
          ],
          "correct": 1,
          "why": "შეადარე გერმანული წინადადების აზრი ქართულ თარგმანს."
        },
        {
          "type": "fill",
          "q": "Die seit Monaten ___ Reform wird beschlossen.",
          "accepted": [
            "diskutierte"
          ],
          "correctText": "diskutierte",
          "why": "გაითვალისწინე თემის წესი და სიტყვის სწორი ფორმა."
        },
        {
          "type": "order",
          "q": "დაალაგე სიტყვები სწორ გერმანულ წინადადებად:",
          "sentence": "Die stark gestiegenen Kosten belasten das Budget.",
          "correctText": "Die stark gestiegenen Kosten belasten das Budget.",
          "why": "დაიცავი სიტყვათა თანმიმდევრობა და პუნქტუაცია."
        },
        {
          "type": "rewrite",
          "q": "თარგმნე გერმანულად: „თვეების განმავლობაში განხილულ რეფორმას ამტკიცებენ.“",
          "accepted": [
            "Die seit Monaten diskutierte Reform wird beschlossen."
          ],
          "correctText": "Die seit Monaten diskutierte Reform wird beschlossen.",
          "why": "ეს არის ერთი ნიმუშური სწორი ფორმულირება; სხვა სწორი ვარიანტი ავტომატურად შესაძლოა არ ჩაითვალოს."
        }
      ]
    },
    {
      "title": "Satzverknüpfung mit dennoch",
      "intro": "dennoch გამოხატავს წინააღმდეგობას, ხოლო შესაბამისად ინარჩუნებს მთავარი წინადადების ზმნის მეორე პოზიციას.",
      "rule": "Die Daten sind unvollständig. Dennoch ziehen wir Schlüsse.",
      "examples": [
        [
          "Die Prognose ist unsicher. Dennoch planen wir weiter.",
          "პროგნოზი გაურკვეველია, თუმცა დაგეგმვას ვაგრძელებთ."
        ],
        [
          "Die Kosten sind hoch. Dennoch lohnt sich die Investition.",
          "ხარჯები მაღალია, მაგრამ ინვესტიცია მაინც ღირს."
        ]
      ],
      "questions": [
        {
          "type": "choice",
          "q": "აირჩიე გერმანული წინადადება, რომელიც შეესაბამება თარგმანს: „პროგნოზი გაურკვეველია, თუმცა დაგეგმვას ვაგრძელებთ.“",
          "a": [
            "Die Kosten sind hoch. Dennoch lohnt sich die Investition.",
            "Die Daten sind unvollständig. Dennoch ziehen wir Schlüsse.",
            "Die Prognose ist unsicher. Dennoch planen wir weiter."
          ],
          "correct": 2,
          "why": "შეადარე გერმანული წინადადების აზრი ქართულ თარგმანს."
        },
        {
          "type": "fill",
          "q": "Die Prognose ist unsicher. ___ planen wir weiter.",
          "accepted": [
            "Dennoch"
          ],
          "correctText": "Dennoch",
          "why": "გაითვალისწინე თემის წესი და სიტყვის სწორი ფორმა."
        },
        {
          "type": "order",
          "q": "დაალაგე სიტყვები სწორ გერმანულ წინადადებად:",
          "sentence": "Die Kosten sind hoch. Dennoch lohnt sich die Investition.",
          "correctText": "Die Kosten sind hoch. Dennoch lohnt sich die Investition.",
          "why": "დაიცავი სიტყვათა თანმიმდევრობა და პუნქტუაცია."
        },
        {
          "type": "rewrite",
          "q": "თარგმნე გერმანულად: „პროგნოზი გაურკვეველია, თუმცა დაგეგმვას ვაგრძელებთ.“",
          "accepted": [
            "Die Prognose ist unsicher. Dennoch planen wir weiter."
          ],
          "correctText": "Die Prognose ist unsicher. Dennoch planen wir weiter.",
          "why": "ეს არის ერთი ნიმუშური სწორი ფორმულირება; სხვა სწორი ვარიანტი ავტომატურად შესაძლოა არ ჩაითვალოს."
        }
      ]
    },
    {
      "title": "Infolgedessen und folglich",
      "intro": "ორივე უკავშირებს მიზეზს და შედეგს. შესავალ პოზიციაში ზმნა მეორე ადგილზე უნდა იყოს.",
      "rule": "Die Nachfrage sank. Infolgedessen fielen die Preise.",
      "examples": [
        [
          "Die Produktion stockte. Folglich verzögerte sich die Lieferung.",
          "წარმოება შეფერხდა. შედეგად მიწოდება დაგვიანდა."
        ],
        [
          "Das Angebot stieg. Infolgedessen sanken die Preise.",
          "მიწოდება გაიზარდა. შედეგად ფასები დაეცა."
        ]
      ],
      "questions": [
        {
          "type": "choice",
          "q": "აირჩიე გერმანული წინადადება, რომელიც შეესაბამება თარგმანს: „წარმოება შეფერხდა. შედეგად მიწოდება დაგვიანდა.“",
          "a": [
            "Die Produktion stockte. Folglich verzögerte sich die Lieferung.",
            "Das Angebot stieg. Infolgedessen sanken die Preise.",
            "Die Nachfrage sank. Infolgedessen fielen die Preise."
          ],
          "correct": 0,
          "why": "შეადარე გერმანული წინადადების აზრი ქართულ თარგმანს."
        },
        {
          "type": "fill",
          "q": "Die Produktion stockte. ___ verzögerte sich die Lieferung.",
          "accepted": [
            "Folglich"
          ],
          "correctText": "Folglich",
          "why": "გაითვალისწინე თემის წესი და სიტყვის სწორი ფორმა."
        },
        {
          "type": "order",
          "q": "დაალაგე სიტყვები სწორ გერმანულ წინადადებად:",
          "sentence": "Das Angebot stieg. Infolgedessen sanken die Preise.",
          "correctText": "Das Angebot stieg. Infolgedessen sanken die Preise.",
          "why": "დაიცავი სიტყვათა თანმიმდევრობა და პუნქტუაცია."
        },
        {
          "type": "rewrite",
          "q": "თარგმნე გერმანულად: „წარმოება შეფერხდა. შედეგად მიწოდება დაგვიანდა.“",
          "accepted": [
            "Die Produktion stockte. Folglich verzögerte sich die Lieferung."
          ],
          "correctText": "Die Produktion stockte. Folglich verzögerte sich die Lieferung.",
          "why": "ეს არის ერთი ნიმუშური სწორი ფორმულირება; სხვა სწორი ვარიანტი ავტომატურად შესაძლოა არ ჩაითვალოს."
        }
      ]
    },
    {
      "title": "Einerseits ... andererseits",
      "intro": "არგუმენტაციისთვის ხშირად იყენებენ გაწონასწორებულ დაპირისპირებას.",
      "rule": "Einerseits spart die Technik Zeit, andererseits kostet sie Geld.",
      "examples": [
        [
          "Einerseits ist die Lösung einfach, andererseits ist sie teuer.",
          "ერთი მხრივ, გამოსავალი მარტივია, მეორე მხრივ კი ძვირია."
        ],
        [
          "Einerseits wächst die Stadt, andererseits fehlen Wohnungen.",
          "ქალაქი იზრდება, მაგრამ საცხოვრებლები აკლია."
        ]
      ],
      "questions": [
        {
          "type": "choice",
          "q": "აირჩიე გერმანული წინადადება, რომელიც შეესაბამება თარგმანს: „ერთი მხრივ, გამოსავალი მარტივია, მეორე მხრივ კი ძვირია.“",
          "a": [
            "Einerseits spart die Technik Zeit, andererseits kostet sie Geld.",
            "Einerseits ist die Lösung einfach, andererseits ist sie teuer.",
            "Einerseits wächst die Stadt, andererseits fehlen Wohnungen."
          ],
          "correct": 1,
          "why": "შეადარე გერმანული წინადადების აზრი ქართულ თარგმანს."
        },
        {
          "type": "fill",
          "q": "Einerseits ist die Lösung einfach, ___ ist sie teuer.",
          "accepted": [
            "andererseits"
          ],
          "correctText": "andererseits",
          "why": "გაითვალისწინე თემის წესი და სიტყვის სწორი ფორმა."
        },
        {
          "type": "order",
          "q": "დაალაგე სიტყვები სწორ გერმანულ წინადადებად:",
          "sentence": "Einerseits wächst die Stadt, andererseits fehlen Wohnungen.",
          "correctText": "Einerseits wächst die Stadt, andererseits fehlen Wohnungen.",
          "why": "დაიცავი სიტყვათა თანმიმდევრობა და პუნქტუაცია."
        },
        {
          "type": "rewrite",
          "q": "თარგმნე გერმანულად: „ერთი მხრივ, გამოსავალი მარტივია, მეორე მხრივ კი ძვირია.“",
          "accepted": [
            "Einerseits ist die Lösung einfach, andererseits ist sie teuer."
          ],
          "correctText": "Einerseits ist die Lösung einfach, andererseits ist sie teuer.",
          "why": "ეს არის ერთი ნიმუშური სწორი ფორმულირება; სხვა სწორი ვარიანტი ავტომატურად შესაძლოა არ ჩაითვალოს."
        }
      ]
    },
    {
      "title": "Geschriebene Modalität mit sein + zu",
      "intro": "sein + zu + Infinitiv შეიძლება გამოხატავდეს აუცილებლობას ან შესაძლებლობას კონტექსტის მიხედვით.",
      "rule": "Die Vorschriften sind einzuhalten.",
      "examples": [
        [
          "Die Unterlagen sind bis Freitag einzureichen.",
          "დოკუმენტები პარასკევამდე უნდა წარადგინონ."
        ],
        [
          "Die Frage ist nicht leicht zu beantworten.",
          "კითხვაზე პასუხის გაცემა ადვილი არ არის."
        ]
      ],
      "questions": [
        {
          "type": "choice",
          "q": "აირჩიე გერმანული წინადადება, რომელიც შეესაბამება თარგმანს: „დოკუმენტები პარასკევამდე უნდა წარადგინონ.“",
          "a": [
            "Die Frage ist nicht leicht zu beantworten.",
            "Die Vorschriften sind einzuhalten.",
            "Die Unterlagen sind bis Freitag einzureichen."
          ],
          "correct": 2,
          "why": "შეადარე გერმანული წინადადების აზრი ქართულ თარგმანს."
        },
        {
          "type": "fill",
          "q": "Die Unterlagen sind bis Freitag ___.",
          "accepted": [
            "einzureichen"
          ],
          "correctText": "einzureichen",
          "why": "გაითვალისწინე თემის წესი და სიტყვის სწორი ფორმა."
        },
        {
          "type": "order",
          "q": "დაალაგე სიტყვები სწორ გერმანულ წინადადებად:",
          "sentence": "Die Frage ist nicht leicht zu beantworten.",
          "correctText": "Die Frage ist nicht leicht zu beantworten.",
          "why": "დაიცავი სიტყვათა თანმიმდევრობა და პუნქტუაცია."
        },
        {
          "type": "rewrite",
          "q": "თარგმნე გერმანულად: „დოკუმენტები პარასკევამდე უნდა წარადგინონ.“",
          "accepted": [
            "Die Unterlagen sind bis Freitag einzureichen."
          ],
          "correctText": "Die Unterlagen sind bis Freitag einzureichen.",
          "why": "ეს არის ერთი ნიმუშური სწორი ფორმულირება; სხვა სწორი ვარიანტი ავტომატურად შესაძლოა არ ჩაითვალოს."
        }
      ]
    },
    {
      "title": "Futur II für Vermutungen",
      "intro": "Futur II შეიძლება გამოიყენებოდეს დასრულებულ მოქმედებაზე ვარაუდისთვის.",
      "rule": "Er wird inzwischen angekommen sein.",
      "examples": [
        [
          "Sie wird die E-Mail schon gelesen haben.",
          "ალბათ მან ელფოსტა უკვე წაიკითხა."
        ],
        [
          "Der Zug wird bereits abgefahren sein.",
          "მატარებელი, სავარაუდოდ, უკვე გავიდა."
        ]
      ],
      "questions": [
        {
          "type": "choice",
          "q": "აირჩიე გერმანული წინადადება, რომელიც შეესაბამება თარგმანს: „ალბათ მან ელფოსტა უკვე წაიკითხა.“",
          "a": [
            "Sie wird die E-Mail schon gelesen haben.",
            "Der Zug wird bereits abgefahren sein.",
            "Er wird inzwischen angekommen sein."
          ],
          "correct": 0,
          "why": "შეადარე გერმანული წინადადების აზრი ქართულ თარგმანს."
        },
        {
          "type": "fill",
          "q": "Sie wird die E-Mail schon gelesen ___.",
          "accepted": [
            "haben"
          ],
          "correctText": "haben",
          "why": "გაითვალისწინე თემის წესი და სიტყვის სწორი ფორმა."
        },
        {
          "type": "order",
          "q": "დაალაგე სიტყვები სწორ გერმანულ წინადადებად:",
          "sentence": "Der Zug wird bereits abgefahren sein.",
          "correctText": "Der Zug wird bereits abgefahren sein.",
          "why": "დაიცავი სიტყვათა თანმიმდევრობა და პუნქტუაცია."
        },
        {
          "type": "rewrite",
          "q": "თარგმნე გერმანულად: „ალბათ მან ელფოსტა უკვე წაიკითხა.“",
          "accepted": [
            "Sie wird die E-Mail schon gelesen haben."
          ],
          "correctText": "Sie wird die E-Mail schon gelesen haben.",
          "why": "ეს არის ერთი ნიმუშური სწორი ფორმულირება; სხვა სწორი ვარიანტი ავტომატურად შესაძლოა არ ჩაითვალოს."
        }
      ]
    },
    {
      "title": "Subjektive Bedeutung von sollen",
      "intro": "sollen შეიძლება მიუთითებდეს სხვისგან მოსმენილ, დაუდასტურებელ ინფორმაციაზე.",
      "rule": "Er soll die Stadt verlassen haben.",
      "examples": [
        [
          "Die Firma soll viele Stellen gestrichen haben.",
          "ამბობენ, რომ კომპანიამ ბევრი სამუშაო ადგილი შეამცირა."
        ],
        [
          "Das Gebäude soll verkauft worden sein.",
          "ამბობენ, რომ შენობა გაყიდულა."
        ]
      ],
      "questions": [
        {
          "type": "choice",
          "q": "აირჩიე გერმანული წინადადება, რომელიც შეესაბამება თარგმანს: „ამბობენ, რომ კომპანიამ ბევრი სამუშაო ადგილი შეამცირა.“",
          "a": [
            "Er soll die Stadt verlassen haben.",
            "Die Firma soll viele Stellen gestrichen haben.",
            "Das Gebäude soll verkauft worden sein."
          ],
          "correct": 1,
          "why": "შეადარე გერმანული წინადადების აზრი ქართულ თარგმანს."
        },
        {
          "type": "fill",
          "q": "Die Firma ___ viele Stellen gestrichen haben.",
          "accepted": [
            "soll"
          ],
          "correctText": "soll",
          "why": "გაითვალისწინე თემის წესი და სიტყვის სწორი ფორმა."
        },
        {
          "type": "order",
          "q": "დაალაგე სიტყვები სწორ გერმანულ წინადადებად:",
          "sentence": "Das Gebäude soll verkauft worden sein.",
          "correctText": "Das Gebäude soll verkauft worden sein.",
          "why": "დაიცავი სიტყვათა თანმიმდევრობა და პუნქტუაცია."
        },
        {
          "type": "rewrite",
          "q": "თარგმნე გერმანულად: „ამბობენ, რომ კომპანიამ ბევრი სამუშაო ადგილი შეამცირა.“",
          "accepted": [
            "Die Firma soll viele Stellen gestrichen haben."
          ],
          "correctText": "Die Firma soll viele Stellen gestrichen haben.",
          "why": "ეს არის ერთი ნიმუშური სწორი ფორმულირება; სხვა სწორი ვარიანტი ავტომატურად შესაძლოა არ ჩაითვალოს."
        }
      ]
    },
    {
      "title": "Subjektive Bedeutung von müssen",
      "intro": "müssen შეიძლება გადმოსცემდეს ლოგიკურ დასკვნას მაღალი დარწმუნებულობით.",
      "rule": "Er muss den Termin vergessen haben.",
      "examples": [
        [
          "Sie muss den Schlüssel verloren haben.",
          "მას, ალბათ, გასაღები დაკარგული აქვს."
        ],
        [
          "Das muss ein Missverständnis sein.",
          "ეს, ალბათ, გაუგებრობაა."
        ]
      ],
      "questions": [
        {
          "type": "choice",
          "q": "აირჩიე გერმანული წინადადება, რომელიც შეესაბამება თარგმანს: „მას, ალბათ, გასაღები დაკარგული აქვს.“",
          "a": [
            "Das muss ein Missverständnis sein.",
            "Er muss den Termin vergessen haben.",
            "Sie muss den Schlüssel verloren haben."
          ],
          "correct": 2,
          "why": "შეადარე გერმანული წინადადების აზრი ქართულ თარგმანს."
        },
        {
          "type": "fill",
          "q": "Sie ___ den Schlüssel verloren haben.",
          "accepted": [
            "muss"
          ],
          "correctText": "muss",
          "why": "გაითვალისწინე თემის წესი და სიტყვის სწორი ფორმა."
        },
        {
          "type": "order",
          "q": "დაალაგე სიტყვები სწორ გერმანულ წინადადებად:",
          "sentence": "Das muss ein Missverständnis sein.",
          "correctText": "Das muss ein Missverständnis sein.",
          "why": "დაიცავი სიტყვათა თანმიმდევრობა და პუნქტუაცია."
        },
        {
          "type": "rewrite",
          "q": "თარგმნე გერმანულად: „მას, ალბათ, გასაღები დაკარგული აქვს.“",
          "accepted": [
            "Sie muss den Schlüssel verloren haben."
          ],
          "correctText": "Sie muss den Schlüssel verloren haben.",
          "why": "ეს არის ერთი ნიმუშური სწორი ფორმულირება; სხვა სწორი ვარიანტი ავტომატურად შესაძლოა არ ჩაითვალოს."
        }
      ]
    },
    {
      "title": "Konsekutivsätze mit sodass",
      "intro": "sodass გამოხატავს შედეგს. დამოკიდებულ ნაწილში ზმნა ბოლოში დგას.",
      "rule": "Es regnete stark, sodass die Straße gesperrt wurde.",
      "examples": [
        [
          "Der Wind war stark, sodass der Flug ausfiel.",
          "ქარი ძლიერი იყო, ამიტომ რეისი გაუქმდა."
        ],
        [
          "Sie sprach leise, sodass man sie kaum hörte.",
          "ის ჩუმად საუბრობდა, ამიტომ ძლივს ესმოდათ."
        ]
      ],
      "questions": [
        {
          "type": "choice",
          "q": "აირჩიე გერმანული წინადადება, რომელიც შეესაბამება თარგმანს: „ქარი ძლიერი იყო, ამიტომ რეისი გაუქმდა.“",
          "a": [
            "Der Wind war stark, sodass der Flug ausfiel.",
            "Sie sprach leise, sodass man sie kaum hörte.",
            "Es regnete stark, sodass die Straße gesperrt wurde."
          ],
          "correct": 0,
          "why": "შეადარე გერმანული წინადადების აზრი ქართულ თარგმანს."
        },
        {
          "type": "fill",
          "q": "Der Wind war stark, ___ der Flug ausfiel.",
          "accepted": [
            "sodass"
          ],
          "correctText": "sodass",
          "why": "გაითვალისწინე თემის წესი და სიტყვის სწორი ფორმა."
        },
        {
          "type": "order",
          "q": "დაალაგე სიტყვები სწორ გერმანულ წინადადებად:",
          "sentence": "Sie sprach leise, sodass man sie kaum hörte.",
          "correctText": "Sie sprach leise, sodass man sie kaum hörte.",
          "why": "დაიცავი სიტყვათა თანმიმდევრობა და პუნქტუაცია."
        },
        {
          "type": "rewrite",
          "q": "თარგმნე გერმანულად: „ქარი ძლიერი იყო, ამიტომ რეისი გაუქმდა.“",
          "accepted": [
            "Der Wind war stark, sodass der Flug ausfiel."
          ],
          "correctText": "Der Wind war stark, sodass der Flug ausfiel.",
          "why": "ეს არის ერთი ნიმუშური სწორი ფორმულირება; სხვა სწორი ვარიანტი ავტომატურად შესაძლოა არ ჩაითვალოს."
        }
      ]
    },
    {
      "title": "Präpositionale Konnektoren",
      "intro": "aufgrund, angesichts და trotz ფორმალურ ტექსტში ხშირად გამოიყენება Genitiv-თან.",
      "rule": "Aufgrund des Wetters wurde das Konzert abgesagt.",
      "examples": [
        [
          "Angesichts der Lage müssen wir handeln.",
          "ვითარების გათვალისწინებით, უნდა ვიმოქმედოთ."
        ],
        [
          "Trotz des Widerstands wurde das Gesetz verabschiedet.",
          "წინააღმდეგობის მიუხედავად კანონი მიიღეს."
        ]
      ],
      "questions": [
        {
          "type": "choice",
          "q": "აირჩიე გერმანული წინადადება, რომელიც შეესაბამება თარგმანს: „ვითარების გათვალისწინებით, უნდა ვიმოქმედოთ.“",
          "a": [
            "Aufgrund des Wetters wurde das Konzert abgesagt.",
            "Angesichts der Lage müssen wir handeln.",
            "Trotz des Widerstands wurde das Gesetz verabschiedet."
          ],
          "correct": 1,
          "why": "შეადარე გერმანული წინადადების აზრი ქართულ თარგმანს."
        },
        {
          "type": "fill",
          "q": "___ der Lage müssen wir handeln.",
          "accepted": [
            "Angesichts"
          ],
          "correctText": "Angesichts",
          "why": "გაითვალისწინე თემის წესი და სიტყვის სწორი ფორმა."
        },
        {
          "type": "order",
          "q": "დაალაგე სიტყვები სწორ გერმანულ წინადადებად:",
          "sentence": "Trotz des Widerstands wurde das Gesetz verabschiedet.",
          "correctText": "Trotz des Widerstands wurde das Gesetz verabschiedet.",
          "why": "დაიცავი სიტყვათა თანმიმდევრობა და პუნქტუაცია."
        },
        {
          "type": "rewrite",
          "q": "თარგმნე გერმანულად: „ვითარების გათვალისწინებით, უნდა ვიმოქმედოთ.“",
          "accepted": [
            "Angesichts der Lage müssen wir handeln."
          ],
          "correctText": "Angesichts der Lage müssen wir handeln.",
          "why": "ეს არის ერთი ნიმუშური სწორი ფორმულირება; სხვა სწორი ვარიანტი ავტომატურად შესაძლოა არ ჩაითვალოს."
        }
      ]
    },
    {
      "title": "Konjunktiv II als Distanzierung",
      "intro": "კავშირებითი ფორმა ხშირად გამოიყენება ფრთხილი შეფასებისა და ჰიპოთეტური პოზიციის გამოსახატად.",
      "rule": "Man könnte einwenden, dass die Daten unvollständig sind.",
      "examples": [
        [
          "Es wäre sinnvoll, weitere Quellen zu prüfen.",
          "გონივრული იქნებოდა დამატებითი წყაროების შემოწმება."
        ],
        [
          "Ich würde diese Aussage vorsichtig bewerten.",
          "ამ განცხადებას ფრთხილად შევაფასებდი."
        ]
      ],
      "questions": [
        {
          "type": "choice",
          "q": "აირჩიე გერმანული წინადადება, რომელიც შეესაბამება თარგმანს: „გონივრული იქნებოდა დამატებითი წყაროების შემოწმება.“",
          "a": [
            "Ich würde diese Aussage vorsichtig bewerten.",
            "Man könnte einwenden, dass die Daten unvollständig sind.",
            "Es wäre sinnvoll, weitere Quellen zu prüfen."
          ],
          "correct": 2,
          "why": "შეადარე გერმანული წინადადების აზრი ქართულ თარგმანს."
        },
        {
          "type": "fill",
          "q": "Es ___ sinnvoll, weitere Quellen zu prüfen.",
          "accepted": [
            "wäre"
          ],
          "correctText": "wäre",
          "why": "გაითვალისწინე თემის წესი და სიტყვის სწორი ფორმა."
        },
        {
          "type": "order",
          "q": "დაალაგე სიტყვები სწორ გერმანულ წინადადებად:",
          "sentence": "Ich würde diese Aussage vorsichtig bewerten.",
          "correctText": "Ich würde diese Aussage vorsichtig bewerten.",
          "why": "დაიცავი სიტყვათა თანმიმდევრობა და პუნქტუაცია."
        },
        {
          "type": "rewrite",
          "q": "თარგმნე გერმანულად: „გონივრული იქნებოდა დამატებითი წყაროების შემოწმება.“",
          "accepted": [
            "Es wäre sinnvoll, weitere Quellen zu prüfen."
          ],
          "correctText": "Es wäre sinnvoll, weitere Quellen zu prüfen.",
          "why": "ეს არის ერთი ნიმუშური სწორი ფორმულირება; სხვა სწორი ვარიანტი ავტომატურად შესაძლოა არ ჩაითვალოს."
        }
      ]
    },
    {
      "title": "Rhetorische Abwägung",
      "intro": "ფორმალური მსჯელობა აერთიანებს არგუმენტის აღიარებას და კრიტიკულ დასკვნას.",
      "rule": "Zwar ist der Ansatz interessant, doch fehlen Belege.",
      "examples": [
        [
          "Zwar liegen neue Zahlen vor, doch sind sie noch unvollständig.",
          "მართალია, ახალი რიცხვები არსებობს, მაგრამ ჯერ არასრულია."
        ],
        [
          "Zwar sparen wir Zeit, doch steigen die Kosten.",
          "დროს ვზოგავთ, მაგრამ ხარჯები იზრდება."
        ]
      ],
      "questions": [
        {
          "type": "choice",
          "q": "აირჩიე გერმანული წინადადება, რომელიც შეესაბამება თარგმანს: „მართალია, ახალი რიცხვები არსებობს, მაგრამ ჯერ არასრულია.“",
          "a": [
            "Zwar liegen neue Zahlen vor, doch sind sie noch unvollständig.",
            "Zwar sparen wir Zeit, doch steigen die Kosten.",
            "Zwar ist der Ansatz interessant, doch fehlen Belege."
          ],
          "correct": 0,
          "why": "შეადარე გერმანული წინადადების აზრი ქართულ თარგმანს."
        },
        {
          "type": "fill",
          "q": "___ liegen neue Zahlen vor, doch sind sie noch unvollständig.",
          "accepted": [
            "Zwar"
          ],
          "correctText": "Zwar",
          "why": "გაითვალისწინე თემის წესი და სიტყვის სწორი ფორმა."
        },
        {
          "type": "order",
          "q": "დაალაგე სიტყვები სწორ გერმანულ წინადადებად:",
          "sentence": "Zwar sparen wir Zeit, doch steigen die Kosten.",
          "correctText": "Zwar sparen wir Zeit, doch steigen die Kosten.",
          "why": "დაიცავი სიტყვათა თანმიმდევრობა და პუნქტუაცია."
        },
        {
          "type": "rewrite",
          "q": "თარგმნე გერმანულად: „მართალია, ახალი რიცხვები არსებობს, მაგრამ ჯერ არასრულია.“",
          "accepted": [
            "Zwar liegen neue Zahlen vor, doch sind sie noch unvollständig."
          ],
          "correctText": "Zwar liegen neue Zahlen vor, doch sind sie noch unvollständig.",
          "why": "ეს არის ერთი ნიმუშური სწორი ფორმულირება; სხვა სწორი ვარიანტი ავტომატურად შესაძლოა არ ჩაითვალოს."
        }
      ]
    }
  ],
  "C2": [
    {
      "title": "Feine Abstufung der Vermutung",
      "intro": "sollen, dürften, mögen და müssen განსხვავებული სიძლიერის ვარაუდს ან წყაროსადმი დისტანციას გამოხატავს.",
      "rule": "Er dürfte die Nachricht bereits kennen.",
      "examples": [
        [
          "Das Ergebnis dürfte kaum überraschen.",
          "შედეგი, სავარაუდოდ, დიდად არავის გააკვირვებს."
        ],
        [
          "Es mag sein, dass sie recht hat.",
          "შესაძლოა, ის მართალი იყოს."
        ]
      ],
      "questions": [
        {
          "type": "choice",
          "q": "აირჩიე გერმანული წინადადება, რომელიც შეესაბამება თარგმანს: „შედეგი, სავარაუდოდ, დიდად არავის გააკვირვებს.“",
          "a": [
            "Er dürfte die Nachricht bereits kennen.",
            "Das Ergebnis dürfte kaum überraschen.",
            "Es mag sein, dass sie recht hat."
          ],
          "correct": 1,
          "why": "შეადარე გერმანული წინადადების აზრი ქართულ თარგმანს."
        },
        {
          "type": "fill",
          "q": "Das Ergebnis ___ kaum überraschen.",
          "accepted": [
            "dürfte"
          ],
          "correctText": "dürfte",
          "why": "გაითვალისწინე თემის წესი და სიტყვის სწორი ფორმა."
        },
        {
          "type": "order",
          "q": "დაალაგე სიტყვები სწორ გერმანულ წინადადებად:",
          "sentence": "Es mag sein, dass sie recht hat.",
          "correctText": "Es mag sein, dass sie recht hat.",
          "why": "დაიცავი სიტყვათა თანმიმდევრობა და პუნქტუაცია."
        },
        {
          "type": "rewrite",
          "q": "თარგმნე გერმანულად: „შედეგი, სავარაუდოდ, დიდად არავის გააკვირვებს.“",
          "accepted": [
            "Das Ergebnis dürfte kaum überraschen."
          ],
          "correctText": "Das Ergebnis dürfte kaum überraschen.",
          "why": "ეს არის ერთი ნიმუშური სწორი ფორმულირება; სხვა სწორი ვარიანტი ავტომატურად შესაძლოა არ ჩაითვალოს."
        }
      ]
    },
    {
      "title": "Konzessive Verdichtung mit wenngleich",
      "intro": "wenngleich ფორმალური დათმობითი კავშირია და დამოკიდებული წინადადების წესს იცავს.",
      "rule": "Wenngleich die Daten begrenzt sind, lassen sich Trends erkennen.",
      "examples": [
        [
          "Wenngleich der Vorschlag sinnvoll erscheint, bleiben Fragen offen.",
          "მიუხედავად იმისა, რომ წინადადება გონივრული ჩანს, კითხვები რჩება."
        ],
        [
          "Wenngleich es schwierig ist, setzen wir die Arbeit fort.",
          "თუმცა რთულია, მუშაობას ვაგრძელებთ."
        ]
      ],
      "questions": [
        {
          "type": "choice",
          "q": "აირჩიე გერმანული წინადადება, რომელიც შეესაბამება თარგმანს: „მიუხედავად იმისა, რომ წინადადება გონივრული ჩანს, კითხვები რჩება.“",
          "a": [
            "Wenngleich es schwierig ist, setzen wir die Arbeit fort.",
            "Wenngleich die Daten begrenzt sind, lassen sich Trends erkennen.",
            "Wenngleich der Vorschlag sinnvoll erscheint, bleiben Fragen offen."
          ],
          "correct": 2,
          "why": "შეადარე გერმანული წინადადების აზრი ქართულ თარგმანს."
        },
        {
          "type": "fill",
          "q": "___ der Vorschlag sinnvoll erscheint, bleiben Fragen offen.",
          "accepted": [
            "Wenngleich"
          ],
          "correctText": "Wenngleich",
          "why": "გაითვალისწინე თემის წესი და სიტყვის სწორი ფორმა."
        },
        {
          "type": "order",
          "q": "დაალაგე სიტყვები სწორ გერმანულ წინადადებად:",
          "sentence": "Wenngleich es schwierig ist, setzen wir die Arbeit fort.",
          "correctText": "Wenngleich es schwierig ist, setzen wir die Arbeit fort.",
          "why": "დაიცავი სიტყვათა თანმიმდევრობა და პუნქტუაცია."
        },
        {
          "type": "rewrite",
          "q": "თარგმნე გერმანულად: „მიუხედავად იმისა, რომ წინადადება გონივრული ჩანს, კითხვები რჩება.“",
          "accepted": [
            "Wenngleich der Vorschlag sinnvoll erscheint, bleiben Fragen offen."
          ],
          "correctText": "Wenngleich der Vorschlag sinnvoll erscheint, bleiben Fragen offen.",
          "why": "ეს არის ერთი ნიმუშური სწორი ფორმულირება; სხვა სწორი ვარიანტი ავტომატურად შესაძლოა არ ჩაითვალოს."
        }
      ]
    },
    {
      "title": "Inversion in gehobener Sprache",
      "intro": "სტილისტურად გამოყოფილ წინ წამოწეულ წევრს შეიძლება მოსდევდეს ზმნა-ქვემდებარის შებრუნება.",
      "rule": "Selten habe ich so etwas erlebt.",
      "examples": [
        [
          "Kaum hatte er begonnen, wurde er unterbrochen.",
          "ძლივს დაიწყო, რომ შეაწყვეტინეს."
        ],
        [
          "Nie zuvor war die Frage so dringlich gewesen.",
          "მანამდე ეს საკითხი არასდროს ყოფილა ასე აქტუალური."
        ]
      ],
      "questions": [
        {
          "type": "choice",
          "q": "აირჩიე გერმანული წინადადება, რომელიც შეესაბამება თარგმანს: „ძლივს დაიწყო, რომ შეაწყვეტინეს.“",
          "a": [
            "Kaum hatte er begonnen, wurde er unterbrochen.",
            "Nie zuvor war die Frage so dringlich gewesen.",
            "Selten habe ich so etwas erlebt."
          ],
          "correct": 0,
          "why": "შეადარე გერმანული წინადადების აზრი ქართულ თარგმანს."
        },
        {
          "type": "fill",
          "q": "Kaum ___ er begonnen, wurde er unterbrochen.",
          "accepted": [
            "hatte"
          ],
          "correctText": "hatte",
          "why": "გაითვალისწინე თემის წესი და სიტყვის სწორი ფორმა."
        },
        {
          "type": "order",
          "q": "დაალაგე სიტყვები სწორ გერმანულ წინადადებად:",
          "sentence": "Nie zuvor war die Frage so dringlich gewesen.",
          "correctText": "Nie zuvor war die Frage so dringlich gewesen.",
          "why": "დაიცავი სიტყვათა თანმიმდევრობა და პუნქტუაცია."
        },
        {
          "type": "rewrite",
          "q": "თარგმნე გერმანულად: „ძლივს დაიწყო, რომ შეაწყვეტინეს.“",
          "accepted": [
            "Kaum hatte er begonnen, wurde er unterbrochen."
          ],
          "correctText": "Kaum hatte er begonnen, wurde er unterbrochen.",
          "why": "ეს არის ერთი ნიმუშური სწორი ფორმულირება; სხვა სწორი ვარიანტი ავტომატურად შესაძლოა არ ჩაითვალოს."
        }
      ]
    },
    {
      "title": "Prägnante Nominalketten",
      "intro": "დახვეწილ ოფიციალურ ენაში Genitiv-ის ჯაჭვი შეიძლება ზუსტიც იყოს და რთულად აღსაქმელიც; გამოიყენე ზომიერად.",
      "rule": "Die Bewertung der Folgen der Reform bleibt umstritten.",
      "examples": [
        [
          "Die Prüfung der Wirkung der Maßnahme dauert an.",
          "ღონისძიების გავლენის შემოწმება გრძელდება."
        ],
        [
          "Die Darstellung der Ergebnisse der Studie ist klar.",
          "კვლევის შედეგების წარმოდგენა ნათელია."
        ]
      ],
      "questions": [
        {
          "type": "choice",
          "q": "აირჩიე გერმანული წინადადება, რომელიც შეესაბამება თარგმანს: „ღონისძიების გავლენის შემოწმება გრძელდება.“",
          "a": [
            "Die Bewertung der Folgen der Reform bleibt umstritten.",
            "Die Prüfung der Wirkung der Maßnahme dauert an.",
            "Die Darstellung der Ergebnisse der Studie ist klar."
          ],
          "correct": 1,
          "why": "შეადარე გერმანული წინადადების აზრი ქართულ თარგმანს."
        },
        {
          "type": "fill",
          "q": "Die Prüfung der Wirkung der Maßnahme ___ an.",
          "accepted": [
            "dauert"
          ],
          "correctText": "dauert",
          "why": "გაითვალისწინე თემის წესი და სიტყვის სწორი ფორმა."
        },
        {
          "type": "order",
          "q": "დაალაგე სიტყვები სწორ გერმანულ წინადადებად:",
          "sentence": "Die Darstellung der Ergebnisse der Studie ist klar.",
          "correctText": "Die Darstellung der Ergebnisse der Studie ist klar.",
          "why": "დაიცავი სიტყვათა თანმიმდევრობა და პუნქტუაცია."
        },
        {
          "type": "rewrite",
          "q": "თარგმნე გერმანულად: „ღონისძიების გავლენის შემოწმება გრძელდება.“",
          "accepted": [
            "Die Prüfung der Wirkung der Maßnahme dauert an."
          ],
          "correctText": "Die Prüfung der Wirkung der Maßnahme dauert an.",
          "why": "ეს არის ერთი ნიმუშური სწორი ფორმულირება; სხვა სწორი ვარიანტი ავტომატურად შესაძლოა არ ჩაითვალოს."
        }
      ]
    },
    {
      "title": "Korrelative Konnektoren",
      "intro": "nicht nur ... sondern auch და weder ... noch აკავშირებენ პარალელურ სტრუქტურებს.",
      "rule": "Die Änderung betrifft nicht nur Kosten, sondern auch Zeit.",
      "examples": [
        [
          "Die Entscheidung betrifft weder das Budget noch den Zeitplan.",
          "გადაწყვეტილება არც ბიუჯეტს ეხება და არც გრაფიკს."
        ],
        [
          "Nicht nur die Preise, sondern auch die Löhne steigen.",
          "არა მხოლოდ ფასები, არამედ ხელფასებიც იზრდება."
        ]
      ],
      "questions": [
        {
          "type": "choice",
          "q": "აირჩიე გერმანული წინადადება, რომელიც შეესაბამება თარგმანს: „გადაწყვეტილება არც ბიუჯეტს ეხება და არც გრაფიკს.“",
          "a": [
            "Nicht nur die Preise, sondern auch die Löhne steigen.",
            "Die Änderung betrifft nicht nur Kosten, sondern auch Zeit.",
            "Die Entscheidung betrifft weder das Budget noch den Zeitplan."
          ],
          "correct": 2,
          "why": "შეადარე გერმანული წინადადების აზრი ქართულ თარგმანს."
        },
        {
          "type": "fill",
          "q": "Die Entscheidung betrifft weder das Budget ___ den Zeitplan.",
          "accepted": [
            "noch"
          ],
          "correctText": "noch",
          "why": "გაითვალისწინე თემის წესი და სიტყვის სწორი ფორმა."
        },
        {
          "type": "order",
          "q": "დაალაგე სიტყვები სწორ გერმანულ წინადადებად:",
          "sentence": "Nicht nur die Preise, sondern auch die Löhne steigen.",
          "correctText": "Nicht nur die Preise, sondern auch die Löhne steigen.",
          "why": "დაიცავი სიტყვათა თანმიმდევრობა და პუნქტუაცია."
        },
        {
          "type": "rewrite",
          "q": "თარგმნე გერმანულად: „გადაწყვეტილება არც ბიუჯეტს ეხება და არც გრაფიკს.“",
          "accepted": [
            "Die Entscheidung betrifft weder das Budget noch den Zeitplan."
          ],
          "correctText": "Die Entscheidung betrifft weder das Budget noch den Zeitplan.",
          "why": "ეს არის ერთი ნიმუშური სწორი ფორმულირება; სხვა სწორი ვარიანტი ავტომატურად შესაძლოა არ ჩაითვალოს."
        }
      ]
    },
    {
      "title": "Ohne dass als Alternative",
      "intro": "ohne dass საჭიროა მაშინ, როცა განსხვავებული სუბიექტები გვყავს; იგივე სუბიექტზე უფრო მოკლეა ohne ... zu.",
      "rule": "Er ging, ohne dass jemand es bemerkte.",
      "examples": [
        [
          "Sie verließ das Büro, ohne dass es jemand merkte.",
          "მან ოფისი დატოვა ისე, რომ ვერავინ შეამჩნია."
        ],
        [
          "Das Treffen endete, ohne dass eine Einigung erzielt wurde.",
          "შეხვედრა ისე დასრულდა, რომ შეთანხმება ვერ შედგა."
        ]
      ],
      "questions": [
        {
          "type": "choice",
          "q": "აირჩიე გერმანული წინადადება, რომელიც შეესაბამება თარგმანს: „მან ოფისი დატოვა ისე, რომ ვერავინ შეამჩნია.“",
          "a": [
            "Sie verließ das Büro, ohne dass es jemand merkte.",
            "Das Treffen endete, ohne dass eine Einigung erzielt wurde.",
            "Er ging, ohne dass jemand es bemerkte."
          ],
          "correct": 0,
          "why": "შეადარე გერმანული წინადადების აზრი ქართულ თარგმანს."
        },
        {
          "type": "fill",
          "q": "Sie verließ das Büro, ___ dass es jemand merkte.",
          "accepted": [
            "ohne"
          ],
          "correctText": "ohne",
          "why": "გაითვალისწინე თემის წესი და სიტყვის სწორი ფორმა."
        },
        {
          "type": "order",
          "q": "დაალაგე სიტყვები სწორ გერმანულ წინადადებად:",
          "sentence": "Das Treffen endete, ohne dass eine Einigung erzielt wurde.",
          "correctText": "Das Treffen endete, ohne dass eine Einigung erzielt wurde.",
          "why": "დაიცავი სიტყვათა თანმიმდევრობა და პუნქტუაცია."
        },
        {
          "type": "rewrite",
          "q": "თარგმნე გერმანულად: „მან ოფისი დატოვა ისე, რომ ვერავინ შეამჩნია.“",
          "accepted": [
            "Sie verließ das Büro, ohne dass es jemand merkte."
          ],
          "correctText": "Sie verließ das Büro, ohne dass es jemand merkte.",
          "why": "ეს არის ერთი ნიმუშური სწორი ფორმულირება; სხვა სწორი ვარიანტი ავტომატურად შესაძლოა არ ჩაითვალოს."
        }
      ]
    },
    {
      "title": "Als ob und Irrealität",
      "intro": "als ob ხშირად წარმოსახვით შედარებას გამოხატავს. Konjunktiv II აქ ბუნებრივია.",
      "rule": "Er spricht, als ob er alles wüsste.",
      "examples": [
        [
          "Sie tut so, als ob sie nichts gehört hätte.",
          "ის ისე იქცევა, თითქოს არაფერი გაუგონია."
        ],
        [
          "Er sah aus, als ob er krank wäre.",
          "ის ისე გამოიყურებოდა, თითქოს ავად ყოფილიყო."
        ]
      ],
      "questions": [
        {
          "type": "choice",
          "q": "აირჩიე გერმანული წინადადება, რომელიც შეესაბამება თარგმანს: „ის ისე იქცევა, თითქოს არაფერი გაუგონია.“",
          "a": [
            "Er spricht, als ob er alles wüsste.",
            "Sie tut so, als ob sie nichts gehört hätte.",
            "Er sah aus, als ob er krank wäre."
          ],
          "correct": 1,
          "why": "შეადარე გერმანული წინადადების აზრი ქართულ თარგმანს."
        },
        {
          "type": "fill",
          "q": "Sie tut so, als ___ sie nichts gehört hätte.",
          "accepted": [
            "ob"
          ],
          "correctText": "ob",
          "why": "გაითვალისწინე თემის წესი და სიტყვის სწორი ფორმა."
        },
        {
          "type": "order",
          "q": "დაალაგე სიტყვები სწორ გერმანულ წინადადებად:",
          "sentence": "Er sah aus, als ob er krank wäre.",
          "correctText": "Er sah aus, als ob er krank wäre.",
          "why": "დაიცავი სიტყვათა თანმიმდევრობა და პუნქტუაცია."
        },
        {
          "type": "rewrite",
          "q": "თარგმნე გერმანულად: „ის ისე იქცევა, თითქოს არაფერი გაუგონია.“",
          "accepted": [
            "Sie tut so, als ob sie nichts gehört hätte."
          ],
          "correctText": "Sie tut so, als ob sie nichts gehört hätte.",
          "why": "ეს არის ერთი ნიმუშური სწორი ფორმულირება; სხვა სწორი ვარიანტი ავტომატურად შესაძლოა არ ჩაითვალოს."
        }
      ]
    },
    {
      "title": "Ausgeprägte Registerwechsel",
      "intro": "ოფიციალური და სასაუბრო სტილი განსხვავდება ზმნების, წინდებულებისა და სინტაქსის არჩევით.",
      "rule": "Wir bitten um eine zeitnahe Rückmeldung.",
      "examples": [
        [
          "Wir ersuchen Sie um eine schriftliche Stellungnahme.",
          "გთხოვთ, წერილობითი პოზიცია მოგვაწოდოთ."
        ],
        [
          "Bitte sagen Sie uns bald Bescheid.",
          "გთხოვთ, მალე გვაცნობოთ."
        ]
      ],
      "questions": [
        {
          "type": "choice",
          "q": "აირჩიე გერმანული წინადადება, რომელიც შეესაბამება თარგმანს: „გთხოვთ, წერილობითი პოზიცია მოგვაწოდოთ.“",
          "a": [
            "Bitte sagen Sie uns bald Bescheid.",
            "Wir bitten um eine zeitnahe Rückmeldung.",
            "Wir ersuchen Sie um eine schriftliche Stellungnahme."
          ],
          "correct": 2,
          "why": "შეადარე გერმანული წინადადების აზრი ქართულ თარგმანს."
        },
        {
          "type": "fill",
          "q": "Wir ersuchen Sie ___ eine schriftliche Stellungnahme.",
          "accepted": [
            "um"
          ],
          "correctText": "um",
          "why": "გაითვალისწინე თემის წესი და სიტყვის სწორი ფორმა."
        },
        {
          "type": "order",
          "q": "დაალაგე სიტყვები სწორ გერმანულ წინადადებად:",
          "sentence": "Bitte sagen Sie uns bald Bescheid.",
          "correctText": "Bitte sagen Sie uns bald Bescheid.",
          "why": "დაიცავი სიტყვათა თანმიმდევრობა და პუნქტუაცია."
        },
        {
          "type": "rewrite",
          "q": "თარგმნე გერმანულად: „გთხოვთ, წერილობითი პოზიცია მოგვაწოდოთ.“",
          "accepted": [
            "Wir ersuchen Sie um eine schriftliche Stellungnahme."
          ],
          "correctText": "Wir ersuchen Sie um eine schriftliche Stellungnahme.",
          "why": "ეს არის ერთი ნიმუშური სწორი ფორმულირება; სხვა სწორი ვარიანტი ავტომატურად შესაძლოა არ ჩაითვალოს."
        }
      ]
    },
    {
      "title": "Feste Wendungen in der Argumentation",
      "intro": "ფორმულური გამოთქმები არგუმენტს ამაგრებს, თუმცა სიზუსტე კონტექსტზეა დამოკიდებული.",
      "rule": "Es liegt auf der Hand, dass wir handeln müssen.",
      "examples": [
        [
          "Es steht außer Frage, dass die Lage komplex ist.",
          "ეჭვგარეშეა, რომ ვითარება რთულია."
        ],
        [
          "Es bleibt abzuwarten, ob sich die Prognose bestätigt.",
          "ჯერ უნდა ვნახოთ, გამართლდება თუ არა პროგნოზი."
        ]
      ],
      "questions": [
        {
          "type": "choice",
          "q": "აირჩიე გერმანული წინადადება, რომელიც შეესაბამება თარგმანს: „ეჭვგარეშეა, რომ ვითარება რთულია.“",
          "a": [
            "Es steht außer Frage, dass die Lage komplex ist.",
            "Es bleibt abzuwarten, ob sich die Prognose bestätigt.",
            "Es liegt auf der Hand, dass wir handeln müssen."
          ],
          "correct": 0,
          "why": "შეადარე გერმანული წინადადების აზრი ქართულ თარგმანს."
        },
        {
          "type": "fill",
          "q": "Es steht außer Frage, ___ die Lage komplex ist.",
          "accepted": [
            "dass"
          ],
          "correctText": "dass",
          "why": "გაითვალისწინე თემის წესი და სიტყვის სწორი ფორმა."
        },
        {
          "type": "order",
          "q": "დაალაგე სიტყვები სწორ გერმანულ წინადადებად:",
          "sentence": "Es bleibt abzuwarten, ob sich die Prognose bestätigt.",
          "correctText": "Es bleibt abzuwarten, ob sich die Prognose bestätigt.",
          "why": "დაიცავი სიტყვათა თანმიმდევრობა და პუნქტუაცია."
        },
        {
          "type": "rewrite",
          "q": "თარგმნე გერმანულად: „ეჭვგარეშეა, რომ ვითარება რთულია.“",
          "accepted": [
            "Es steht außer Frage, dass die Lage komplex ist."
          ],
          "correctText": "Es steht außer Frage, dass die Lage komplex ist.",
          "why": "ეს არის ერთი ნიმუშური სწორი ფორმულირება; სხვა სწორი ვარიანტი ავტომატურად შესაძლოა არ ჩაითვალოს."
        }
      ]
    },
    {
      "title": "Vorsichtige Schlussfolgerungen",
      "intro": "C2 მსჯელობა ზოგჯერ შეგნებულად ზღუდავს დასკვნის ძალას: nicht zwingend, soweit ersichtlich.",
      "rule": "Das bedeutet nicht zwingend, dass die Annahme falsch ist.",
      "examples": [
        [
          "Soweit ersichtlich, liegen noch keine Belege vor.",
          "როგორც ჩანს, მტკიცებულებები ჯერ არ მოიპოვება."
        ],
        [
          "Eine eindeutige Antwort lässt sich daraus nicht ableiten.",
          "აქედან ცალსახა პასუხის გამოტანა არ შეიძლება."
        ]
      ],
      "questions": [
        {
          "type": "choice",
          "q": "აირჩიე გერმანული წინადადება, რომელიც შეესაბამება თარგმანს: „როგორც ჩანს, მტკიცებულებები ჯერ არ მოიპოვება.“",
          "a": [
            "Das bedeutet nicht zwingend, dass die Annahme falsch ist.",
            "Soweit ersichtlich, liegen noch keine Belege vor.",
            "Eine eindeutige Antwort lässt sich daraus nicht ableiten."
          ],
          "correct": 1,
          "why": "შეადარე გერმანული წინადადების აზრი ქართულ თარგმანს."
        },
        {
          "type": "fill",
          "q": "Soweit ___, liegen noch keine Belege vor.",
          "accepted": [
            "ersichtlich"
          ],
          "correctText": "ersichtlich",
          "why": "გაითვალისწინე თემის წესი და სიტყვის სწორი ფორმა."
        },
        {
          "type": "order",
          "q": "დაალაგე სიტყვები სწორ გერმანულ წინადადებად:",
          "sentence": "Eine eindeutige Antwort lässt sich daraus nicht ableiten.",
          "correctText": "Eine eindeutige Antwort lässt sich daraus nicht ableiten.",
          "why": "დაიცავი სიტყვათა თანმიმდევრობა და პუნქტუაცია."
        },
        {
          "type": "rewrite",
          "q": "თარგმნე გერმანულად: „როგორც ჩანს, მტკიცებულებები ჯერ არ მოიპოვება.“",
          "accepted": [
            "Soweit ersichtlich, liegen noch keine Belege vor."
          ],
          "correctText": "Soweit ersichtlich, liegen noch keine Belege vor.",
          "why": "ეს არის ერთი ნიმუშური სწორი ფორმულირება; სხვა სწორი ვარიანტი ავტომატურად შესაძლოა არ ჩაითვალოს."
        }
      ]
    },
    {
      "title": "Komplexe Bezugnahmen",
      "intro": "diesbezüglich, dahingehend და insofern ტექსტში წინამდებარე აზრზე ზუსტ მიმართებას ქმნის.",
      "rule": "Diesbezüglich liegen uns keine Informationen vor.",
      "examples": [
        [
          "Insofern ist Ihre Kritik nachvollziehbar.",
          "ამ თვალსაზრისით თქვენი კრიტიკა გასაგებია."
        ],
        [
          "Dahingehend besteht noch Klärungsbedarf.",
          "ამ მხრივ განმარტება ჯერ კიდევ საჭიროა."
        ]
      ],
      "questions": [
        {
          "type": "choice",
          "q": "აირჩიე გერმანული წინადადება, რომელიც შეესაბამება თარგმანს: „ამ თვალსაზრისით თქვენი კრიტიკა გასაგებია.“",
          "a": [
            "Dahingehend besteht noch Klärungsbedarf.",
            "Diesbezüglich liegen uns keine Informationen vor.",
            "Insofern ist Ihre Kritik nachvollziehbar."
          ],
          "correct": 2,
          "why": "შეადარე გერმანული წინადადების აზრი ქართულ თარგმანს."
        },
        {
          "type": "fill",
          "q": "___ ist Ihre Kritik nachvollziehbar.",
          "accepted": [
            "Insofern"
          ],
          "correctText": "Insofern",
          "why": "გაითვალისწინე თემის წესი და სიტყვის სწორი ფორმა."
        },
        {
          "type": "order",
          "q": "დაალაგე სიტყვები სწორ გერმანულ წინადადებად:",
          "sentence": "Dahingehend besteht noch Klärungsbedarf.",
          "correctText": "Dahingehend besteht noch Klärungsbedarf.",
          "why": "დაიცავი სიტყვათა თანმიმდევრობა და პუნქტუაცია."
        },
        {
          "type": "rewrite",
          "q": "თარგმნე გერმანულად: „ამ თვალსაზრისით თქვენი კრიტიკა გასაგებია.“",
          "accepted": [
            "Insofern ist Ihre Kritik nachvollziehbar."
          ],
          "correctText": "Insofern ist Ihre Kritik nachvollziehbar.",
          "why": "ეს არის ერთი ნიმუშური სწორი ფორმულირება; სხვა სწორი ვარიანტი ავტომატურად შესაძლოა არ ჩაითვალოს."
        }
      ]
    },
    {
      "title": "Präzise Einschränkungen",
      "intro": "sofern, vorausgesetzt dass და es sei denn განსხვავებული პირობებით ზღუდავენ დებულებას.",
      "rule": "Wir fahren morgen, sofern das Wetter mitspielt.",
      "examples": [
        [
          "Die Regel gilt, sofern nichts anderes vereinbart wurde.",
          "წესი მოქმედებს, თუ სხვაგვარად არ შეთანხმებულან."
        ],
        [
          "Wir kommen, es sei denn, der Zug fällt aus.",
          "მოვალთ, თუ მატარებელი არ გაუქმდა."
        ]
      ],
      "questions": [
        {
          "type": "choice",
          "q": "აირჩიე გერმანული წინადადება, რომელიც შეესაბამება თარგმანს: „წესი მოქმედებს, თუ სხვაგვარად არ შეთანხმებულან.“",
          "a": [
            "Die Regel gilt, sofern nichts anderes vereinbart wurde.",
            "Wir kommen, es sei denn, der Zug fällt aus.",
            "Wir fahren morgen, sofern das Wetter mitspielt."
          ],
          "correct": 0,
          "why": "შეადარე გერმანული წინადადების აზრი ქართულ თარგმანს."
        },
        {
          "type": "fill",
          "q": "Die Regel gilt, ___ nichts anderes vereinbart wurde.",
          "accepted": [
            "sofern"
          ],
          "correctText": "sofern",
          "why": "გაითვალისწინე თემის წესი და სიტყვის სწორი ფორმა."
        },
        {
          "type": "order",
          "q": "დაალაგე სიტყვები სწორ გერმანულ წინადადებად:",
          "sentence": "Wir kommen, es sei denn, der Zug fällt aus.",
          "correctText": "Wir kommen, es sei denn, der Zug fällt aus.",
          "why": "დაიცავი სიტყვათა თანმიმდევრობა და პუნქტუაცია."
        },
        {
          "type": "rewrite",
          "q": "თარგმნე გერმანულად: „წესი მოქმედებს, თუ სხვაგვარად არ შეთანხმებულან.“",
          "accepted": [
            "Die Regel gilt, sofern nichts anderes vereinbart wurde."
          ],
          "correctText": "Die Regel gilt, sofern nichts anderes vereinbart wurde.",
          "why": "ეს არის ერთი ნიმუშური სწორი ფორმულირება; სხვა სწორი ვარიანტი ავტომატურად შესაძლოა არ ჩაითვალოს."
        }
      ]
    }
  ]
};
export const advancedGrammarCatalog=Object.freeze(Object.fromEntries(Object.entries(grammarData).map(([level,units])=>[level,Object.freeze(units.map((unit,i)=>({...unit,number:i+1})))])));
export function advancedGrammar(level,number){
 const list=advancedGrammarCatalog[level];if(!list)return null;
 const index=Number(number)-1;if(!Number.isInteger(index)||index<0)return null;
 const unit=list[index%list.length];return unit?{...unit,isRevision:index>=list.length}:null;
}
