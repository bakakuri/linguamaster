/* LinguaOS V14.8: editorial A2 grammar curriculum (not from the supplied lexicon).
   All examples are bilingual and each assessment tests recognition, production and word order.
   Every question has one canonical answer; variants are accepted where explicitly listed. */
const raw=[
 {
 title:'დატივი: ვის? რასთან?',intro:'დატივით ხშირად აღინიშნება ადამიანი, რომელსაც რაღაცას ვაძლევთ ან ვეხმარებით. mit, bei, nach, von, zu ყოველთვის დატივს მოითხოვს.',rule:'der → dem · die → der · das → dem · die (მრავლ.) → den',
 examples:[['Ich helfe dem Nachbarn.','მეზობელს ვეხმარები.'],['Ich fahre mit der Bahn.','მატარებლით მივდივარ.'],['Wir sprechen mit den Kindern.','ბავშვებს ვესაუბრებით.']],
 choice:['Ich helfe ___ Mann.',['den','dem','der'],1,'helfen დატივს მოითხოვს: dem Mann.'],fill:['Ich spreche mit ___ Frau.','der','mit + დატივი; die Frau → der Frau.'],order:['Ich helfe dem Nachbarn.','Ich helfe dem Nachbarn.','წინადადებაში უღლებული ზმნა მეორე ადგილზეა.']
 },
 {
 title:'Perfekt: haben + Partizip II',intro:'წარსულში მომხდარ მოქმედებაზე საუბრისას ხშირად გამოიყენება haben + Partizip II. პირიანი haben მეორე პოზიციაზე დგას, Partizip II — ბოლოში.',rule:'ich habe gearbeitet · er hat gekauft · wir haben geschrieben',
 examples:[['Ich habe gestern gearbeitet.','გუშინ ვიმუშავე.'],['Er hat einen Brief geschrieben.','მან წერილი დაწერა.'],['Wir haben Brot gekauft.','პური ვიყიდეთ.']],
 choice:['Ich ___ gestern gearbeitet.',['bin','habe','hat'],1,'arbeiten-ის Perfekt: ich habe gearbeitet.'],fill:['Wir haben Brot ___.','gekauft','kaufen → gekauft; Partizip II ბოლოსაა.'],order:['Er hat einen Brief geschrieben.','Er hat einen Brief geschrieben.','haben მეორე ადგილას, geschrieben — ბოლოში.']
 },
 {
 title:'შედარებითი ხარისხი და als',intro:'ორი საგნის შედარებისას გამოიყენება ზედსართავის -er ფორმა და als. ზოგიერთ ფორმას ფუძე ეცვლება.',rule:'schnell → schneller · kalt → kälter · gut → besser',
 examples:[['Der Zug ist schneller als der Bus.','მატარებელი ავტობუსზე სწრაფია.'],['Heute ist es kälter als gestern.','დღეს გუშინდელზე ცივა.'],['Mein Zimmer ist größer.','ჩემი ოთახი უფრო დიდია.']],
 choice:['Der Zug ist ___ als der Bus.',['schnell','schneller','schnelle'],1,'შედარებითი ხარისხი: schneller als.'],fill:['Heute ist es ___ als gestern.','kälter','kalt → kälter (უმლაუტით).'],order:['Der Zug ist schneller als der Bus.','Der Zug ist schneller als der Bus.','als ორი შესადარებელი საგნის შორის დგას.']
 },
 {
 title:'Präteritum: war და hatte',intro:'ყოფნა (sein) და ქონა (haben) ხშირად გამოიყენება Präteritum-ში, განსაკუთრებით წარსული სიტუაციების აღწერისას.',rule:'ich war · du warst · wir waren · ich hatte · wir hatten',
 examples:[['Ich war gestern krank.','გუშინ ავად ვიყავი.'],['Wir hatten wenig Zeit.','ცოტა დრო გვქონდა.'],['Warst du zu Hause?','სახლში იყავი?']],
 choice:['Gestern ___ ich müde.',['bin','war','waren'],1,'ich war — წარსული ფორმაა.'],fill:['Wir ___ keine Zeit.','hatten','wir + haben-ის Präteritum არის hatten.'],order:['Gestern war ich zu Hause.','Gestern war ich zu Hause.','დროის გარემოებამ შეიძლება პირველი ადგილი დაიკავოს.']
 },
 {
 title:'მიზეზი: weil და ზმნა ბოლოში',intro:'weil ნიშნავს „რადგან“. weil-ით დაწყებულ დამოკიდებულ წინადადებაში პირიანი ზმნა ბოლოში გადადის.',rule:'Ich bleibe zu Hause, weil ich krank bin.',
 examples:[['Ich lerne, weil ich eine Prüfung habe.','ვსწავლობ, რადგან გამოცდა მაქვს.'],['Sie bleibt zu Hause, weil sie krank ist.','ის სახლში რჩება, რადგან ავადაა.'],['Wir gehen nicht, weil es regnet.','არ მივდივართ, რადგან წვიმს.']],
 choice:['Ich bleibe zu Hause, weil ich müde ___.',['ist','bin','bist'],1,'weil-ის ნაწილში ზმნა ბოლოსაა: ... ich müde bin.'],fill:['Ich lerne, weil ich morgen arbeiten ___.','muss','მოდალური ზმნა დამოკიდებული წინადადების ბოლოს: muss.'],order:['Ich bleibe zu Hause, weil ich krank bin.','Ich bleibe zu Hause, weil ich krank bin.','weil-ის შემდეგ პირიანი ზმნა — bin — ბოლოში დგას.']
 },
 {
 title:'აზრის გადმოცემა: dass',intro:'dass ნიშნავს „რომ“. შემდგომ დამოკიდებულ წინადადებაში უღლებული ზმნა ბოლოში დგას.',rule:'Ich glaube, dass er heute kommt.',
 examples:[['Sie sagt, dass sie morgen kommt.','ამბობს, რომ ხვალ მოვა.'],['Ich weiß, dass du recht hast.','ვიცი, რომ მართალი ხარ.'],['Wir hoffen, dass es klappt.','იმედი გვაქვს, რომ გამოვა.']],
 choice:['Ich denke, dass er morgen ___.',['kommt','kommen','komme'],0,'dass-წინადადების ბოლოში ზმნაა: er kommt.'],fill:['Sie sagt, dass sie morgen ___.','kommt','dass-ით დაკავშირებულ წინადადებაში ზმნა ბოლოშია.'],order:['Ich weiß, dass du recht hast.','Ich weiß, dass du recht hast.','დამოკიდებულ ნაწილში hast ბოლოს დგას.']
 },
 {
 title:'პირობა: wenn',intro:'wenn ნიშნავს „თუ“ ან განმეორებითი „როდესაც“. wenn-ნაწილში პირიანი ზმნა ბოლოში გადადის.',rule:'Wenn ich Zeit habe, lerne ich Deutsch.',
 examples:[['Wenn es regnet, bleiben wir zu Hause.','თუ იწვიმებს, სახლში დავრჩებით.'],['Wenn ich Zeit habe, rufe ich an.','თუ დრო მექნება, დავრეკავ.'],['Ich bin froh, wenn du kommst.','მიხარია, როცა მოდიხარ.']],
 choice:['Wenn ich Zeit ___, komme ich.',['hat','habe','haben'],1,'ich habe; wenn-ის ნაწილში habe ბოლოშია.'],fill:['Wenn es regnet, ___ wir zu Hause.','bleiben','მთავარი ნაწილის დასაწყისში ზმნაა: bleiben wir.'],order:['Wenn ich Zeit habe, lerne ich Deutsch.','Wenn ich Zeit habe, lerne ich Deutsch.','დამოკიდებული წინადადების შემდეგ მთავარ ნაწილს ზმნა იწყებს.']
 },
 {
 title:'უკუქცევითი ზმნები: sich freuen',intro:'ზოგ ზმნასთან საჭიროა უკუქცევითი ნაცვალსახელი (mich, dich, sich, uns...). ის პირის მიხედვით იცვლება.',rule:'ich freue mich · du freust dich · er freut sich',
 examples:[['Ich freue mich auf den Urlaub.','შვებულებას მოუთმენლად ველოდები.'],['Du interessierst dich für Musik.','მუსიკით ინტერესდები.'],['Wir treffen uns morgen.','ხვალ შევხვდებით ერთმანეთს.']],
 choice:['Ich freue ___.',['dich','mich','sich'],1,'ich → mich.'],fill:['Du ___ dich für Kunst.','interessierst','du interessierst dich.'],order:['Ich interessiere mich für Kunst.','Ich interessiere mich für Kunst.','sich interessieren für → mich für Kunst.']
 },
 {
 title:'დაშორებადი ზმნები და Perfekt',intro:'დაშორებადი ზმნის თავსართი აწმყოში ბოლოში დგას, Perfekt-ში კი Partizip II-ში შედის.',rule:'anrufen → ich rufe ... an → ich habe ... angerufen',
 examples:[['Ich rufe dich morgen an.','ხვალ დაგირეკავ.'],['Er hat seine Freundin angerufen.','მან შეყვარებულს/მეგობარ გოგოს დაურეკა.'],['Wir stehen um sieben auf.','შვიდ საათზე ვდგებით.']],
 choice:['Ich rufe dich morgen ___.',['auf','an','ein'],1,'anrufen → ich rufe ... an.'],fill:['Ich stehe früh ___.','auf','aufstehen → ich stehe ... auf.'],order:['Ich rufe dich heute Abend an.','Ich rufe dich heute Abend an.','თავსართი an ბოლოშია.']
 },
 {
 title:'ადგილი თუ მიმართულება? Wechselpräpositionen',intro:'an, auf, in, unter და ზოგი სხვა წინდებული ადგილისთვის დატივს, მიმართულებისთვის კი აკუზატივს მოითხოვს.',rule:'Wo? auf dem Tisch · Wohin? auf den Tisch',
 examples:[['Das Buch liegt auf dem Tisch.','წიგნი მაგიდაზე დევს.'],['Ich lege das Buch auf den Tisch.','წიგნს მაგიდაზე ვდებ.'],['Das Bild hängt an der Wand.','სურათი კედელზე ჰკიდია.']],
 choice:['Ich lege das Buch auf ___ Tisch.',['dem','den','der'],1,'მიმართულება: auf den Tisch (Akkusativ).'],fill:['Das Bild hängt an ___ Wand.','der','მდებარეობა: an der Wand (Dativ).'],order:['Das Buch liegt auf dem Tisch.','Das Buch liegt auf dem Tisch.','Wo? → auf dem Tisch.']
 },
 {
 title:'კუთვნილებითი სიტყვები დატივში',intro:'mein/dein/sein და სხვა კუთვნილებითი სიტყვები ბრუნვასა და სქესს ეწყობიან. დატივში: meinem, meiner, meinen.',rule:'mit meinem Vater · bei meiner Mutter · mit meinen Freunden',
 examples:[['Ich spreche mit meinem Vater.','მამაჩემს ვესაუბრები.'],['Sie ist bei ihrer Mutter.','ის დედასთანაა.'],['Wir gehen mit unseren Freunden.','მეგობრებთან ერთად მივდივართ.']],
 choice:['Ich fahre mit ___ Vater.',['mein','meinem','meine'],1,'mit + Dativ; meinem Vater.'],fill:['Sie spricht mit ___ Mutter.','ihrer','die Mutter დატივში: ihrer Mutter.'],order:['Ich spreche mit meinem Vater.','Ich spreche mit meinem Vater.','mit-ის შემდეგ კუთვნილებითი სიტყვა დატივშია.']
 },
 {
 title:'მოდალური ზმნები: müssen და dürfen',intro:'müssen გამოხატავს აუცილებლობას, dürfen — ნებართვას. ორივეს შემდეგ ინფინიტივი წინადადების ბოლოსაა.',rule:'Ich muss arbeiten. · Hier darf man nicht rauchen.',
 examples:[['Wir müssen früh aufstehen.','ადრე უნდა ავდგეთ.'],['Hier darf man nicht rauchen.','აქ მოწევა აკრძალულია.'],['Darf ich das Fenster öffnen?','შეიძლება ფანჯარა გავაღო?']],
 choice:['Hier ___ man nicht rauchen.',['darf','muss','kannst'],0,'darf man nicht = ნებადართული არ არის.'],fill:['Wir ___ morgen früh aufstehen.','müssen','wir müssen.'],order:['Hier darf man nicht rauchen.','Hier darf man nicht rauchen.','მოდალური ზმნა წინ, ძირითადი ზმნა ბოლოს.']
 },
 {
 title:'zu + ინფინიტივი',intro:'ზოგ ზმნასა და გამოთქმასთან გამოიყენება zu + ინფინიტივი: versuchen, Zeit haben, vorhaben. დაშორებად ზმნაში zu თავსართსა და ფუძეს შორის დგება.',rule:'Ich versuche, Deutsch zu lernen. · Ich plane, früh aufzustehen.',
 examples:[['Ich versuche, pünktlich zu kommen.','ვცდილობ დროულად მისვლას.'],['Sie hat vor, morgen zu lernen.','ის ხვალ სწავლას აპირებს.'],['Wir haben Zeit, etwas zu essen.','დრო გვაქვს, რომ რამე ვჭამოთ.']],
 choice:['Ich versuche, Deutsch ___ lernen.',['um','zu','an'],1,'versuchen + zu + Infinitiv.'],fill:['Ich habe vor, morgen früher ___ gehen.','zu','zu gehen — ინფინიტიური კონსტრუქცია.'],order:['Ich versuche, pünktlich zu kommen.','Ich versuche, pünktlich zu kommen.','zu დგას ინფინიტივის წინ.']
 },
 {
 title:'თავაზიანი თხოვნა: könnte და hätte',intro:'Konjunktiv II-ის ფორმები könnte/könnten და hätte თავაზიან სურვილსა და თხოვნას გამოხატავს.',rule:'Könnten Sie mir helfen? · Ich hätte gern einen Kaffee.',
 examples:[['Könnten Sie mir bitte helfen?','შეგიძლიათ, დამეხმაროთ?'],['Ich hätte gern einen Tee.','ერთი ჩაი მინდა, თუ შეიძლება.'],['Könntest du das wiederholen?','შეგეძლო ამის გამეორება?']],
 choice:['Ich ___ gern einen Kaffee.',['habe','hätte','hatte'],1,'Ich hätte gern... = თავაზიანი სურვილი.'],fill:['___ Sie mir bitte helfen?','Könnten','ფორმალური მიმართვა: Könnten Sie...?'],order:['Ich hätte gern einen Kaffee.','Ich hätte gern einen Kaffee.','hätte gern გამოხატავს თავაზიან სურვილს.']
 },
 {
 title:'ზედსართავის დაბოლოებები',intro:'როდესაც ზედსართავი არსებით სახელს წინ უსწრებს, დაბოლოება დამოკიდებულია არტიკლსა და ბრუნვაზე. განსაზღვრული არტიკლის შემდეგ ხშირად -e/-en გვხვდება.',rule:'der rote Mantel · den roten Mantel · die neuen Schuhe',
 examples:[['Ich suche den roten Mantel.','წითელ პალტოს ვეძებ.'],['Die neue Wohnung ist hell.','ახალი ბინა ნათელია.'],['Ich kaufe die schwarzen Schuhe.','შავ ფეხსაცმელებს ვყიდულობ.']],
 choice:['Ich suche den ___ Mantel.',['rote','roten','rot'],1,'den + მამრობითი Akkusativ → roten.'],fill:['Ich kaufe die ___ Schuhe.','neuen','მრავლობითში განსაზღვრული არტიკლის შემდეგ: neuen.'],order:['Ich sehe den kleinen Hund.','Ich sehe den kleinen Hund.','den + kleinen Hund.']
 },
 {
 title:'ქვეყნები და მიმართულებები',intro:'ქვეყნების უმრავლესობასთან მიმართულებისთვის გამოიყენება nach; არტიკლიან სახელებთან — in + აკუზატივი. Herkunft: aus + დატივი.',rule:'nach Deutschland · in die Schweiz · aus der Schweiz',
 examples:[['Wir fahren nach Deutschland.','გერმანიაში მივდივართ.'],['Sie fährt in die Schweiz.','ის შვეიცარიაში მიდის.'],['Er kommt aus der Schweiz.','ის შვეიცარიიდანაა.']],
 choice:['Sie fährt ___ Schweiz.',['nach','in die','aus der'],1,'die Schweiz არტიკლიანია: in die Schweiz.'],fill:['Wir fahren ___ Deutschland.','nach','ქვეყნის არტიკლის გარეშე: nach Deutschland.'],order:['Er kommt aus der Schweiz.','Er kommt aus der Schweiz.','aus + Dativ: aus der Schweiz.']
 },
 {
 title:'მიმართებითი წინადადება: der, die, das',intro:'მიმართებითი წინადადება დამატებით განმარტავს არსებით სახელს. ნომინატივში მიმართებითი ნაცვალსახელი ეწყობა სახელის სქესსა და რიცხვს.',rule:'Der Mann, der dort steht, ist mein Lehrer.',
 examples:[['Die Frau, die hier wohnt, ist nett.','ქალი, რომელიც აქ ცხოვრობს, კეთილია.'],['Das Buch, das auf dem Tisch liegt, ist neu.','წიგნი, რომელიც მაგიდაზე დევს, ახალია.'],['Der Mann, der dort steht, wartet.','კაცი, რომელიც იქ დგას, ელოდება.']],
 choice:['Die Frau, ___ hier wohnt, ist nett.',['der','das','die'],2,'die Frau → die (Nominativ).'],fill:['Das Buch, ___ hier liegt, ist neu.','das','das Buch → das.'],order:['Der Mann, der dort steht, wartet.','Der Mann, der dort steht, wartet.','მიმართებით ნაწილში ზმნა ბოლოშია.']
 },
 {
 title:'ირიბი კითხვები: wo, wann, ob',intro:'ირიბ კითხვაში კითხვითი სიტყვა (ან ob — „თუ“) დამოკიდებულ წინადადებას იწყებს, ხოლო უღლებული ზმნა ბოლოში გადადის.',rule:'Weißt du, wo er wohnt? · Ich frage, ob sie kommt.',
 examples:[['Weißt du, wo er wohnt?','იცი, სად ცხოვრობს?'],['Kannst du sagen, wann der Bus kommt?','შეგიძლია მითხრა, როდის მოვა ავტობუსი?'],['Ich weiß nicht, ob er Zeit hat.','არ ვიცი, აქვს თუ არა დრო.']],
 choice:['Weißt du, wo er ___?',['wohnt','wohnen','wohnst'],0,'ირიბ შეკითხვაში wohnt დამოკიდებული ნაწილის ბოლოშია.'],fill:['Kannst du sagen, wann der Bus ___?','kommt','Bus + kommt, ბოლოს.'],order:['Ich weiß nicht, wo sie wohnt.','Ich weiß nicht, wo sie wohnt.','ირიბი შეკითხვის ბოლოს wohnt დგას.']
 },
 {
 title:'Passiv Präsens: wird + Partizip II',intro:'მოქმედების შემსრულებელზე მეტად შედეგის ხაზგასასმელად გამოიყენება Vorgangspassiv: werden-ის ფორმა + Partizip II.',rule:'Die Tür wird geöffnet. · Die Briefe werden geschrieben.',
 examples:[['Das Essen wird gekocht.','საჭმელს ამზადებენ.'],['Die Tür wird geschlossen.','კარს კეტავენ.'],['Die Briefe werden geschrieben.','წერილებს წერენ.']],
 choice:['Das Essen ___ gekocht.',['ist','wird','werden'],1,'das Essen მხოლობითია: wird gekocht.'],fill:['Die Tür ___ geschlossen.','wird','werden-ის მხოლობითი ფორმაა wird.'],order:['Das Essen wird heute gekocht.','Das Essen wird heute gekocht.','werden-ის ფორმა მეორე ადგილზეა, Partizip II ბოლოს.']
 },
 {
 title:'მომავალი: werden + ინფინიტივი',intro:'მომავლის გამოსახატავად გამოიყენება werden + ინფინიტივი. ყოველდღიურ საუბარში მომავლისთვის აწმყოც გავრცელებულია, თუ დროის გარემოება ნათელია.',rule:'Ich werde morgen arbeiten. · Wir werden bald reisen.',
 examples:[['Ich werde morgen arbeiten.','ხვალ ვიმუშავებ.'],['Wir werden im Sommer reisen.','ზაფხულში ვიმოგზაურებთ.'],['Wirst du morgen kommen?','ხვალ მოხვალ?']],
 choice:['Ich ___ morgen lernen.',['wirst','werde','werden'],1,'ich werde + Infinitiv.'],fill:['Wir ___ bald reisen.','werden','wir werden + Infinitiv.'],order:['Ich werde morgen Deutsch lernen.','Ich werde morgen Deutsch lernen.','werden პირიანი ფორმა მეორე ადგილზეა, ინფინიტივი ბოლოს.']
 }
];
export const grammarA2=raw.map((unit,i)=>({
 number:i+1,title:unit.title,intro:unit.intro,rule:unit.rule,examples:unit.examples,
 questions:[
  {type:'choice',q:unit.choice[0],a:unit.choice[1],correct:unit.choice[2],why:unit.choice[3]},
  {type:'fill',q:unit.fill[0],accepted:[unit.fill[1]],correctText:unit.fill[1],why:unit.fill[2]},
  {type:'order',q:'დაალაგე სიტყვები სწორ წინადადებად:',sentence:unit.order[0],correctText:unit.order[1],why:unit.order[2]}
 ]
}));
export function a2Grammar(level,lessonNumber){return level==='A2'?grammarA2[Number(lessonNumber)-1]||null:null;}
