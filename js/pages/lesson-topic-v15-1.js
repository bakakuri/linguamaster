/* 18 original advanced reading themes. Practice is formative and not part of the certificate gate. */
import {topicForLesson} from '../data/lesson-topics-v15-1.js';
import {currentUser} from '../core/store.js';
import {escapeHTML} from '../core/data.js';
const safe=value=>escapeHTML(String(value??''));
const attempts=new Map();
const key=(level,number)=>`${currentUser()?.id||'guest'}:de:${level}:${number}`;

export function advancedTopicMarkup(level,number){
 const topic=topicForLesson(level,number);if(!topic)return '';
 const choice=attempts.get(key(level,number));
 const correct=choice===topic.answer;
 return `<section class="lm-lesson-block lm-topic-reading" data-topic-level="${level}" data-topic-lesson="${number}" aria-label="დამატებითი თემატური საკითხავი">
 <div class="lm-topic-heading"><img src="assets/study/books.png" alt=""><div><span class="lm-topic-label">${level} · ${topic.isRevision?'თემის განმტკიცება':'თემატური საკითხავი'}</span><h2>${safe(topic.title)}</h2></div></div>
 <div class="lm-topic-passage" lang="de">${safe(topic.passage)}</div>
 <p class="lm-topic-translation"><b>შინაარსი ქართულად:</b> ${safe(topic.summaryKa)}</p>
 <div class="lm-topic-vocab" aria-label="თემის საკვანძო სიტყვები">${topic.glossary.map(x=>`<span>${safe(x)}</span>`).join('')}</div>
 <div class="lm-topic-check"><strong>წაკითხულის გაგება: ${safe(topic.question)}</strong>
 <div class="lm-topic-options">${topic.options.map((x,i)=>`<button type="button" data-action="lesson-topic-answer" data-choice="${i}" ${choice!==undefined?'disabled':''} class="${choice===i?(correct?'is-correct':'is-incorrect'):''}">${safe(x)}</button>`).join('')}</div>
 <div class="lm-topic-feedback" role="status">${choice!==undefined?`<p>${correct?'✓ სწორია — გაგება დადასტურდა.':'✗ კიდევ ერთხელ გადაიკითხე ტექსტი.'} <b>სწორი პასუხი:</b> ${safe(topic.options[topic.answer])}</p>`:''}</div></div>
 <p class="lm-topic-prompt"><b>✍ წერა:</b> ${safe(topic.writingPrompt)}</p>
 <p class="lm-topic-prompt"><b>🎙 საუბარი:</b> ${safe(topic.speakingPrompt)}</p>
 <p class="lm-topic-note">ამ ტექსტისა და ტესტის წყარო LinguaOS-ის სარედაქციო მასალაა; ეს არ არის ოფიციალური CEFR გამოცდა. კითხვაზე პასუხი სასწავლო პრაქტიკაა და არ ცვლის გაკვეთილის დასრულების მოთხოვნებს.</p>
 </section>`;
}
export function advancedTopicAction(d,root,level,number){
 const block=root.querySelector('.lm-topic-reading');
 const topic=topicForLesson(level,number);
 if(!block||!topic||block.dataset.topicLevel!==level||Number(block.dataset.topicLesson)!==Number(number))return false;
 const idx=Number(d.choice);
 if(!Number.isInteger(idx)||idx<0||idx>=topic.options.length||attempts.has(key(level,number)))return true;
 attempts.set(key(level,number),idx);
 for(const b of block.querySelectorAll('[data-action="lesson-topic-answer"]')){
  b.disabled=true;const picked=Number(b.dataset.choice);
  b.classList.toggle('is-correct',picked===topic.answer);
  b.classList.toggle('is-incorrect',picked===idx&&idx!==topic.answer);
 }
 const feedback=block.querySelector('.lm-topic-feedback');
 if(feedback)feedback.textContent=idx===topic.answer?'✓ სწორია! ტექსტის მთავარი აზრი სწორად გაიგე.':`✗ სწორია: ${topic.options[topic.answer]}. შეადარე პასუხი ტექსტის აზრს.`;
 return true;
}
