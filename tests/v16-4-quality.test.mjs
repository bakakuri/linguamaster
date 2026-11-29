import assert from 'node:assert/strict';
import {exampleQuality,isTemplateExample} from '../js/core/example-quality-v16-4.js';
const generic=[
 'Wir sprechen heute über den Bundesrat.',
 'Die Abmahnung wurde im Bericht erwähnt.',
 'Im Text wird der Begriff „Gemeinwohlbezug“ erläutert.',
 'Der Bericht behandelt die Kluft.',
 'Die Darstellung wirkt arglistig.',
 'Das ist abhängig.',
 'Der Unterricht ist wichtig.'
];
for(const phrase of generic){
 assert.equal(isTemplateExample(phrase),true,phrase);
 assert.equal(exampleQuality({example:phrase,exampleKa:'ქართული თარგმანი'}).usable,false,phrase);
}
for(const phrase of [
 'Wir gehen heute über die Brücke.',
 'Das ist ein guter Vorschlag.',
 'Die Informationen wurden gestern überprüft.',
 'Bitte schließen Sie die Tür.'
])assert.equal(isTemplateExample(phrase),false,phrase);
assert.equal(exampleQuality({example:'Die Kluft zwischen Arm und Reich wächst.',exampleKa:'სხვაობა იზრდება.'}).usable,true);
assert.equal(exampleQuality({example:'Die Kluft zwischen Arm und Reich wächst.',exampleKa:'სხვაობა იზრდება.',v164ExampleStatus:'editorial_context_draft_requires_independent_review'}).kind,'edited_draft');
assert.equal(exampleQuality({example:'',exampleKa:''}).kind,'missing');
console.log('PASS V16.4 template classifier, conservative positive/negative cases, reviewed-draft override');
