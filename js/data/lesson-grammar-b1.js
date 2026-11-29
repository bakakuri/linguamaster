/* LinguaOS V14.9 — editorial B1 grammar, authored separately from the user JSON. */
const units=[
  {
    "title": "დათმობა: obwohl",
    "intro": "obwohl უკავშირებს ფაქტს და შედეგს, რომელიც მის მიუხედავად ხდება. დამოკიდებულ ნაწილში პირიანი ზმნა ბოლოში დგას.",
    "rule": "Obwohl es regnet, gehen wir spazieren.",
    "examples": [
      [
        "Obwohl ich müde bin, lerne ich weiter.",
        "მიუხედავად დაღლისა, სწავლას ვაგრძელებ."
      ],
      [
        "Wir gehen raus, obwohl es kalt ist.",
        "გარეთ გავდივართ, მიუხედავად სიცივისა."
      ],
      [
        "Obwohl er wenig Zeit hat, hilft er uns.",
        "ცოტა დროის მიუხედავად, ის გვეხმარება."
      ]
    ],
    "questions": [
      {
        "type": "choice",
        "q": "Obwohl es regnet, ___ wir spazieren.",
        "a": [
          "geht",
          "gehen",
          "ging"
        ],
        "correct": 1,
        "why": "obwohl-ის ნაწილში ზმნა ბოლოში გადადის."
      },
      {
        "type": "fill",
        "q": "Obwohl ich müde ___, arbeite ich.",
        "accepted": [
          "bin"
        ],
        "correctText": "bin",
        "why": "obwohl-ის ნაწილში ზმნა ბოლოში გადადის."
      },
      {
        "type": "order",
        "q": "დაალაგე სიტყვები სწორ წინადადებად:",
        "sentence": "Obwohl es kalt ist, gehen wir hinaus.",
        "correctText": "Obwohl es kalt ist, gehen wir hinaus.",
        "why": "დამოკიდებულ ნაწილში ist ბოლო ადგილზეა."
      },
      {
        "type": "rewrite",
        "q": "შეაერთე obwohl-ით: Es regnet. Wir gehen spazieren.",
        "accepted": [
          "Obwohl es regnet, gehen wir spazieren."
        ],
        "correctText": "Obwohl es regnet, gehen wir spazieren.",
        "why": "მთავარ ნაწილში werden არ გვჭირდება: gehen wir."
      }
    ]
  },
  {
    "title": "შედეგი: deshalb და trotzdem",
    "intro": "deshalb აღნიშნავს მიზეზის შედეგს, trotzdem კი წინააღმდეგობის მიუხედავად მოქმედებას. ორივე მთავარი წინადადების დასაწყისში შესაძლებელია და შემდეგ ზმნა მოდის.",
    "rule": "Es regnet. Trotzdem gehen wir raus.",
    "examples": [
      [
        "Ich bin krank. Deshalb bleibe ich zu Hause.",
        "ავად ვარ. ამიტომ სახლში ვრჩები."
      ],
      [
        "Sie hat wenig Zeit. Trotzdem kommt sie.",
        "ცოტა დრო აქვს, მაგრამ მაინც მოდის."
      ],
      [
        "Der Zug ist spät. Deshalb warten wir.",
        "მატარებელი აგვიანებს. ამიტომ ველოდებით."
      ]
    ],
    "questions": [
      {
        "type": "choice",
        "q": "Es regnet. ___ gehen wir spazieren.",
        "a": [
          "Deshalb",
          "Trotzdem",
          "Weil"
        ],
        "correct": 1,
        "why": "deshalb-ის შემდეგ ზმნა მეორე პოზიციაზეა."
      },
      {
        "type": "fill",
        "q": "Ich habe Hunger. ___ esse ich etwas.",
        "accepted": [
          "Deshalb"
        ],
        "correctText": "Deshalb",
        "why": "deshalb-ის შემდეგ ზმნა მეორე პოზიციაზეა."
      },
      {
        "type": "order",
        "q": "დაალაგე სიტყვები სწორ წინადადებად:",
        "sentence": "Trotzdem geht er zur Arbeit.",
        "correctText": "Trotzdem geht er zur Arbeit.",
        "why": "Trotzdem-ის შემდეგ მაშინვე მოდის geht."
      },
      {
        "type": "rewrite",
        "q": "შეაერთე deshalb-ით: Ich bin müde. Ich gehe früh ins Bett.",
        "accepted": [
          "Ich bin müde. Deshalb gehe ich früh ins Bett."
        ],
        "correctText": "Ich bin müde. Deshalb gehe ich früh ins Bett.",
        "why": "deshalb-ით დაწყებულ ნაწილში ზმნა მეორე ადგილზეა."
      }
    ]
  },
  {
    "title": "მიზანი: um ... zu / damit",
    "intro": "ერთი და იგივე მოქმედისას მიზანი შეიძლება გამოიხატოს um ... zu-თი; განსხვავებული მოქმედისას გამოიყენე damit + პირიანი ზმნა.",
    "rule": "Ich lerne Deutsch, um in Deutschland zu arbeiten.",
    "examples": [
      [
        "Ich spare Geld, um ein Fahrrad zu kaufen.",
        "ფულს ვზოგავ ველოსიპედის შესაძენად."
      ],
      [
        "Ich helfe dir, damit du fertig wirst.",
        "გეხმარები, რომ შენ დაასრულო."
      ],
      [
        "Sie fährt früh los, um pünktlich zu sein.",
        "ადრე გადის, რომ დროზე იყოს."
      ]
    ],
    "questions": [
      {
        "type": "choice",
        "q": "Ich lerne viel, ___ die Prüfung zu bestehen.",
        "a": [
          "weil",
          "um",
          "damit"
        ],
        "correct": 1,
        "why": "um ... zu + ინფინიტივი."
      },
      {
        "type": "fill",
        "q": "Ich lerne Deutsch, um besser sprechen ___ können.",
        "accepted": [
          "zu"
        ],
        "correctText": "zu",
        "why": "um ... zu + ინფინიტივი."
      },
      {
        "type": "order",
        "q": "დაალაგე სიტყვები სწორ წინადადებად:",
        "sentence": "Ich lerne, um die Prüfung zu bestehen.",
        "correctText": "Ich lerne, um die Prüfung zu bestehen.",
        "why": "ზმნის ინფინიტივი ბოლოშია."
      },
      {
        "type": "rewrite",
        "q": "შეაერთე um ... zu-თი: Ich spare Geld. Ich möchte ein Auto kaufen.",
        "accepted": [
          "Ich spare Geld, um ein Auto zu kaufen."
        ],
        "correctText": "Ich spare Geld, um ein Auto zu kaufen.",
        "why": "ერთი მოქმედია: გამოიყენე um ... zu."
      }
    ]
  },
  {
    "title": "სურვილები: Konjunktiv II",
    "intro": "არარეალური სურვილები და მდგომარეობები გამოხატე hätte, wäre და würde-თი.",
    "rule": "Wenn ich mehr Zeit hätte, würde ich reisen.",
    "examples": [
      [
        "Ich hätte gern mehr Freizeit.",
        "მეტი თავისუფალი დრო მინდოდა."
      ],
      [
        "Wenn ich reich wäre, würde ich reisen.",
        "მდიდარი რომ ვიყო, ვიმოგზაურებდი."
      ],
      [
        "Ich würde gern in Berlin leben.",
        "სიამოვნებით ვიცხოვრებდი ბერლინში."
      ]
    ],
    "questions": [
      {
        "type": "choice",
        "q": "Wenn ich mehr Zeit ___, würde ich lernen.",
        "a": [
          "habe",
          "hätte",
          "hatte"
        ],
        "correct": 1,
        "why": "სურვილისთვის haben-ის Konjunktiv II არის hätte."
      },
      {
        "type": "fill",
        "q": "Ich ___ gern ein neues Fahrrad.",
        "accepted": [
          "hätte"
        ],
        "correctText": "hätte",
        "why": "სურვილისთვის haben-ის Konjunktiv II არის hätte."
      },
      {
        "type": "order",
        "q": "დაალაგე სიტყვები სწორ წინადადებად:",
        "sentence": "Wenn ich Zeit hätte, würde ich dich besuchen.",
        "correctText": "Wenn ich Zeit hätte, würde ich dich besuchen.",
        "why": "Wenn-ნაწილში hätte ბოლოშია."
      },
      {
        "type": "rewrite",
        "q": "გადაიყვანე სურვილად: Ich habe keine Zeit. Ich möchte reisen.",
        "accepted": [
          "Wenn ich Zeit hätte, würde ich reisen."
        ],
        "correctText": "Wenn ich Zeit hätte, würde ich reisen.",
        "why": "არარეალური პირობისთვის hätte და würde გამოიყენება."
      }
    ]
  },
  {
    "title": "თავაზიანი თხოვნები",
    "intro": "კონიუნქტივის ფორმები könnten, würden და möchten თხოვნას რბილ და თავაზიან ტონს აძლევს.",
    "rule": "Könnten Sie mir bitte helfen?",
    "examples": [
      [
        "Könnten Sie das wiederholen?",
        "შეგიძლიათ ეს გაიმეოროთ?"
      ],
      [
        "Würdest du das Fenster öffnen?",
        "ფანჯარას გააღებდი?"
      ],
      [
        "Ich möchte einen Tee bestellen.",
        "მინდა ჩაი შევუკვეთო."
      ]
    ],
    "questions": [
      {
        "type": "choice",
        "q": "___ Sie mir bitte helfen?",
        "a": [
          "Könnten",
          "Können müssen",
          "Hätten"
        ],
        "correct": 0,
        "why": "du-ს თავაზიანი ფორმაა könntest."
      },
      {
        "type": "fill",
        "q": "___ du bitte leiser sprechen?",
        "accepted": [
          "Könntest"
        ],
        "correctText": "Könntest",
        "why": "du-ს თავაზიანი ფორმაა könntest."
      },
      {
        "type": "order",
        "q": "დაალაგე სიტყვები სწორ წინადადებად:",
        "sentence": "Könnten Sie mir das bitte erklären?",
        "correctText": "Könnten Sie mir das bitte erklären?",
        "why": "კითხვაში ზმნა პირველ ადგილზეა."
      },
      {
        "type": "rewrite",
        "q": "გადაიყვანე თავაზიან თხოვნად: Helfen Sie mir bitte.",
        "accepted": [
          "Könnten Sie mir bitte helfen?"
        ],
        "correctText": "Könnten Sie mir bitte helfen?",
        "why": "გამოიყენე könnten Sie ...?"
      }
    ]
  },
  {
    "title": "მიმართებითი წინადადება: Nominativ",
    "intro": "der, die, das მიმართებით წინადადებაში ეთანხმება წინამდებარე არსებითი სახელის სქესსა და რიცხვს; მთავარ ზმნას დამოკიდებულ ნაწილში ბოლო ადგილი აქვს.",
    "rule": "Das ist der Mann, der nebenan wohnt.",
    "examples": [
      [
        "Das ist die Frau, die hier arbeitet.",
        "ეს ის ქალია, რომელიც აქ მუშაობს."
      ],
      [
        "Ich kenne das Kind, das dort spielt.",
        "ვიცნობ ბავშვს, რომელიც იქ თამაშობს."
      ],
      [
        "Die Leute, die hier wohnen, sind nett.",
        "აქ მცხოვრები ადამიანები კეთილები არიან."
      ]
    ],
    "questions": [
      {
        "type": "choice",
        "q": "Das ist die Frau, ___ hier arbeitet.",
        "a": [
          "der",
          "die",
          "das"
        ],
        "correct": 1,
        "why": "der Mann მიმართებით ნაწილში Nominativ-ია: der."
      },
      {
        "type": "fill",
        "q": "Ich kenne den Mann, ___ dort wohnt.",
        "accepted": [
          "der"
        ],
        "correctText": "der",
        "why": "der Mann მიმართებით ნაწილში Nominativ-ია: der."
      },
      {
        "type": "order",
        "q": "დაალაგე სიტყვები სწორ წინადადებად:",
        "sentence": "Das ist das Kind, das draußen spielt.",
        "correctText": "Das ist das Kind, das draußen spielt.",
        "why": "das Kind → das."
      },
      {
        "type": "rewrite",
        "q": "შეაერთე: Das ist der Mann. Er wohnt nebenan.",
        "accepted": [
          "Das ist der Mann, der nebenan wohnt."
        ],
        "correctText": "Das ist der Mann, der nebenan wohnt.",
        "why": "der არსებითი სახელის სქესსა და როლს ეთანხმება."
      }
    ]
  },
  {
    "title": "მიმართებითი ნაცვალსახელი: Akkusativ და Dativ",
    "intro": "მიმართებითი ნაცვალსახელის ბრუნვას განსაზღვრავს მისი როლი დამოკიდებულ წინადადებაში: sehen → Akkusativ; helfen → Dativ.",
    "rule": "Der Mann, den ich sehe, ist mein Lehrer.",
    "examples": [
      [
        "Das ist die Frau, der ich helfe.",
        "ეს ის ქალია, რომელსაც ვეხმარები."
      ],
      [
        "Der Freund, den ich besuche, wohnt in Köln.",
        "მეგობარი, რომელსაც ვსტუმრობ, კიოლნში ცხოვრობს."
      ],
      [
        "Das ist das Buch, das ich lese.",
        "ეს წიგნია, რომელსაც ვკითხულობ."
      ]
    ],
    "questions": [
      {
        "type": "choice",
        "q": "Der Mann, ___ ich sehe, ist nett.",
        "a": [
          "der",
          "den",
          "dem"
        ],
        "correct": 1,
        "why": "helfen მოითხოვს Dativ-ს: der Frau."
      },
      {
        "type": "fill",
        "q": "Die Frau, ___ ich helfe, ist hier.",
        "accepted": [
          "der"
        ],
        "correctText": "der",
        "why": "helfen მოითხოვს Dativ-ს: der Frau."
      },
      {
        "type": "order",
        "q": "დაალაგე სიტყვები სწორ წინადადებად:",
        "sentence": "Ich kenne den Mann, den du suchst.",
        "correctText": "Ich kenne den Mann, den du suchst.",
        "why": "suchen მოითხოვს Akkusativ-ს: den."
      },
      {
        "type": "rewrite",
        "q": "შეაერთე: Das ist der Freund. Ich besuche ihn.",
        "accepted": [
          "Das ist der Freund, den ich besuche."
        ],
        "correctText": "Das ist der Freund, den ich besuche.",
        "why": "Akkusativ მამრობითი: den."
      }
    ]
  },
  {
    "title": "Passiv Präsens",
    "intro": "მოქმედების გასათვალსაჩინოებლად, როცა შემსრულებელი არაა მთავარი, გამოიყენე werden-ის აწმყო + Partizip II.",
    "rule": "Die Tür wird geöffnet.",
    "examples": [
      [
        "Die Pakete werden geliefert.",
        "ამანათებს აწვდიან."
      ],
      [
        "Der Brief wird geschrieben.",
        "წერილი იწერება."
      ],
      [
        "Das Essen wird vorbereitet.",
        "საჭმელი მზადდება."
      ]
    ],
    "questions": [
      {
        "type": "choice",
        "q": "Die Pakete ___ heute geliefert.",
        "a": [
          "wird",
          "werden",
          "wurden"
        ],
        "correct": 1,
        "why": "Präsens Passiv = wird + Partizip II."
      },
      {
        "type": "fill",
        "q": "Der Brief ___ geschrieben.",
        "accepted": [
          "wird"
        ],
        "correctText": "wird",
        "why": "Präsens Passiv = wird + Partizip II."
      },
      {
        "type": "order",
        "q": "დაალაგე სიტყვები სწორ წინადადებად:",
        "sentence": "Heute wird das Essen gekocht.",
        "correctText": "Heute wird das Essen gekocht.",
        "why": "werden-ის ფორმა მეორე ადგილზეა."
      },
      {
        "type": "rewrite",
        "q": "გადაიყვანე Passiv-ში: Man öffnet die Tür.",
        "accepted": [
          "Die Tür wird geöffnet."
        ],
        "correctText": "Die Tür wird geöffnet.",
        "why": "ობიექტი ხდება ქმედების მიმღები."
      }
    ]
  },
  {
    "title": "Passiv Präteritum",
    "intro": "წარსულში მომხდარი პასიური მოქმედება გამოხატე wurde/wurden + Partizip II-თი.",
    "rule": "Die Straße wurde repariert.",
    "examples": [
      [
        "Die Fenster wurden gestern geputzt.",
        "ფანჯრები გუშინ გაწმინდეს."
      ],
      [
        "Das Haus wurde 1980 gebaut.",
        "სახლი 1980 წელს აშენდა."
      ],
      [
        "Der Bericht wurde veröffentlicht.",
        "ანგარიში გამოქვეყნდა."
      ]
    ],
    "questions": [
      {
        "type": "choice",
        "q": "Die Tür ___ gestern geöffnet.",
        "a": [
          "wird",
          "wurde",
          "werden"
        ],
        "correct": 1,
        "why": "Präteritum Passiv მრავლობითშია wurden."
      },
      {
        "type": "fill",
        "q": "Die Häuser ___ renoviert.",
        "accepted": [
          "wurden"
        ],
        "correctText": "wurden",
        "why": "Präteritum Passiv მრავლობითშია wurden."
      },
      {
        "type": "order",
        "q": "დაალაგე სიტყვები სწორ წინადადებად:",
        "sentence": "Gestern wurde der Brief verschickt.",
        "correctText": "Gestern wurde der Brief verschickt.",
        "why": "wurde + Partizip II, ზმნა მეორე ადგილზეა."
      },
      {
        "type": "rewrite",
        "q": "გადაიყვანე Passiv Präteritum-ში: Man baute das Haus.",
        "accepted": [
          "Das Haus wurde gebaut."
        ],
        "correctText": "Das Haus wurde gebaut.",
        "why": "Präteritum Passiv გამოიყენებს wurde-ს."
      }
    ]
  },
  {
    "title": "Plusquamperfekt",
    "intro": "ერთი წარსული მოქმედება მეორეზე ადრე რომ მოხდა, გამოიყენე hatte/war + Partizip II.",
    "rule": "Ich hatte schon gegessen, bevor sie kam.",
    "examples": [
      [
        "Als ich ankam, war der Zug abgefahren.",
        "როცა მივედი, მატარებელი უკვე წასული იყო."
      ],
      [
        "Er hatte seine Arbeit beendet.",
        "მას სამუშაო უკვე დასრულებული ჰქონდა."
      ],
      [
        "Wir waren früh aufgestanden.",
        "ჩვენ ადრე ავდექით."
      ]
    ],
    "questions": [
      {
        "type": "choice",
        "q": "Er ___ schon gegessen, als ich ankam.",
        "a": [
          "hat",
          "hatte",
          "war"
        ],
        "correct": 1,
        "why": "ankommen-ს Plusquamperfekt-ში war/sein აქვს."
      },
      {
        "type": "fill",
        "q": "Wir ___ schon angekommen.",
        "accepted": [
          "waren"
        ],
        "correctText": "waren",
        "why": "ankommen-ს Plusquamperfekt-ში war/sein აქვს."
      },
      {
        "type": "order",
        "q": "დაალაგე სიტყვები სწორ წინადადებად:",
        "sentence": "Ich hatte schon gefrühstückt, bevor du kamst.",
        "correctText": "Ich hatte schon gefrühstückt, bevor du kamst.",
        "why": "hatte + Partizip II."
      },
      {
        "type": "rewrite",
        "q": "გადაიყვანე Plusquamperfekt-ში: Ich habe schon gegessen.",
        "accepted": [
          "Ich hatte schon gegessen."
        ],
        "correctText": "Ich hatte schon gegessen.",
        "why": "habe → hatte, Partizip II რჩება."
      }
    ]
  },
  {
    "title": "Präteritum თხრობაში",
    "intro": "Präteritum წერილობითი თხრობისთვის გავრცელებულია. ძლიერი ზმნების ფორმები ცალკე დასამახსოვრებელია.",
    "rule": "Gestern ging ich ins Kino.",
    "examples": [
      [
        "Früher wohnte er in Hamburg.",
        "ადრე ის ჰამბურგში ცხოვრობდა."
      ],
      [
        "Sie sah einen alten Freund.",
        "მან ძველი მეგობარი დაინახა."
      ],
      [
        "Wir waren gestern zu Hause.",
        "გუშინ სახლში ვიყავით."
      ]
    ],
    "questions": [
      {
        "type": "choice",
        "q": "Gestern ___ ich nach Hause.",
        "a": [
          "gehe",
          "ging",
          "gegangen"
        ],
        "correct": 1,
        "why": "wohnen-ის Präteritum მრავლობითია wohnten."
      },
      {
        "type": "fill",
        "q": "Früher ___ wir in Berlin.",
        "accepted": [
          "wohnten"
        ],
        "correctText": "wohnten",
        "why": "wohnen-ის Präteritum მრავლობითია wohnten."
      },
      {
        "type": "order",
        "q": "დაალაგე სიტყვები სწორ წინადადებად:",
        "sentence": "Gestern ging sie zum Arzt.",
        "correctText": "Gestern ging sie zum Arzt.",
        "why": "gehen-ის Präteritum ფორმა ging."
      },
      {
        "type": "rewrite",
        "q": "გადაიყვანე Präteritum-ში: Ich bin gestern zu Hause.",
        "accepted": [
          "Ich war gestern zu Hause."
        ],
        "correctText": "Ich war gestern zu Hause.",
        "why": "sein-ის Präteritum: ich war."
      }
    ]
  },
  {
    "title": "შემდგომობა: nachdem / bevor",
    "intro": "nachdem-ის შემდეგ წინაპირობა უკვე შესრულებულია, bevor კი მომდევნო მოქმედებამდე მომენტს აღწერს.",
    "rule": "Nachdem ich gegessen hatte, ging ich hinaus.",
    "examples": [
      [
        "Bevor ich schlafe, lese ich ein Buch.",
        "დაძინებამდე წიგნს ვკითხულობ."
      ],
      [
        "Nachdem sie angekommen war, rief sie an.",
        "ჩამოსვლის შემდეგ დარეკა."
      ],
      [
        "Bevor du gehst, ruf mich an.",
        "წასვლამდე დამირეკე."
      ]
    ],
    "questions": [
      {
        "type": "choice",
        "q": "___ sie angekommen war, rief sie an.",
        "a": [
          "Bevor",
          "Nachdem",
          "Obwohl"
        ],
        "correct": 1,
        "why": "bevor — სანამ მოქმედება მოხდება."
      },
      {
        "type": "fill",
        "q": "___ ich gehe, rufe ich dich an.",
        "accepted": [
          "Bevor"
        ],
        "correctText": "Bevor",
        "why": "bevor — სანამ მოქმედება მოხდება."
      },
      {
        "type": "order",
        "q": "დაალაგე სიტყვები სწორ წინადადებად:",
        "sentence": "Nachdem ich gegessen hatte, ging ich hinaus.",
        "correctText": "Nachdem ich gegessen hatte, ging ich hinaus.",
        "why": "ადრინდელი წარსული მოქმედებისთვის Plusquamperfekt."
      },
      {
        "type": "rewrite",
        "q": "შეაერთე nachdem-ით: Ich hatte gegessen. Dann ging ich hinaus.",
        "accepted": [
          "Nachdem ich gegessen hatte, ging ich hinaus."
        ],
        "correctText": "Nachdem ich gegessen hatte, ging ich hinaus.",
        "why": "nachdem-ნაწილში hatte ბოლოშია."
      }
    ]
  },
  {
    "title": "ერთდროულობა: während / seitdem",
    "intro": "während აღნიშნავს პარალელურ მოქმედებას, seitdem კი წარსულში დაწყებულ და დღემდე მიმდინარე მდგომარეობას.",
    "rule": "Während ich koche, hört er Musik.",
    "examples": [
      [
        "Während ich lerne, spielt mein Bruder.",
        "სანამ მე ვსწავლობ, ჩემი ძმა თამაშობს."
      ],
      [
        "Seitdem ich hier wohne, lerne ich Deutsch.",
        "აქ ცხოვრების დაწყებიდან გერმანულს ვსწავლობ."
      ],
      [
        "Während sie arbeitet, ist es ruhig.",
        "მისი მუშაობისას სიმშვიდეა."
      ]
    ],
    "questions": [
      {
        "type": "choice",
        "q": "___ ich koche, hört sie Musik.",
        "a": [
          "Seitdem",
          "Während",
          "Trotzdem"
        ],
        "correct": 1,
        "why": "seitdem — მას შემდეგ, რაც."
      },
      {
        "type": "fill",
        "q": "___ ich hier wohne, fahre ich Rad.",
        "accepted": [
          "Seitdem"
        ],
        "correctText": "Seitdem",
        "why": "seitdem — მას შემდეგ, რაც."
      },
      {
        "type": "order",
        "q": "დაალაგე სიტყვები სწორ წინადადებად:",
        "sentence": "Während ich lerne, bleibt es ruhig.",
        "correctText": "Während ich lerne, bleibt es ruhig.",
        "why": "während-ნაწილში ზმნა ბოლოში დგას."
      },
      {
        "type": "rewrite",
        "q": "შეაერთე während-ით: Ich lerne. Meine Schwester liest.",
        "accepted": [
          "Während ich lerne, liest meine Schwester."
        ],
        "correctText": "Während ich lerne, liest meine Schwester.",
        "why": "ორი მოქმედება ერთდროულად მიმდინარეობს."
      }
    ]
  },
  {
    "title": "პირობა: falls / wenn",
    "intro": "wenn აღნიშნავს ზოგად პირობას, falls კი შესაძლო შემთხვევას — „იმ შემთხვევაში, თუ“. დამოკიდებულ ნაწილში ზმნა ბოლოშია.",
    "rule": "Falls du Zeit hast, komm vorbei.",
    "examples": [
      [
        "Wenn es regnet, bleibe ich zu Hause.",
        "თუ იწვიმებს, სახლში დავრჩები."
      ],
      [
        "Falls du Fragen hast, ruf mich an.",
        "კითხვების შემთხვევაში დამირეკე."
      ],
      [
        "Wenn ich frei habe, gehe ich spazieren.",
        "თავისუფალ დროს სასეირნოდ დავდივარ."
      ]
    ],
    "questions": [
      {
        "type": "choice",
        "q": "___ du Zeit hast, können wir reden.",
        "a": [
          "Falls",
          "Trotzdem",
          "Deshalb"
        ],
        "correct": 0,
        "why": "თუ-ნაწილში პირიანი ზმნა ბოლოშია."
      },
      {
        "type": "fill",
        "q": "Wenn es ___, bleiben wir zu Hause.",
        "accepted": [
          "regnet"
        ],
        "correctText": "regnet",
        "why": "თუ-ნაწილში პირიანი ზმნა ბოლოშია."
      },
      {
        "type": "order",
        "q": "დაალაგე სიტყვები სწორ წინადადებად:",
        "sentence": "Falls du Hilfe brauchst, ruf mich an.",
        "correctText": "Falls du Hilfe brauchst, ruf mich an.",
        "why": "falls-ნაწილში brauchst ბოლოში დგას."
      },
      {
        "type": "rewrite",
        "q": "შეაერთე falls-ით: Du brauchst Hilfe. Ruf mich an.",
        "accepted": [
          "Falls du Hilfe brauchst, ruf mich an."
        ],
        "correctText": "Falls du Hilfe brauchst, ruf mich an.",
        "why": "პირობა დამოკიდებულ ნაწილად გადააკეთე."
      }
    ]
  },
  {
    "title": "ირიბი შეკითხვები: ob და W-სიტყვები",
    "intro": "ირიბ კითხვაში დასაწყისში დგას ob ან კითხვითი სიტყვა, ხოლო უღლებული ზმნა ბოლოში გადადის.",
    "rule": "Ich möchte wissen, ob du kommst.",
    "examples": [
      [
        "Weißt du, wann der Kurs beginnt?",
        "იცი, როდის იწყება კურსი?"
      ],
      [
        "Ich weiß nicht, ob sie Zeit hat.",
        "არ ვიცი, აქვს თუ არა დრო."
      ],
      [
        "Kannst du mir sagen, wo er wohnt?",
        "შეგიძლია მითხრა, სად ცხოვრობს?"
      ]
    ],
    "questions": [
      {
        "type": "choice",
        "q": "Ich frage mich, ___ er heute kommt.",
        "a": [
          "ob",
          "denn",
          "trotzdem"
        ],
        "correct": 0,
        "why": "ირიბ კითხვაში kommt დამოკიდებული ნაწილის ბოლოშია."
      },
      {
        "type": "fill",
        "q": "Ich weiß nicht, wann der Zug ___.",
        "accepted": [
          "kommt"
        ],
        "correctText": "kommt",
        "why": "ირიბ კითხვაში kommt დამოკიდებული ნაწილის ბოლოშია."
      },
      {
        "type": "order",
        "q": "დაალაგე სიტყვები სწორ წინადადებად:",
        "sentence": "Ich möchte wissen, ob du morgen kommst.",
        "correctText": "Ich möchte wissen, ob du morgen kommst.",
        "why": "ob იწყებს დიახ/არა-ტიპის ირიბ შეკითხვას."
      },
      {
        "type": "rewrite",
        "q": "გადაიყვანე ირიბ შეკითხვად: Kommst du morgen?",
        "accepted": [
          "Ich möchte wissen, ob du morgen kommst."
        ],
        "correctText": "Ich möchte wissen, ob du morgen kommst.",
        "why": "დიახ/არა ტიპის კითხვა იწყება ob-ით."
      }
    ]
  },
  {
    "title": "ზედსართავების დაბოლოებები: der/die/das",
    "intro": "განსაზღვრული არტიკლის შემდეგ ზედსართავი Nominativ-ში ხშირად იღებს -e-ს, მრავლობითში -en-ს.",
    "rule": "Der neue Computer funktioniert.",
    "examples": [
      [
        "Die kleine Katze schläft.",
        "პატარა კატას სძინავს."
      ],
      [
        "Das alte Haus steht dort.",
        "ძველი სახლი იქ დგას."
      ],
      [
        "Die neuen Bücher sind teuer.",
        "ახალი წიგნები ძვირია."
      ]
    ],
    "questions": [
      {
        "type": "choice",
        "q": "Das ___ Haus ist schön.",
        "a": [
          "alte",
          "alter",
          "alten"
        ],
        "correct": 0,
        "why": "მრავლობითში განსაზღვრული არტიკლის შემდეგ -en."
      },
      {
        "type": "fill",
        "q": "Die ___ Bücher liegen dort.",
        "accepted": [
          "neuen"
        ],
        "correctText": "neuen",
        "why": "მრავლობითში განსაზღვრული არტიკლის შემდეგ -en."
      },
      {
        "type": "order",
        "q": "დაალაგე სიტყვები სწორ წინადადებად:",
        "sentence": "Der neue Computer steht hier.",
        "correctText": "Der neue Computer steht hier.",
        "why": "der + ზედსართავი Nominativ მამრობითში -e."
      },
      {
        "type": "rewrite",
        "q": "შეავსე: Der ___ Hund spielt. (klein)",
        "accepted": [
          "Der kleine Hund spielt."
        ],
        "correctText": "Der kleine Hund spielt.",
        "why": "განსაზღვრული der-ის შემდეგ -e."
      }
    ]
  },
  {
    "title": "ზედსართავის დაბოლოებები: ein/eine",
    "intro": "განუსაზღვრელი არტიკლის შემდეგ ზედსართავმა თავად უნდა გამოხატოს სქესი: ein neuer, eine neue, ein neues.",
    "rule": "Ich habe ein neues Handy.",
    "examples": [
      [
        "Ein guter Freund hilft immer.",
        "კარგი მეგობარი ყოველთვის გვეხმარება."
      ],
      [
        "Sie kauft eine neue Tasche.",
        "ის ახალ ჩანთას ყიდულობს."
      ],
      [
        "Das ist ein interessantes Buch.",
        "ეს საინტერესო წიგნია."
      ]
    ],
    "questions": [
      {
        "type": "choice",
        "q": "Das ist ein ___ Buch.",
        "a": [
          "interessanter",
          "interessante",
          "interessantes"
        ],
        "correct": 2,
        "why": "ein + მამრობითი Nominativ: -er."
      },
      {
        "type": "fill",
        "q": "Er ist ein ___ Lehrer.",
        "accepted": [
          "guter"
        ],
        "correctText": "guter",
        "why": "ein + მამრობითი Nominativ: -er."
      },
      {
        "type": "order",
        "q": "დაალაგე სიტყვები სწორ წინადადებად:",
        "sentence": "Sie kauft eine schöne Jacke.",
        "correctText": "Sie kauft eine schöne Jacke.",
        "why": "eine + Nominativ/Akkusativ მდედრობითი: -e."
      },
      {
        "type": "rewrite",
        "q": "შეავსე: Das ist ein ___ Haus. (alt)",
        "accepted": [
          "Das ist ein altes Haus."
        ],
        "correctText": "Das ist ein altes Haus.",
        "why": "ein + საშუალო Nominativ: -es."
      }
    ]
  },
  {
    "title": "Genitiv: კუთვნილება",
    "intro": "Genitiv აჩვენებს კუთვნილებას. მამრობითისა და საშუალო სქესის არტიკლი des-ია; არსებითი სახელი ხშირად იღებს -(e)s.",
    "rule": "Das ist das Auto meines Vaters.",
    "examples": [
      [
        "Die Farbe des Hauses ist weiß.",
        "სახლის ფერი თეთრია."
      ],
      [
        "Das Buch meiner Schwester liegt hier.",
        "ჩემი დის წიგნი აქ დევს."
      ],
      [
        "Wegen des Wetters bleiben wir zu Hause.",
        "ამინდის გამო სახლში ვრჩებით."
      ]
    ],
    "questions": [
      {
        "type": "choice",
        "q": "Die Tür ___ Hauses ist offen.",
        "a": [
          "des",
          "dem",
          "den"
        ],
        "correct": 0,
        "why": "Genitiv საშუალო სქესი: des Autos."
      },
      {
        "type": "fill",
        "q": "Die Farbe ___ Autos ist rot.",
        "accepted": [
          "des"
        ],
        "correctText": "des",
        "why": "Genitiv საშუალო სქესი: des Autos."
      },
      {
        "type": "order",
        "q": "დაალაგე სიტყვები სწორ წინადადებად:",
        "sentence": "Das ist der Hund meines Bruders.",
        "correctText": "Das ist der Hund meines Bruders.",
        "why": "კუთვნილება: meines Bruders."
      },
      {
        "type": "rewrite",
        "q": "გადაიყვანე Genitiv-ში: Die Farbe von dem Haus ist weiß.",
        "accepted": [
          "Die Farbe des Hauses ist weiß."
        ],
        "correctText": "Die Farbe des Hauses ist weiß.",
        "why": "das Haus → des Hauses."
      }
    ]
  },
  {
    "title": "ზმნები წინდებულებით",
    "intro": "ზოგიერთ ზმნას ფიქსირებული წინდებული და ბრუნვა სჭირდება: warten auf + Akkusativ, sprechen mit + Dativ.",
    "rule": "Ich warte auf den Bus.",
    "examples": [
      [
        "Wir sprechen über das Problem.",
        "პრობლემაზე ვსაუბრობთ."
      ],
      [
        "Sie interessiert sich für Kunst.",
        "ის ხელოვნებით ინტერესდება."
      ],
      [
        "Ich denke an meine Familie.",
        "ჩემს ოჯახზე ვფიქრობ."
      ]
    ],
    "questions": [
      {
        "type": "choice",
        "q": "Ich warte ___ den Zug.",
        "a": [
          "auf",
          "an",
          "mit"
        ],
        "correct": 0,
        "why": "sich interessieren für + Akkusativ."
      },
      {
        "type": "fill",
        "q": "Sie interessiert sich ___ Musik.",
        "accepted": [
          "für"
        ],
        "correctText": "für",
        "why": "sich interessieren für + Akkusativ."
      },
      {
        "type": "order",
        "q": "დაალაგე სიტყვები სწორ წინადადებად:",
        "sentence": "Wir sprechen über das Problem.",
        "correctText": "Wir sprechen über das Problem.",
        "why": "sprechen über + Akkusativ."
      },
      {
        "type": "rewrite",
        "q": "შეავსე: Ich warte ___ meinen Freund.",
        "accepted": [
          "Ich warte auf meinen Freund."
        ],
        "correctText": "Ich warte auf meinen Freund.",
        "why": "warten auf + Akkusativ."
      }
    ]
  },
  {
    "title": "დროზე/საგნებზე მითითება: daran, darüber",
    "intro": "როცა წინდებულის ობიექტი უსულო საგანია, ხშირად გამოიყენება da(r)+წინდებული: daran, darüber, darauf.",
    "rule": "Ich denke daran.",
    "examples": [
      [
        "Wir sprechen darüber.",
        "ამის შესახებ ვსაუბრობთ."
      ],
      [
        "Ich freue mich darauf.",
        "ამას მოუთმენლად ველოდები."
      ],
      [
        "Sie erinnert sich daran.",
        "მას ეს ახსოვს."
      ]
    ],
    "questions": [
      {
        "type": "choice",
        "q": "Wir sprechen über den Plan. Wir sprechen ___.",
        "a": [
          "darüber",
          "daran",
          "dafür"
        ],
        "correct": 0,
        "why": "denken an → daran."
      },
      {
        "type": "fill",
        "q": "Ich denke oft ___ .",
        "accepted": [
          "daran"
        ],
        "correctText": "daran",
        "why": "denken an → daran."
      },
      {
        "type": "order",
        "q": "დაალაგე სიტყვები სწორ წინადადებად:",
        "sentence": "Wir haben darüber gesprochen.",
        "correctText": "Wir haben darüber gesprochen.",
        "why": "darüber ენაცვლება über + საგანს."
      },
      {
        "type": "rewrite",
        "q": "ჩაანაცვლე den Termin: Ich denke an den Termin.",
        "accepted": [
          "Ich denke daran."
        ],
        "correctText": "Ich denke daran.",
        "why": "denken an + ნივთი/მოვლენა → daran."
      }
    ]
  },
  {
    "title": "Infinitiv mit zu",
    "intro": "ზოგი ზმნა/გამოთქმა მოითხოვს zu + ინფინიტივს: versuchen, anfangen, Zeit haben. გამყოფ პრეფიქსიან ზმნებში zu პრეფიქსსა და ფუძეს შორის დგება.",
    "rule": "Ich versuche, früher aufzustehen.",
    "examples": [
      [
        "Er beginnt, Deutsch zu lernen.",
        "ის გერმანულის სწავლას იწყებს."
      ],
      [
        "Wir haben vor, morgen zu reisen.",
        "ხვალ გამგზავრებას ვგეგმავთ."
      ],
      [
        "Sie versucht, pünktlich anzukommen.",
        "ცდილობს დროზე მოვიდეს."
      ]
    ],
    "questions": [
      {
        "type": "choice",
        "q": "Ich habe vor, früher ___.",
        "a": [
          "aufzustehen",
          "zu aufstehen",
          "aufstehen zu"
        ],
        "correct": 0,
        "why": "Infinitiv mit zu: zu lernen."
      },
      {
        "type": "fill",
        "q": "Ich versuche, Deutsch ___ lernen.",
        "accepted": [
          "zu"
        ],
        "correctText": "zu",
        "why": "Infinitiv mit zu: zu lernen."
      },
      {
        "type": "order",
        "q": "დაალაგე სიტყვები სწორ წინადადებად:",
        "sentence": "Ich versuche, pünktlich anzukommen.",
        "correctText": "Ich versuche, pünktlich anzukommen.",
        "why": "გამყოფ პრეფიქსთან zu შუაში დგას."
      },
      {
        "type": "rewrite",
        "q": "შეაერთე: Ich versuche es. Ich stehe früh auf.",
        "accepted": [
          "Ich versuche, früh aufzustehen."
        ],
        "correctText": "Ich versuche, früh aufzustehen.",
        "why": "გამყოფი ზმნა: auf + zu + stehen."
      }
    ]
  },
  {
    "title": "ohne ... zu / statt ... zu",
    "intro": "ohne ... zu გამოხატავს იმას, რაც არ მოხდა, statt ... zu კი ჩანაცვლებულ მოქმედებას; ერთი და იგივე მოქმედია.",
    "rule": "Er ging weg, ohne sich zu verabschieden.",
    "examples": [
      [
        "Sie liest, statt fernzusehen.",
        "ის კითხულობს ტელევიზორის ყურების ნაცვლად."
      ],
      [
        "Ich gehe, ohne etwas zu sagen.",
        "ისე მივდივარ, რომ არაფერს ვამბობ."
      ],
      [
        "Er spielt, statt zu lernen.",
        "სწავლის ნაცვლად თამაშობს."
      ]
    ],
    "questions": [
      {
        "type": "choice",
        "q": "Er ging, ___ sich zu verabschieden.",
        "a": [
          "statt",
          "ohne",
          "weil"
        ],
        "correct": 1,
        "why": "statt ... zu — ნაცვლად."
      },
      {
        "type": "fill",
        "q": "Sie spielt, ___ zu lernen.",
        "accepted": [
          "statt"
        ],
        "correctText": "statt",
        "why": "statt ... zu — ნაცვლად."
      },
      {
        "type": "order",
        "q": "დაალაგე სიტყვები სწორ წინადადებად:",
        "sentence": "Er ging weg, ohne etwas zu sagen.",
        "correctText": "Er ging weg, ohne etwas zu sagen.",
        "why": "ohne ... zu + ინფინიტივი."
      },
      {
        "type": "rewrite",
        "q": "შეაერთე ohne ... zu-თი: Sie ging. Sie sagte nichts.",
        "accepted": [
          "Sie ging, ohne etwas zu sagen."
        ],
        "correctText": "Sie ging, ohne etwas zu sagen.",
        "why": "ერთია მოქმედი: ohne ... zu."
      }
    ]
  },
  {
    "title": "შედარება: je ... desto",
    "intro": "je ..., desto ... აჩვენებს ურთიერთდამოკიდებულ ცვლილებას: რაც უფრო..., მით უფრო....",
    "rule": "Je mehr ich lerne, desto besser spreche ich.",
    "examples": [
      [
        "Je früher wir starten, desto besser.",
        "რაც უფრო ადრე გავალთ, მით უკეთესი."
      ],
      [
        "Je mehr du übst, desto sicherer wirst du.",
        "რაც მეტს ივარჯიშებ, მით უფრო თავდაჯერებული გახდები."
      ],
      [
        "Je länger ich warte, desto ungeduldiger werde ich.",
        "რაც დიდხანს ველოდები, მით მეტად ვკარგავ მოთმინებას."
      ]
    ],
    "questions": [
      {
        "type": "choice",
        "q": "Je mehr du liest, ___ besser verstehst du.",
        "a": [
          "wenn",
          "desto",
          "weil"
        ],
        "correct": 1,
        "why": "je ..., desto ... ზრდად ურთიერთკავშირს აღწერს."
      },
      {
        "type": "fill",
        "q": "Je ___ ich lerne, desto besser spreche ich.",
        "accepted": [
          "mehr"
        ],
        "correctText": "mehr",
        "why": "je ..., desto ... ზრდად ურთიერთკავშირს აღწერს."
      },
      {
        "type": "order",
        "q": "დაალაგე სიტყვები სწორ წინადადებად:",
        "sentence": "Je mehr du übst, desto besser wirst du.",
        "correctText": "Je mehr du übst, desto besser wirst du.",
        "why": "je-ნაწილში ზმნა ბოლოშია."
      },
      {
        "type": "rewrite",
        "q": "შეავსე: Je schneller ich fahre, ___ früher komme ich an.",
        "accepted": [
          "Je schneller ich fahre, desto früher komme ich an."
        ],
        "correctText": "Je schneller ich fahre, desto früher komme ich an.",
        "why": "მეორე ნაწილს desto იწყებს."
      }
    ]
  },
  {
    "title": "lassen + Infinitiv",
    "intro": "lassen გამოიყენება ნებართვის, თხოვნის ან სხვისთვის შესრულებინების გამოსახატავად. მეორე ინფინიტივი წინადადების ბოლოსაა.",
    "rule": "Ich lasse mein Fahrrad reparieren.",
    "examples": [
      [
        "Lass mich bitte sprechen.",
        "გთხოვ, საუბარი დამასრულებინე."
      ],
      [
        "Sie lässt das Auto waschen.",
        "ის მანქანას არეცხინებს."
      ],
      [
        "Wir lassen die Kinder spielen.",
        "ბავშვებს თამაშის უფლებას ვაძლევთ."
      ]
    ],
    "questions": [
      {
        "type": "choice",
        "q": "Ich ___ mein Fahrrad reparieren.",
        "a": [
          "lasse",
          "lassen",
          "lässt"
        ],
        "correct": 0,
        "why": "sie lässt + Infinitiv."
      },
      {
        "type": "fill",
        "q": "Sie ___ die Kinder spielen.",
        "accepted": [
          "lässt"
        ],
        "correctText": "lässt",
        "why": "sie lässt + Infinitiv."
      },
      {
        "type": "order",
        "q": "დაალაგე სიტყვები სწორ წინადადებად:",
        "sentence": "Wir lassen das Fenster öffnen.",
        "correctText": "Wir lassen das Fenster öffnen.",
        "why": "lassen-ის შემდეგ ინფინიტივი ბოლოშია."
      },
      {
        "type": "rewrite",
        "q": "შეავსე: Ich ___ meine Haare schneiden.",
        "accepted": [
          "Ich lasse meine Haare schneiden."
        ],
        "correctText": "Ich lasse meine Haare schneiden.",
        "why": "ich lasse + Infinitiv."
      }
    ]
  },
  {
    "title": "საკომუნიკაციო ზმნები: berichten, erklären, vorschlagen",
    "intro": "B1 საუბარში აზრის გადმოცემას სჭირდება შესაფერისი ზმნები და დასრულებული დამოკიდებული ნაწილები.",
    "rule": "Er erklärt, dass er später kommt.",
    "examples": [
      [
        "Ich schlage vor, morgen zu beginnen.",
        "ვთავაზობ, ხვალ დავიწყოთ."
      ],
      [
        "Sie berichtet, dass der Zug ausfällt.",
        "ის იტყობინება, რომ მატარებელი გაუქმდა."
      ],
      [
        "Er behauptet, dass er Recht hat.",
        "ამტკიცებს, რომ მართალია."
      ]
    ],
    "questions": [
      {
        "type": "choice",
        "q": "Sie erklärt, ___ sie später kommt.",
        "a": [
          "dass",
          "deshalb",
          "trotzdem"
        ],
        "correct": 0,
        "why": "dass-ნაწილში პირიანი ზმნა ბოლოშია."
      },
      {
        "type": "fill",
        "q": "Er sagt, ___ er morgen kommt.",
        "accepted": [
          "dass"
        ],
        "correctText": "dass",
        "why": "dass-ნაწილში პირიანი ზმნა ბოლოშია."
      },
      {
        "type": "order",
        "q": "დაალაგე სიტყვები სწორ წინადადებად:",
        "sentence": "Sie berichtet, dass der Zug ausfällt.",
        "correctText": "Sie berichtet, dass der Zug ausfällt.",
        "why": "დამოკიდებულ ნაწილში ausfällt ბოლოს დგას."
      },
      {
        "type": "rewrite",
        "q": "შეაერთე: Sie sagt es. Sie kommt später.",
        "accepted": [
          "Sie sagt, dass sie später kommt."
        ],
        "correctText": "Sie sagt, dass sie später kommt.",
        "why": "dass აერთიანებს გადმოცემულ აზრს."
      }
    ]
  }
];
export const grammarB1=Object.freeze(units.map((unit,i)=>({...unit,number:i+1})));
export function b1Grammar(level,lessonNumber){return level==='B1'?grammarB1[Number(lessonNumber)-1]||null:null;}
