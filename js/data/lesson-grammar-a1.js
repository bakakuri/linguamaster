/* Editorial Georgian grammar explanations for German A1, lessons 1–20.
   This is supplemental material, not sourced verbatim from the user's lexicon.
   Each question has exactly one unambiguous correct choice. */
export const grammarA1=[
{
 title:'მიმართვა: du და Sie',intro:'გერმანულად ნაცნობ ადამიანს ხშირად „du“-თი მიმართავენ, ოფიციალურ გარემოში — „Sie“-თი. ზმნის ფორმა იცვლება.',
 rule:'du heißt … / Sie heißen … · ich heiße …',
 examples:[['Ich heiße Anna.','მე ანა მქვია.'],['Wie heißt du?','რა გქვია? (არაფორმალური)'],['Wie heißen Sie?','რა გქვიათ? (ფორმალური)']],
 questions:[{q:'როგორ ჰკითხავ უცხო ზრდასრულ ადამიანს მის სახელს ოფიციალურად?',a:['Wie heißt du?','Wie heißen Sie?','Ich heiße Anna.'],correct:1,why:'ფორმალურ მიმართვაში გამოიყენება Sie + heißen.'},{q:'აირჩიე სწორი ფორმა: Ich ___ Luka.',a:['heißt','heiße','heißen'],correct:1,why:'ich-თან heißen-ის ფორმაა heiße.'}]},
{
 title:'ზმნები sein და haben — აწმყო',intro:'ზმნები sein (ყოფნა) და haben (ქონა) გერმანული წინადადებების საფუძველია. თითოეულ ნაცვალსახელს თავისი უღლება აქვს.',
 rule:'ich bin / du bist / er ist · ich habe / du hast / er hat',
 examples:[['Ich bin Studentin.','მე სტუდენტი ქალი ვარ.'],['Du bist hier.','შენ აქ ხარ.'],['Wir haben Zeit.','ჩვენ დრო გვაქვს.']],
 questions:[{q:'Du ___ müde.',a:['bin','bist','ist'],correct:1,why:'du-თან sein-ის ფორმაა bist.'},{q:'Wir ___ einen Hund.',a:['haben','hat','hast'],correct:0,why:'wir-თან haben-ის ფორმაა haben.'}]},
{
 title:'კითხვითი სიტყვები და სიტყვათა რიგი',intro:'W-კითხვებში პირველ ადგილზე კითხვითი სიტყვაა, შემდეგ — უღლებული ზმნა. დიახ/არა კითხვაში ზმნა პირველ ადგილზე დგება.',
 rule:'Wo + wohnst + du? · Wohnst + du + hier?',
 examples:[['Wo wohnst du?','სად ცხოვრობ?'],['Was machst du?','რას აკეთებ?'],['Kommst du aus Berlin?','ბერლინიდან ხარ?']],
 questions:[{q:'რომელია სწორად დასმული კითხვა?',a:['Wo du wohnst?','Wo wohnst du?','Wo wohnen du?'],correct:1,why:'W-კითხვა: კითხვითი სიტყვა + ზმნა + ქვემდებარე.'},{q:'რომელი ნიშნავს „როდის“?',a:['Wann','Warum','Wer'],correct:0,why:'Wann = როდის; Warum = რატომ; Wer = ვინ.'}]},
{
 title:'კუთვნილებითი ნაცვალსახელები: mein და dein',intro:'ოჯახზე საუბრისას ხშირად გამოიყენება mein (ჩემი) და dein (შენი). დაბოლოება დამოკიდებულია სახელის სქესსა და ბრუნვაზე.',
 rule:'mein Vater · meine Mutter · dein Bruder · deine Schwester',
 examples:[['Das ist mein Vater.','ეს მამაჩემია.'],['Das ist meine Schwester.','ეს ჩემი დაა.'],['Ist das dein Bruder?','ეს შენი ძმაა?']],
 questions:[{q:'Das ist ___ Mutter.',a:['mein','meine','meinen'],correct:1,why:'die Mutter მდედრობითი სქესისაა: meine Mutter.'},{q:'___ Bruder heißt Max.',a:['Meine','Mein','Meinen'],correct:1,why:'der Bruder ნომინატივში: mein Bruder.'}]},
{
 title:'რიცხვები და რაოდენობის თქმა',intro:'რაოდენობის დასახელებისას კარდინალური რიცხვები არსებითი სახელის წინ ჩვეულებრივ უცვლელია. 21-ის ტიპის რიცხვებში ერთეულები ათეულებამდე მოდის.',
 rule:'ein Buch · zwei Bücher · einundzwanzig (21)',
 examples:[['Ich habe zwei Bücher.','მე ორი წიგნი მაქვს.'],['Das kostet fünf Euro.','ეს ხუთი ევრო ღირს.'],['Ich bin einundzwanzig Jahre alt.','ოცდაერთი წლის ვარ.']],
 questions:[{q:'როგორია რიცხვი 21 გერმანულად?',a:['zwanzigeins','einundzwanzig','einszwanzig'],correct:1,why:'21 იწერება ein-und-zwanzig.'},{q:'Das kostet ___ Euro. (5)',a:['fünf','fünfte','fünfen'],correct:0,why:'რაოდენობისთვის გამოიყენება fünf.'}]},
{
 title:'დრო: um, am, im',intro:'საათისთვის გამოიყენება um, კვირის დღეებისთვის — am, თვეებისა და სეზონებისთვის — im.',
 rule:'um acht Uhr · am Montag · im Januar',
 examples:[['Der Kurs beginnt um acht Uhr.','კურსი რვა საათზე იწყება.'],['Am Montag arbeite ich.','ორშაბათს ვმუშაობ.'],['Im Sommer ist es warm.','ზაფხულში თბილა.']],
 questions:[{q:'Der Zug kommt ___ neun Uhr.',a:['im','am','um'],correct:2,why:'საათის მითითება: um neun Uhr.'},{q:'Wir treffen uns ___ Freitag.',a:['am','um','im'],correct:0,why:'კვირის დღეებთან: am Freitag.'}]},
{
 title:'ნომინატივი: der, die, das',intro:'გერმანულ არსებით სახელებს გრამატიკული სქესი აქვთ. ნომინატივში განსაზღვრული არტიკლებია der, die, das; მრავლობითში — die.',
 rule:'der Tisch · die Lampe · das Fenster · die Bücher',
 examples:[['Der Tisch ist groß.','მაგიდა დიდია.'],['Die Lampe ist neu.','ლამპა ახალია.'],['Das Fenster ist offen.','ფანჯარა ღიაა.']],
 questions:[{q:'___ Fenster ist offen.',a:['Der','Die','Das'],correct:2,why:'Fenster საშუალო სქესისაა — das Fenster.'},{q:'___ Lampe ist hell.',a:['Die','Das','Der'],correct:0,why:'Lampe მდედრობითი სქესისაა — die Lampe.'}]},
{
 title:'აკუზატივი და სასურველი საკვები',intro:'როდესაც ზმნას პირდაპირი ობიექტი აქვს, ხშირად გამოიყენება აკუზატივი. მამრობითის der იქცევა den-ად; ein — einen-ად.',
 rule:'Ich habe einen Apfel. · Ich esse den Apfel.',
 examples:[['Ich esse einen Apfel.','მე ვაშლს ვჭამ.'],['Sie trinkt Wasser.','ის წყალს სვამს.'],['Wir kaufen das Brot.','ჩვენ პურს ვყიდულობთ.']],
 questions:[{q:'Ich esse ___ Apfel.',a:['ein','einen','eine'],correct:1,why:'der Apfel მამრობითია; აკუზატივში einen.'},{q:'Wir kaufen ___ Brot.',a:['das','den','der'],correct:0,why:'das Brot აკუზატივშიც das რჩება.'}]},
{
 title:'თავაზიანი სურვილი: möchten',intro:'მაღაზიასა და კაფეში თავაზიანად სათქმელად გამოიყენება möchte / möchten. ზმნის ინფინიტივი ხშირად წინადადების ბოლოში დგას.',
 rule:'Ich möchte einen Kaffee. · Wir möchten bezahlen.',
 examples:[['Ich möchte ein Brot, bitte.','ერთი პური მინდა, თუ შეიძლება.'],['Wie viel kostet das?','რა ღირს ეს?'],['Wir möchten bezahlen.','გადახდა გვინდა.']],
 questions:[{q:'Ich ___ einen Tee, bitte.',a:['möchtest','möchte','möchten'],correct:1,why:'ich-თან თავაზიანი ფორმაა möchte.'},{q:'რა ნიშნავს „Wie viel kostet das?“',a:['რა ღირს ეს?','სად არის ეს?','ვისია ეს?'],correct:0,why:'kosten ნიშნავს ღირებულების ქონას.'}]},
{
 title:'ზედსართავი სახელები პრედიკატში',intro:'sein-ის შემდეგ ზედსართავს დაბოლოება არ ემატება. წინსართის სახით გამოყენებისას დაბოლოებები სხვაგვარად მუშაობს — ეს ცალკე თემაა.',
 rule:'Das Hemd ist blau. · Die Jacke ist rot.',
 examples:[['Mein Kleid ist grün.','ჩემი კაბა მწვანეა.'],['Die Schuhe sind schwarz.','ფეხსაცმელები შავია.'],['Der Pullover ist warm.','სვიტერი თბილია.']],
 questions:[{q:'Das Hemd ist ___.',a:['blaue','blau','blauen'],correct:1,why:'sein-ის შემდეგ: blau, ზედმეტი დაბოლოების გარეშე.'},{q:'Die Schuhe ___ schwarz.',a:['ist','bist','sind'],correct:2,why:'მრავლობითში sein-ის ფორმაა sind.'}]},
{
 title:'ტრანსპორტი: mit + დატივი',intro:'ტრანსპორტით მგზავრობისას გამოიყენება mit + დატივი. „mit dem Bus“ და „mit der Bahn“ ტიპური გამოთქმებია.',
 rule:'mit dem Bus · mit der Bahn · mit dem Fahrrad',
 examples:[['Ich fahre mit dem Bus.','ავტობუსით მივდივარ.'],['Sie fährt mit der Bahn.','ის მატარებლით მიდის.'],['Wir gehen zu Fuß.','ჩვენ ფეხით მივდივართ.']],
 questions:[{q:'Ich fahre mit ___ Bus.',a:['den','dem','der'],correct:1,why:'mit-ის შემდეგ დატივი: dem Bus.'},{q:'რომელია სწორი გამოთქმა „ფეხით“?',a:['zu Fuß','mit Fuß','am Fuß'],correct:0,why:'zu Fuß არის დამკვიდრებული გამოთქმა.'}]},
{
 title:'მიმართულებები და მარტივი ბრძანებები',intro:'მიმართულების მისათითებლად გამოიყენება links/rechts/geradeaus. ერთი ადამიანისადმი არაფორმალურ ბრძანებაში ზმნას ხშირად ტოვებენ მხოლოდ ფუძით.',
 rule:'Geh geradeaus! · Biegen Sie rechts ab!',
 examples:[['Gehen Sie geradeaus.','პირდაპირ იარეთ.'],['Biegen Sie links ab.','მარცხნივ მოუხვიეთ.'],['Wo ist der Bahnhof?','სად არის სადგური?']],
 questions:[{q:'რას ნიშნავს „geradeaus“?',a:['პირდაპირ','მარცხნივ','უკან'],correct:0,why:'geradeaus = პირდაპირ.'},{q:'რომელია თავაზიანი ფორმა?',a:['Du biegst rechts.','Biegen Sie rechts ab.','Biegst Sie rechts.'],correct:1,why:'Sie-ბრძანებაში ზმნა წინ დგას: Biegen Sie …'}]},
{
 title:'ამინდი: es ist და es regnet',intro:'ამინდზე საუბრისას გერმანულში ხშირად გამოიყენება უპიროვნო es. „Es regnet“ ნიშნავს „წვიმს“, „Es ist kalt“ — „ცივა“.',
 rule:'Es regnet. · Es schneit. · Es ist sonnig.',
 examples:[['Heute ist es warm.','დღეს თბილა.'],['Es regnet in Berlin.','ბერლინში წვიმს.'],['Morgen wird es kalt.','ხვალ აცივდება.']],
 questions:[{q:'რომელია „წვიმს“?',a:['Es ist Regen.','Es regnet.','Es warm.'],correct:1,why:'regnen უპიროვნოდ იუღლება: es regnet.'},{q:'Heute ist es ___.',a:['sonnig','sonnige','sonnigen'],correct:0,why:'პრედიკატული ზედსართავი: sonnig.'}]},
{
 title:'სხეულის ნაწილები და ტკივილი',intro:'ტკივილის აღწერის ერთ-ერთი ფორმაა „Mir tut … weh“. მრავლობითთან გამოიყენება „tun … weh“. ასევე ბუნებრივია „Ich habe Kopfschmerzen“.',
 rule:'Mir tut der Kopf weh. · Mir tun die Füße weh.',
 examples:[['Ich habe Kopfschmerzen.','თავი მტკივა.'],['Mir tut der Rücken weh.','ზურგი მტკივა.'],['Ich brauche einen Arzt.','ექიმი მჭირდება.']],
 questions:[{q:'Mir ___ der Kopf weh.',a:['tut','tun','ist'],correct:0,why:'der Kopf მხოლობითია, ამიტომ tut.'},{q:'რომელი ნიშნავს „თავი მტკივა“?',a:['Ich habe Kopfschmerzen.','Ich bin Kopf.','Ich habe Kopf rot.'],correct:0,why:'Kopfschmerzen = თავის ტკივილი.'}]},
{
 title:'მოდალური ზმნა können',intro:'können გამოხატავს შესაძლებლობას ან უნარს. მოდალური ზმნა მეორე პოზიციაზეა, ძირითადი ზმნის ინფინიტივი — ბოლოს.',
 rule:'Ich kann Deutsch sprechen. · Kannst du helfen?',
 examples:[['Ich kann Deutsch sprechen.','შემიძლია გერმანულად საუბარი.'],['Kannst du mir helfen?','შეგიძლია დამეხმარო?'],['Wir können heute lernen.','დღეს შეგვიძლია სწავლა.']],
 questions:[{q:'Ich ___ gut lesen.',a:['kann','kannst','können'],correct:0,why:'ich kann.'},{q:'Du kannst heute ___.',a:['lernst','lernen','lernt'],correct:1,why:'მოდალური ზმნის შემდეგ ინფინიტივი ბოლოს დგას.'}]},
{
 title:'გემოვნება: gern და mögen',intro:'gern აღწერს, რომ მოქმედება სიამოვნებით ხდება. mögen ნიშნავს „მოწონებას“ და პირდაპირ ობიექტთანაც გამოიყენება.',
 rule:'Ich lese gern. · Ich mag Musik.',
 examples:[['Ich schwimme gern.','ცურვა მიყვარს.'],['Magst du Musik?','მოგწონს მუსიკა?'],['Wir spielen gern Fußball.','ფეხბურთს სიამოვნებით ვთამაშობთ.']],
 questions:[{q:'Ich ___ Musik.',a:['mag','gern','mögt'],correct:0,why:'ich mag etwas = რაღაც მომწონს.'},{q:'Wir lesen ___.',a:['mag','gern','mögen'],correct:1,why:'gern აღწერს მოქმედების სიამოვნებით შესრულებას.'}]},
{
 title:'დაშორებადი თავსართიანი ზმნები',intro:'aufstehen და einkaufen ტიპის ზმნები მთავარ წინადადებაში იყოფა: ზმნის პირიანი ნაწილი მეორე პოზიციაზეა, თავსართი — წინადადების ბოლოს.',
 rule:'Ich stehe um sieben Uhr auf. · Wir kaufen ein.',
 examples:[['Ich stehe früh auf.','ადრე ვდგები.'],['Wir kaufen am Samstag ein.','შაბათს საყიდლებზე მივდივართ.'],['Wann stehst du auf?','როდის დგები?']],
 questions:[{q:'Ich stehe um acht Uhr ___.',a:['ein','auf','an'],correct:1,why:'aufstehen → ich stehe … auf.'},{q:'Wir ___ heute ein.',a:['kaufen','kauft','kaufe'],correct:0,why:'wir kaufen … ein.'}]},
{
 title:'შედარება: größer, kleiner, besser',intro:'ბევრ ზედსართავში შედარებითი ხარისხი -er დაბოლოებით მიიღება; ზოგი ფორმა არაწესიერია: gut → besser.',
 rule:'klein → kleiner · groß → größer · gut → besser',
 examples:[['Berlin ist größer als Bonn.','ბერლინი ბონზე დიდია.'],['Dieses Haus ist kleiner.','ეს სახლი უფრო პატარაა.'],['Heute geht es mir besser.','დღეს უკეთ ვარ.']],
 questions:[{q:'gut → ?',a:['guter','besser','gütest'],correct:1,why:'gut-ის შედარებითი ფორმაა besser.'},{q:'Dieses Haus ist ___ als das andere.',a:['größer','groß','große'],correct:0,why:'als-ით შედარება: größer als …'}]},
{
 title:'უარყოფა: nicht და kein',intro:'kein უარყოფს განუსაზღვრელ არტიკლთან ან უარტიკლო არსებით სახელთან დაკავშირებულ ცნებას. nicht უფრო ხშირად უარყოფს ზმნას, თვისებას ან მთლიან გამოთქმას.',
 rule:'Ich habe kein Auto. · Das ist nicht teuer.',
 examples:[['Ich habe keinen Bruder.','ძმა არ მყავს.'],['Das ist nicht schwer.','ეს რთული არ არის.'],['Wir trinken keinen Kaffee.','ყავას არ ვსვამთ.']],
 questions:[{q:'Ich habe ___ Auto.',a:['nicht','kein','keinen'],correct:1,why:'das Auto: აკუზატივში kein Auto.'},{q:'Das ist ___ teuer.',a:['nicht','keine','keinen'],correct:0,why:'ზედსართავის უარყოფა: nicht teuer.'}]},
{
 title:'Perfekt — მარტივი შესავალი',intro:'სასაუბრო წარსულში ხშირად გამოიყენება haben/sein + Partizip II. მოძრაობისა და მდგომარეობის ცვლილების ზოგ ზმნასთან გამოიყენება sein.',
 rule:'Ich habe gelernt. · Ich bin nach Hause gegangen.',
 examples:[['Ich habe gestern gelernt.','გუშინ ვისწავლე.'],['Wir haben Brot gekauft.','პური ვიყიდეთ.'],['Sie ist nach Hause gegangen.','ის სახლში წავიდა.']],
 questions:[{q:'Ich ___ Deutsch gelernt.',a:['habe','bin','hat'],correct:0,why:'lernen-ის Perfekt: ich habe gelernt.'},{q:'Sie ___ nach Hause gegangen.',a:['hat','ist','haben'],correct:1,why:'gehen-ის Perfekt: ist gegangen.'}]}
];
export function a1Grammar(level,number){return level==='A1'?grammarA1[Number(number)-1]||null:null;}
