// Generated from data/german/curriculum-summary.json, V14.9.
export const lessonTotals=Object.freeze({"A1": 143, "A2": 47, "B1": 70, "B2": 73, "C1": 87, "C2": 47});
export const totalLessonCount=Object.values(lessonTotals).reduce((a,b)=>a+b,0);
export function lessonCount(level){return lessonTotals[level]||0;}
