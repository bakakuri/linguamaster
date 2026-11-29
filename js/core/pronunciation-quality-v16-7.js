/* V16.7: presentation-level transparency for dictionary phonetics.
   Nothing here generates IPA or judges a native speaker's pronunciation.
   A written Georgian reading is an approximation, not phonetic verification.
*/
export function pronunciationQuality(word){
 if(!word?.phonetic || word.v167IPAScope==='unverified_after_lexical_correction')return {
  status:'pending',readable:false,short:'IPA გადასამოწმებელია',
  message:'სიტყვის ან არტიკლის გასწორების შემდეგ ძველი გამოთქმა აღარ გამოიყენება; ახალი IPA და ქართული ფონეტიკა დადასტურებული არ არის.'
 };
 if(word.v168IPAScope==='headword_only_verified')return {
  status:'headword_checked',readable:true,short:'Duden · მხოლოდ სიტყვის IPA',
  message:'ლექსიკონური წყარო ადასტურებს მხოლოდ სიტყვის IPA-ს; არტიკლის გამოთქმა არ შედის. ქართული ტრანსკრიფცია ჯერ გადასამოწმებელია.'
 };
 if(word.v166IPAScope==='headword_only_no_article')return {
  status:'headword_checked',readable:true,short:'IPA მხოლოდ სიტყვისთვის',
  message:'ლექსიკონურ წყაროსთან შედარებულია მხოლოდ ძირითადი სიტყვის IPA. არტიკლის წარმოთქმა ამ ჩანაწერში არ შედის.'
 };
 return {
  status:'source_unverified',readable:true,short:'წყაროს IPA · გადამოწმება საჭიროა',
  message:'IPA წყაროს ჩანაწერია და დამოუკიდებლად არ შემოწმებულა. ქართული ასოებით გამოთქმა მხოლოდ მიახლოებაა; მოსმენის ღილაკი ბრაუზერის სინთეზურ ხმას იყენებს.'
 };
}
export function sentencePronunciationQuality(word){
 if(!word?.examplePhonetic)return {status:'missing',short:'წინადადების IPA/ქართული ფონეტიკა გადასამოწმებელია'};
 return {status:'source_unverified',short:'წინადადების წყაროს ფონეტიკა დამოუკიდებლად არ არის დადასტურებული'};
}
