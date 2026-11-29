/* LinguaOS V16.4: recognize unedited dictionary placeholders without hiding word translations.
   Not a linguistic correctness validator. False negatives are possible; manual proofing remains required. */
const patterns=[
 /^Wir sprechen heute über .+\.$/i,
 /^(?:Der|Die|Das) .+ wurde im Bericht erwähnt\.$/i,
 /^Der Bericht behandelt .+\.$/i,
 /^Im Text wird (?:der Begriff|der Ausdruck|das Wort|das Adjektiv|das Verb).+/i,
 /^Im (?:Unterricht|Deutschkurs) besprechen wir (?:das|den) (?:Verb|Ausdruck|Begriff|Wort).+/i,
 /^In (?:dem|diesem) Text wird (?:das|der) .+verwendet/i,
 /^Das (?:Adjektiv|Verb|Wort) .+ wird in diesem Text verwendet\.$/i,
 /^Das ist [\p{L}-]+\.$/iu,
 /^Die Person ist [\p{L}-]+\.$/iu,
 /^Die Darstellung wirkt [\p{L}-]+\.$/iu,
 /^Wir lernen heute den Ausdruck .+/i,
 /^Der Satz ist hier\.$/i,
 /^Ich sage .+\.$/i,
 /^Im Text kommt der Ausdruck .+/i,
 /^(?:Der|Die|Das) [\p{L}-]+ ist wichtig\.$/iu
];
export function isTemplateExample(sentence){
 const value=String(sentence||'').trim();
 return Boolean(value)&&patterns.some(pattern=>pattern.test(value));
}
export function exampleQuality(word){
 if(!word?.example||!word?.exampleKa)return {
  usable:false,kind:'missing',message:'მაგალითი და მისი ქართული თარგმანი ჯერ არ არის მზად.'};
 if(isTemplateExample(word.example))return {
  usable:false,kind:'template',message:'ამ სიტყვის ძველი მაგალითი შაბლონურია და რედაქტირებას ელოდება. სიტყვა და თარგმანი ხელმისაწვდომია.'};
 if(word.v168ExampleStatus)return {
  usable:true,kind:'edited_draft',message:'V16.8-ის ინდივიდუალური გერმანულ-ქართული წინადადება სარედაქციო ვერსიაა. დამოუკიდებელი ორლინგვური დამოწმება ჯერ არ ჩატარებულა, ხოლო წინადადების ტექსტური IPA მიუწვდომელია.'};
 if(word.v167ExampleStatus)return {
  usable:true,kind:'edited_draft',message:'V16.7-ის გერმანულ-ქართული მაგალითი ინდივიდუალურადაა რედაქტირებული, თუმცა დამოუკიდებელი ენობრივი დამოწმება ჯერ არ ჩატარებულა. წინადადების IPA არ არის გადამოწმებული.'};
 if(word.v166ExampleStatus)return {
  usable:true,kind:'edited_draft',message:'V16.6-ის კონტექსტური მაგალითი სარედაქციო ვერსიაა; დამოუკიდებელ გერმანულენოვან რედაქტორს ჯერ არ დაუდასტურებია. წინადადების წერილობითი IPA არ არის გადამოწმებული.'};
 if(word.v165ExampleStatus)return {
  usable:true,kind:'edited_draft',message:'V16.5-ის ახალი კონტექსტური მაგალითი — დამოუკიდებელი გერმანულენოვანი რედაქტორის შემოწმება ჯერ არ ჩატარებულა. წინადადების IPA არ არის დადასტურებული.'};
 if(word.v164ExampleStatus)return {
  usable:true,kind:'edited_draft',message:'V16.4-ის განახლებული კონტექსტური მაგალითი — დამოუკიდებელი ენობრივი გადამოწმება ჯერ არ დასრულებულა.'};
 return {usable:true,kind:'source_unverified',message:'ეს მაგალითი წყაროდანაა; დამოუკიდებელი ლინგვისტური დამოწმება არ ჩატარებულა.'};
}
