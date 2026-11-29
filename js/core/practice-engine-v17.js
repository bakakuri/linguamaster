/* V17.0: deterministic, offline-capable exercise primitives.
   Never infer or fabricate a new translation from a lemma. */
export const normalizeAnswer=(text)=>String(text??'').normalize('NFC')
 .toLocaleLowerCase('de-DE').replace(/ß/g,'ss')
 .replace(/[\p{P}\p{S}]/gu,' ').replace(/\s+/g,' ').trim();
export const matchesAnswer=(given,expected)=>normalizeAnswer(given)===normalizeAnswer(expected);
export function translationChoices(words,target,count=4,seed=0){
 const correct=String(target?.translation||'').trim();
 const others=[...new Set(words.map(w=>String(w.translation||'').trim()).filter(x=>x&&x!==correct))];
 const picks=[correct];
 for(let n=0;n<others.length&&picks.length<count;n++){
  const choice=others[((seed*17+n)%others.length+others.length)%others.length];if(!picks.includes(choice))picks.push(choice);
 }
 return picks.length<2?[]:picks.map((x,i)=>({value:x,key:i})).sort((a,b)=>((a.key*17+seed*11)%picks.length)-((b.key*17+seed*11)%picks.length)).map(x=>x.value);
}
export function sentenceTokens(example,index=0){
 const tokens=String(example||'').trim().split(/\s+/).filter(Boolean);
 if(tokens.length<3||tokens.length>18)return [];
 const ordered=tokens.map((text,id)=>({text,id}));
 // A deterministic Fisher–Yates permutation, with a forced rotation if it is already correct.
 const mixed=[...ordered];let n=(index+1)*73856093;
 for(let i=mixed.length-1;i>0;i--){n=(Math.imul(n,1664525)+1013904223)>>>0;const j=n%(i+1);[mixed[i],mixed[j]]=[mixed[j],mixed[i]];}
 if(mixed.every((x,i)=>x.id===i))mixed.push(mixed.shift());
 return mixed;
}
export const sentenceFromIds=(tiles,ids)=>ids.map(id=>tiles.find(x=>x.id===id)?.text||'').join(' ').trim();
export const isCorrectOrder=(ids,length)=>ids.length===length&&ids.every((value,i)=>value===i);
export const spellingTask=(word)=>({prompt:String(word?.translation||''),answer:String(word?.term||'')});
export const correctionBank=Object.freeze({
 A1:[['Ich gehen heute zur Schule.','Ich gehe heute zur Schule.','ich + gehen → gehe'],['Er haben ein neues Buch.','Er hat ein neues Buch.','er + haben → hat'],['Wir ist heute zu Hause.','Wir sind heute zu Hause.','wir + sein → sind']],
 A2:[['Ich habe gestern nach Berlin fahren.','Ich bin gestern nach Berlin gefahren.','fahren (Ortswechsel): sein + Partizip II'],['Wenn ich Zeit habe, ich komme mit.','Wenn ich Zeit habe, komme ich mit.','Im Hauptsatz steht das finite Verb an Position zwei'],['Ich interessiere mich an Musik.','Ich interessiere mich für Musik.','sich interessieren für + Akkusativ']],
 B1:[['Obwohl es regnet, aber wir gehen spazieren.','Obwohl es regnet, gehen wir spazieren.','Obwohl leitet einen Nebensatz ein; aber entfällt'],['Ich freue mich darauf, dich wieder sehen.','Ich freue mich darauf, dich wiederzusehen.','zu-Infinitiv: wiederzusehen'],['Er hat mir gesagt, dass er kommt morgen.','Er hat mir gesagt, dass er morgen kommt.','Im dass-Satz steht das finite Verb am Ende']],
 B2:[['Wegen dem schlechten Wetter fiel die Fahrt aus.','Wegen des schlechten Wetters fiel die Fahrt aus.','Formaler Standard: wegen + Genitiv'],['Das Ergebnis hängt von mehrere Faktoren ab.','Das Ergebnis hängt von mehreren Faktoren ab.','abhängen von + Dativ'],['Je mehr wir üben, desto wir werden sicherer.','Je mehr wir üben, desto sicherer werden wir.','Nach desto folgt der Komparativ']],
 C1:[['Die Maßnahmen bedürfen einer sorgfältigen Prüfung nicht.','Die Maßnahmen bedürfen keiner sorgfältigen Prüfung.','bedürfen + Genitiv; Negation mit kein'],['Er ist sich die Risiken bewusst.','Er ist sich der Risiken bewusst.','sich einer Sache bewusst sein + Genitiv'],['Die Entscheidung wurde trotz die Einwände getroffen.','Die Entscheidung wurde trotz der Einwände getroffen.','trotz + Genitiv (formaler Standard)']],
 C2:[['Es entbehrt jegliche Grundlage.','Es entbehrt jeglicher Grundlage.','entbehren + Genitiv'],['Er rühmte sich seine Erfolge.','Er rühmte sich seiner Erfolge.','sich einer Sache rühmen + Genitiv'],['Der Vorschlag steht außer jeder Zweifel.','Der Vorschlag steht außer jedem Zweifel.','außer + Dativ']]
});
export function correctionFor(level='A1',index=0){const bank=correctionBank[level]||correctionBank.A1;const [wrong,right,explanation]=bank[((index%bank.length)+bank.length)%bank.length];return {wrong,right,explanation};}
export function dailySrsPlan(words,records={},now=Date.now(),newLimit=12,reviewLimit=20){
 const due=[],fresh=[];let completed=0;
 const today=new Date(now).toLocaleDateString('sv-SE');
 for(const word of words){
  if(!word?.id)continue;
  const row=records[word.id];
  if(row&&Number(row.review_count)>0){
   const at=Date.parse(row.due_at||'');
   if(!Number.isFinite(at)||at<=now)due.push({word,at:Number.isFinite(at)?at:0});
   if(row.last_reviewed_at&&new Date(row.last_reviewed_at).toLocaleDateString('sv-SE')===today)completed++;
  }else fresh.push(word);
 }
 due.sort((a,b)=>a.at-b.at);
 return {due:due.slice(0,reviewLimit).map(x=>x.word),dueTotal:due.length,newWords:fresh.slice(0,newLimit),newTotal:fresh.length,completedToday:completed};
}
export const fillBank=Object.freeze({
 A1:[['Ich ___ in Berlin.','wohne','ich + wohnen → wohne'],['Wir ___ Deutsch.','lernen','wir + lernen → lernen'],['Er ___ eine Schwester.','hat','er + haben → hat'],['Du ___ sehr freundlich.','bist','du + sein → bist']],
 A2:[['Ich habe gestern einen Brief ___.','geschrieben','Perfekt: haben + geschrieben'],['Wenn es regnet, ___ wir zu Hause.','bleiben','Nach dem Nebensatz steht das Verb zuerst'],['Sie interessiert sich ___ Kunst.','für','sich interessieren für + Akkusativ']],
 B1:[['Obwohl er müde ist, ___ er weiter.','arbeitet','Obwohl-Nebensatz vor Hauptsatz: Verb an Position eins'],['Ich freue mich ___ deinen Besuch.','auf','sich freuen auf + Akkusativ'],['Sie hat gesagt, ___ sie später kommt.','dass','Konjunktion dass']],
 B2:[['Die Entscheidung hängt ___ mehreren Faktoren ab.','von','abhängen von + Dativ'],['Er besteht ___ einer schriftlichen Bestätigung.','auf','bestehen auf + Dativ'],['Die Einführung führte ___ sinkenden Kosten.','zu','führen zu + Dativ']],
 C1:[['Wir bedürfen ___ sorgfältigen Analyse.','einer','bedürfen + Genitiv'],['Der Ausschuss setzte sich ___ dem Antrag auseinander.','mit','sich auseinandersetzen mit + Dativ'],['Sie ist sich ___ Folgen bewusst.','der','sich einer Sache bewusst sein + Genitiv']],
 C2:[['Der Bericht entbehrt ___ nachvollziehbaren Begründung.','einer','entbehren + Genitiv'],['Er rühmte sich ___ besonderen Verdienste.','seiner','sich einer Sache rühmen + Genitiv'],['Das Urteil hält einer kritischen Prüfung ___.','stand','standhalten — trennbares Verb']]
});
export function fillFor(level='A1',index=0){const b=fillBank[level]||fillBank.A1;const [prompt,answer,hint]=b[((index%b.length)+b.length)%b.length];return {prompt,answer,hint};}
