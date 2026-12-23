"use strict";
const APP_VERSION = 20;
/* برنامج اللياقة والرياضة — Egy Cloud
   تطبيق ثابت بدون خطوة بناء. البيانات على الجهاز دايماً (localStorage)
   وبتتزامن مع Supabase بعد تسجيل الدخول بجوجل. */

const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const todayKey = () => new Date().toISOString().slice(0, 10);
const fmt = (n) => Math.round(Number(n) || 0).toLocaleString("ar-EG");

/* ============ العضلات والتمارين (رسوم أصلية) ============ */
const MUSCLES = {
  chest: "الصدر", back: "الضهر", legs: "الرجلين", shoulders: "الكتف",
  arms: "الدراع", traps: "الترابيس", abs: "البطن"
};
const E = (id, name, muscle, equip, move, sets, reps, tempo, factor, tip) =>
  ({ id, name, muscle, equip, move, sets, reps, tempo, factor, tip });
const EXERCISES = [
  E("bench-press", "بنش برس بالبار", "chest", "barbell", "push", 4, "6-10", "3-1-1", 0.75, "نزّل البار لأسفل الصدر بتحكم وادفع لفوق من غير ما تقفل كوعك بعنف."),
  E("incline-db", "بنش مائل بالدمبل", "chest", "dumbbell", "push", 3, "8-12", "3-1-1", 0.32, "ميل الكرسي ٣٠ درجة، والدمبل ينزل جنب أعلى الصدر."),
  E("chest-fly", "تفتيح صدر بالكابل", "chest", "cable", "fly", 3, "12-15", "3-1-2", 0.22, "كوعك مثني سنة صغيرة ثابتة، وحضن الحركة كأنك بتحضن برميل."),
  E("push-up", "ضغط أرضي", "chest", "body", "push", 3, "12-20", "2-1-1", 0, "جسمك خط واحد من راسك لكعبك، وصدرك يقرب من الأرض."),
  E("machine-press", "دفع صدر على الجهاز", "chest", "machine", "push", 3, "10-14", "2-1-1", 0.6, "ظبط الكرسي بحيث المقبض في مستوى نص صدرك."),
  E("dips", "متوازي للصدر", "chest", "body", "push", 3, "8-12", "3-1-1", 0, "ميل جسمك لقدام سنة عشان الصدر يشتغل أكتر من الترايسبس."),
  E("deadlift", "ديدليفت", "back", "barbell", "hinge", 3, "5-8", "2-1-1", 1.1, "ضهرك مستقيم، البار لازق في رجليك، وادفع الأرض برجليك."),
  E("lat-pulldown", "سحب علوي واسع", "back", "cable", "pull", 4, "8-12", "2-1-2", 0.65, "اسحب البار لأعلى صدرك وكوعك ينزل لتحت، مش لورا."),
  E("barbell-row", "تجديف بالبار", "back", "barbell", "row", 4, "8-10", "2-1-2", 0.65, "ميل ٤٥ درجة وضهرك ثابت، اسحب البار لبطنك."),
  E("seated-row", "تجديف جالس بالكابل", "back", "cable", "row", 3, "10-14", "2-1-2", 0.55, "صدرك مفتوح، واعصر لوحين كتفك في آخر السحبة."),
  E("pull-up", "عقلة", "back", "body", "pull", 3, "5-10", "2-1-1", 0, "ابدأ من تعليق كامل واطلع لحد ما دقنك تعدي البار."),
  E("db-row", "تجديف دمبل بإيد واحدة", "back", "dumbbell", "row", 3, "10-12", "2-1-2", 0.38, "ركبتك على الكرسي، واسحب الدمبل لجنب بطنك."),
  E("squat", "سكوات بالبار", "legs", "barbell", "squat", 4, "6-10", "3-1-1", 0.95, "ركبك في اتجاه صوابع رجليك، وانزل لحد ما فخدك يبقى موازي للأرض."),
  E("leg-press", "دفع رجلين على الجهاز", "legs", "machine", "squat", 3, "10-14", "3-1-1", 1.6, "متقفلش ركبك في آخر الدفعة، وضهرك لازق في الكرسي."),
  E("romanian", "ديدليفت روماني", "legs", "barbell", "hinge", 3, "8-12", "3-1-1", 0.8, "ادفع وركك لورا وحس بشد العضلة الخلفية، ركبك مثنية سنة."),
  E("lunge", "طعنات بالدمبل", "legs", "dumbbell", "lunge", 3, "10 لكل رجل", "2-1-1", 0.28, "خطوة واسعة، وجسمك مستقيم، وانزل عمودي لتحت."),
  E("leg-curl", "ثني رجلين خلفي", "legs", "machine", "hinge", 3, "12-15", "2-1-2", 0.4, "اعصر العضلة الخلفية ثانية في آخر الحركة."),
  E("calf-raise", "سمانة واقف", "legs", "machine", "calf", 4, "12-18", "2-2-1", 0.7, "اطلع على صوابعك لأعلى نقطة واثبت ثانيتين."),
  E("ohp", "ضغط كتف بالبار", "shoulders", "barbell", "overhead", 4, "6-10", "2-1-1", 0.45, "شد بطنك ومؤخرتك، وادفع البار فوق راسك في خط مستقيم."),
  E("db-shoulder", "ضغط كتف بالدمبل", "shoulders", "dumbbell", "overhead", 3, "8-12", "2-1-1", 0.24, "الدمبل يبدأ في مستوى ودنك ويطلع فوق راسك."),
  E("lateral-raise", "رفرفة جانبية", "shoulders", "dumbbell", "lateral", 4, "12-18", "2-1-2", 0.1, "ارفع بكوعك مش بإيدك، ولحد مستوى الكتف بس."),
  E("rear-delt", "رفرفة خلفية", "shoulders", "dumbbell", "fly", 3, "12-16", "2-1-2", 0.09, "ميل لقدام وافتح دراعك على الجنب عشان الكتف الخلفي."),
  E("face-pull", "سحب للوش بالحبل", "shoulders", "cable", "pull", 3, "14-18", "2-1-2", 0.25, "اسحب الحبل لجبينك وكوعك عالي، ممتاز لصحة الكتف."),
  E("barbell-curl", "بايسبس بالبار", "arms", "barbell", "curl", 3, "8-12", "2-1-2", 0.32, "كوعك لازق في جنبك، ومتزقش بضهرك."),
  E("db-curl", "بايسبس بالدمبل", "arms", "dumbbell", "curl", 3, "10-14", "2-1-2", 0.15, "لف معصمك وانت طالع واعصر البايسبس فوق."),
  E("hammer-curl", "هامر كيرل", "arms", "dumbbell", "curl", 3, "10-14", "2-1-2", 0.15, "قبضة محايدة، بيبني سمك الدراع والساعد."),
  E("triceps-pushdown", "ترايسبس بالكابل", "arms", "cable", "extension", 3, "10-15", "2-1-2", 0.3, "كوعك ثابت جنبك، وافرد دراعك لتحت بالكامل."),
  E("overhead-ext", "ترايسبس فوق الراس", "arms", "dumbbell", "extension", 3, "10-14", "3-1-1", 0.18, "كوعك قريب من راسك، وانزل ورا راسك بتحكم."),
  E("close-grip", "بنش قبضة ضيقة", "arms", "barbell", "push", 3, "8-12", "2-1-1", 0.6, "قبضة بعرض الكتف، وكوعك قريب من جسمك."),
  E("shrug", "شراجز بالدمبل", "traps", "dumbbell", "shrug", 4, "12-16", "1-2-2", 0.4, "ارفع كتفك لودانك واثبت ثانيتين، من غير لف."),
  E("upright-row", "سحب عمودي", "traps", "barbell", "pull", 3, "10-14", "2-1-2", 0.35, "اسحب البار لحد أسفل صدرك وكوعك أعلى من معصمك."),
  E("farmer-carry", "مشي المزارع", "traps", "dumbbell", "calf", 3, "٤٠ متر", "مشي ثابت", 0.5, "امسك دمبل تقيل وامشِ بضهر مستقيم وكتف مشدود."),
  E("crunch", "كرنش بطن", "abs", "body", "crunch", 3, "14-20", "2-1-2", 0, "لف ضهرك العلوي بس، ومتشدش رقبتك بإيدك."),
  E("leg-raise", "رفع رجلين معلق", "abs", "body", "crunch", 3, "10-15", "2-1-2", 0, "ارفع رجليك من غير مرجحة، ولف حوضك لفوق."),
  E("cable-crunch", "كرنش بالكابل", "abs", "cable", "crunch", 3, "12-16", "2-1-2", 0.35, "انزل بضهرك ملفوف واعصر بطنك في آخر الحركة."),
  E("plank", "بلانك", "abs", "body", "crunch", 3, "٤٥ ثانية", "ثبات", 0, "جسمك خط واحد، شد بطنك ومؤخرتك واتنفس بهدوء.")
];
const exById = (id) => EXERCISES.find((e) => e.id === id);
const exByMuscle = (m) => EXERCISES.filter((e) => e.muscle === m);
const EQUIP_AR = { barbell: "بار", dumbbell: "دمبل", cable: "كابل", machine: "جهاز", body: "وزن الجسم" };
const EQUIP_EN = { barbell: "barbell", dumbbell: "dumbbell", cable: "cable", machine: "machine", body: "bodyweight" };
/* الاسم الإنجليزي والعضلات المستهدفة (أساسية ثم مساعدة) لكل تمرين */
const EX_META = {
  "bench-press": ["Barbell Bench Press", ["الصدر", "الترايسبس", "الكتف الأمامي"]],
  "incline-db": ["Incline Dumbbell Press", ["أعلى الصدر", "الكتف الأمامي", "الترايسبس"]],
  "chest-fly": ["Cable Chest Fly", ["الصدر", "الكتف الأمامي"]],
  "push-up": ["Push-Up", ["الصدر", "الترايسبس", "البطن"]],
  "machine-press": ["Machine Chest Press", ["الصدر", "الترايسبس"]],
  "dips": ["Chest Dips", ["أسفل الصدر", "الترايسبس", "الكتف الأمامي"]],
  "deadlift": ["Deadlift", ["الضهر كله", "المؤخرة", "العضلة الخلفية", "الترابيس"]],
  "lat-pulldown": ["Lat Pulldown", ["الضهر العريض (اللاتس)", "البايسبس"]],
  "barbell-row": ["Barbell Row", ["وسط الضهر", "اللاتس", "البايسبس"]],
  "seated-row": ["Seated Cable Row", ["وسط الضهر", "اللاتس", "الكتف الخلفي"]],
  "pull-up": ["Pull-Up", ["اللاتس", "البايسبس", "الساعد"]],
  "db-row": ["Single-Arm Dumbbell Row", ["اللاتس", "وسط الضهر", "البايسبس"]],
  "squat": ["Barbell Squat", ["العضلة الأمامية", "المؤخرة", "البطن"]],
  "leg-press": ["Leg Press", ["العضلة الأمامية", "المؤخرة"]],
  "romanian": ["Romanian Deadlift", ["العضلة الخلفية", "المؤخرة", "أسفل الضهر"]],
  "lunge": ["Dumbbell Lunge", ["العضلة الأمامية", "المؤخرة", "التوازن"]],
  "leg-curl": ["Leg Curl", ["العضلة الخلفية", "السمانة"]],
  "calf-raise": ["Standing Calf Raise", ["السمانة"]],
  "ohp": ["Overhead Press", ["الكتف", "الترايسبس", "أعلى الصدر"]],
  "db-shoulder": ["Dumbbell Shoulder Press", ["الكتف", "الترايسبس"]],
  "lateral-raise": ["Lateral Raise", ["الكتف الجانبي"]],
  "rear-delt": ["Rear Delt Fly", ["الكتف الخلفي", "أعلى الضهر"]],
  "face-pull": ["Face Pull", ["الكتف الخلفي", "الترابيس", "صحة الكتف"]],
  "barbell-curl": ["Barbell Curl", ["البايسبس", "الساعد"]],
  "db-curl": ["Dumbbell Curl", ["البايسبس"]],
  "hammer-curl": ["Hammer Curl", ["البايسبس", "البراكياليس", "الساعد"]],
  "triceps-pushdown": ["Triceps Pushdown", ["الترايسبس"]],
  "overhead-ext": ["Overhead Triceps Extension", ["الترايسبس (الرأس الطويلة)"]],
  "close-grip": ["Close-Grip Bench Press", ["الترايسبس", "الصدر"]],
  "shrug": ["Dumbbell Shrug", ["الترابيس"]],
  "upright-row": ["Upright Row", ["الترابيس", "الكتف الجانبي"]],
  "farmer-carry": ["Farmer's Carry", ["الترابيس", "القبضة والساعد", "البطن"]],
  "crunch": ["Crunch", ["عضلات البطن العلوية"]],
  "leg-raise": ["Hanging Leg Raise", ["أسفل البطن", "القبضة"]],
  "cable-crunch": ["Cable Crunch", ["عضلات البطن"]],
  "plank": ["Plank", ["البطن العميقة", "الضهر", "الكتف"]]
};
const exNameEn = (ex) => (EX_META[ex.id] ? EX_META[ex.id][0] : ex.id);
const exTargets = (ex) => (EX_META[ex.id] ? EX_META[ex.id][1] : [MUSCLES[ex.muscle]]);
/* خطوات أداء عربية للتمارين الأساسية الـ36 */
const EX_STEPS_AR = {
"bench-press":["نام على الكرسي وقدميك ثابتة على الأرض ولوحين كتفك مضغوطين لتحت.","امسك البار بعرض أوسع من كتفك سنة ونزّله بتحكم لأسفل صدرك.","ادفع البار لفوق في خط مستقيم واعصر صدرك في آخر الحركة.","كرر من غير ما تقفل كوعك بعنف."],
"incline-db":["ظبط الكرسي على ميل ٣٠ درجة وامسك دمبل في كل إيد.","ارفع الدمبل فوق أعلى صدرك وكوعك مثني سنة.","نزّل الدمبل جنب أعلى صدرك بتحكم.","ادفع لفوق واعصر أعلى صدرك."],
"chest-fly":["قف بين الكابلين وامسك المقبضين وكوعك مثني سنة ثابتة.","افتح دراعك على الجنب لحد ما تحس بشد صدرك.","حضن الحركة لقدام كأنك بتحضن برميل واعصر صدرك.","ارجع ببطء من غير ما تخبط الأوزان."],
"push-up":["حط إيديك تحت كتفك وجسمك خط واحد من راسك لكعبك.","نزّل صدرك قرب الأرض وكوعك قريب من جسمك سنة.","ادفع الأرض لحد ما دراعك يفرد.","شد بطنك ومؤخرتك طول الوقت."],
"machine-press":["ظبط الكرسي بحيث المقبض في مستوى نص صدرك.","امسك المقبضين وضهرك لازق في الكرسي.","ادفع لقدام واعصر صدرك.","ارجع بتحكم لحد ما تحس بشد خفيف."],
"dips":["امسك المتوازي وارفع جسمك ودراعك مفروض.","ميل جسمك لقدام سنة ونزّل بتحكم لحد ما كوعك يبقى ٩٠ درجة.","ادفع لفوق واعصر صدرك وترايسبسك.","متخليش كتفك يطلع لودانك."],
"deadlift":["قف والبار فوق نص قدمك وامسكه بره رجليك.","ضهرك مستقيم وصدرك مفتوح والبار لازق في رجليك.","ادفع الأرض برجليك واطلع بوركك لقدام.","نزّل البار بنفس الطريق بتحكم."],
"lat-pulldown":["اقعد وامسك البار بقبضة واسعة وصدرك مفتوح.","اسحب البار لأعلى صدرك وكوعك ينزل لتحت.","اعصر ضهرك ثانية في آخر السحبة.","ارجع ببطء لحد ما دراعك يفرد."],
"barbell-row":["امسك البار وميل ٤٥ درجة وضهرك مستقيم ثابت.","اسحب البار لبطنك وكوعك قريب من جسمك.","اعصر لوحين كتفك ثانية.","نزّل البار بتحكم من غير ما ضهرك يتحرك."],
"seated-row":["اقعد وصدرك مفتوح وركبك مثنية سنة.","اسحب المقبض لبطنك وكوعك لورا.","اعصر لوحين كتفك في آخر السحبة.","ارجع ببطء ودراعك يفرد من غير ما تنحني."],
"pull-up":["امسك البار بقبضة أوسع من كتفك واتعلق بالكامل.","اسحب جسمك لفوق لحد ما دقنك تعدي البار.","نزّل بتحكم لحد التعليق الكامل.","متتمرجحش بجسمك."],
"db-row":["حط ركبتك وإيدك على الكرسي وضهرك مستقيم.","امسك الدمبل واسحبه لجنب بطنك.","اعصر ضهرك ثانية فوق.","نزّل الدمبل بتحكم وكرر، وبعدين بدّل الجنب."],
"squat":["البار على أعلى ضهرك وقدميك بعرض كتفك.","انزل بوركك لورا وركبك في اتجاه صوابع رجليك.","انزل لحد ما فخدك يبقى موازي للأرض أو أقل براحتك.","ادفع الأرض واطلع واعصر مؤخرتك فوق."],
"leg-press":["اقعد وضهرك لازق في الكرسي وقدميك على المنصة بعرض كتفك.","نزّل المنصة بتحكم لحد ما ركبك تقرب من صدرك.","ادفع برجليك من غير ما تقفل ركبك.","متخليش أسفل ضهرك يترفع عن الكرسي."],
"romanian":["امسك البار واقف وركبك مثنية سنة ثابتة.","ادفع وركك لورا ونزّل البار لازق في رجليك.","انزل لحد ما تحس بشد العضلة الخلفية وضهرك مستقيم.","اطلع بوركك لقدام واعصر مؤخرتك."],
"lunge":["امسك دمبل في كل إيد وخد خطوة واسعة لقدام.","انزل عمودي لتحت وركبتك الأمامية في اتجاه صوابعك.","ادفع بالرجل الأمامية وارجع واقف.","كرر وبدّل الرجلين، وجسمك مستقيم."],
"leg-curl":["ظبط الجهاز بحيث المحور جنب ركبتك والوسادة فوق كعبك.","اثني رجليك واعصر العضلة الخلفية ثانية.","ارجع ببطء لحد قبل فرد ركبك بالكامل.","متحركش وركك من على الكرسي."],
"calf-raise":["قف على درجة ومقدمة قدمك عليها وكعبك بره.","نزّل كعبك لتحت لحد ما تحس بشد السمانة.","اطلع على صوابعك لأعلى نقطة واثبت ثانيتين.","نزّل ببطء وكرر."],
"ohp":["امسك البار في مستوى أعلى صدرك وشد بطنك ومؤخرتك.","ادفع البار فوق راسك في خط مستقيم.","راسك تعدي لقدام سنة في آخر الحركة.","نزّل البار بتحكم لأعلى صدرك."],
"db-shoulder":["اقعد أو اقف والدمبل في مستوى ودنك.","ادفع الدمبل فوق راسك لحد ما يقربوا من بعض.","نزّل بتحكم لمستوى ودنك.","متقوسش ضهرك."],
"lateral-raise":["امسك دمبل خفيف وكوعك مثني سنة.","ارفع دراعك على الجنب بكوعك لحد مستوى الكتف.","اعصر الكتف الجانبي ثانية.","نزّل ببطء ومتتمرجحش."],
"rear-delt":["ميل لقدام وضهرك مستقيم والدمبل تحت صدرك.","افتح دراعك على الجنب وكوعك مثني سنة.","اعصر كتفك الخلفي وأعلى ضهرك.","نزّل ببطء وكرر."],
"face-pull":["ظبط الكابل في مستوى وشك وامسك الحبل بإيديك الاتنين.","اسحب الحبل لجبينك وكوعك عالي.","اعصر كتفك الخلفي ولوحين كتفك.","ارجع ببطء ودراعك يفرد."],
"barbell-curl":["امسك البار بعرض كتفك وكوعك لازق في جنبك.","ارفع البار لفوق واعصر البايسبس.","نزّل ببطء لحد ما دراعك يفرد.","متزقش بضهرك أو تتمرجح."],
"db-curl":["امسك دمبل في كل إيد وكوعك ثابت جنبك.","ارفع ولف معصمك وانت طالع واعصر البايسبس فوق.","نزّل ببطء لحد الفرد الكامل.","كرر بإيد واحدة أو الاتنين مع بعض."],
"hammer-curl":["امسك الدمبل بقبضة محايدة وكوعك جنبك.","ارفع الدمبل لكتفك من غير ما تلف معصمك.","اعصر دراعك وساعدك فوق.","نزّل ببطء وكرر."],
"triceps-pushdown":["امسك المقبض وكوعك ثابت لازق في جنبك.","افرد دراعك لتحت بالكامل واعصر الترايسبس.","ارجع ببطء لحد ما ساعدك يبقى موازي للأرض.","متحركش كوعك أو تنحني بجسمك."],
"overhead-ext":["امسك الدمبل فوق راسك بإيديك الاتنين وكوعك قريب من راسك.","نزّل الدمبل ورا راسك بتحكم.","افرد دراعك لفوق واعصر الترايسبس.","شد بطنك ومتقوسش ضهرك."],
"close-grip":["نام على الكرسي وامسك البار بعرض كتفك.","نزّل البار لأسفل صدرك وكوعك قريب من جسمك.","ادفع لفوق واعصر الترايسبس.","كرر بتحكم."],
"shrug":["امسك دمبل تقيل في كل إيد ودراعك مفروض جنبك.","ارفع كتفك لودانك على طول من غير لف.","اثبت ثانيتين فوق واعصر الترابيس.","نزّل ببطء وكرر."],
"upright-row":["امسك البار بقبضة أضيق من كتفك سنة.","اسحب البار لفوق لازق في جسمك لحد أسفل صدرك.","كوعك أعلى من معصمك طول الحركة.","نزّل ببطء، ووقف لو كتفك وجعك."],
"farmer-carry":["امسك دمبل تقيل في كل إيد واقف بضهر مستقيم.","شد كتفك وبطنك وامشِ خطوات ثابتة.","متخليش جسمك يميل على جنب.","امشِ المسافة المطلوبة وحط الدمبل بتحكم."],
"crunch":["نام على ضهرك وركبك مثنية وإيديك جنب راسك.","لف ضهرك العلوي لفوق واعصر بطنك.","متشدش رقبتك بإيدك.","نزّل ببطء وكرر."],
"leg-raise":["اتعلق في البار وجسمك ثابت من غير مرجحة.","ارفع رجليك ولف حوضك لفوق في آخر الحركة.","اعصر أسفل بطنك ثانية.","نزّل رجليك ببطء وكرر."],
"cable-crunch":["اركع قدام الكابل وامسك الحبل جنب راسك.","انزل بضهرك ملفوف واعصر بطنك.","وركك ثابت والحركة من بطنك مش دراعك.","ارجع ببطء وكرر."],
"plank":["حط ساعدك على الأرض وكوعك تحت كتفك.","جسمك خط واحد من راسك لكعبك.","شد بطنك ومؤخرتك واتنفس بهدوء.","اثبت الوقت المطلوب ومتخليش وركك ينزل."]
};
const exStepsAr = (ex) => EX_STEPS_AR[ex.id] || [ex.tip];

/* بدائل لنفس العضلة بأدوات مختلفة */
function alternativesFor(ex, limit) {
  return exByMuscle(ex.muscle)
    .filter((e) => e.id !== ex.id)
    .sort((a, b) => (a.equip === ex.equip) - (b.equip === ex.equip))
    .slice(0, limit || 4);
}

/* ============ الحالة ============ */
const LS_KEY = "fitness_state_v1";
function defaultState() {
  return {
    preview: false,
    assessment: {}, assessmentDone: false,
    program: null,           // {type:'today'|'duration'|'muscle', months, muscle, startedAt}
    logs: [],                // {date, exId, weight, reps, rpe}
    sessions: [],            // {date, title, muscles:[], sets, feeling, pain, note}
    prs: {},                 // exId -> {weight, reps, date}
    weightLog: [],           // {date, kg}
    swimLog: [],             // {date, meters, stroke}
    readiness: {},           // date -> {sleep, soreness, energy}
    insights: [],            // نصوص «اتعلمت عنك»
    favorites: [],           // ids التمارين المفضلة
    weeklyGoal: null,        // هدف جلسات الأسبوع (null = أيام خطتك)
    lastSyncAt: null,        // آخر مزامنة ناجحة مع Supabase
    updatedAt: null
  };
}
let state = loadLocal();
function normalizeState(st) {
  const out = Object.assign(defaultState(), st || {});
  if (!Array.isArray(out.favorites)) out.favorites = [];
  ["logs", "sessions", "weightLog", "swimLog", "insights"].forEach((k) => {
    if (!Array.isArray(out[k])) out[k] = [];
  });
  if (!out.prs || typeof out.prs !== "object") out.prs = {};
  if (!out.readiness || typeof out.readiness !== "object") out.readiness = {};
  if (!out.assessment || typeof out.assessment !== "object") out.assessment = {};
  return out;
}
function loadLocal() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) return normalizeState(JSON.parse(raw));
  } catch (e) { /* تخزين غير متاح */ }
  return defaultState();
}
const isFavorite = (id) => state.favorites.includes(id);
function toggleFavorite(id) {
  const i = state.favorites.indexOf(id);
  if (i >= 0) state.favorites.splice(i, 1); else state.favorites.push(id);
  save();
  return i < 0;
}
let syncTimer = null;
function save() {
  state.updatedAt = new Date().toISOString();
  try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (e) { /* تجاهل */ }
  clearTimeout(syncTimer);
  syncTimer = setTimeout(syncToCloud, 900);
}

/* ============ الدخول بجوجل عبر Supabase ============ */
const CONFIG = window.FITNESS_CONFIG || {};
const CONFIGURED = Boolean(CONFIG.SUPABASE_URL && CONFIG.SUPABASE_PUBLISHABLE_KEY);
let supabaseClient = null;
let currentUser = null;
if (CONFIGURED && window.supabase && window.supabase.createClient) {
  supabaseClient = window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_PUBLISHABLE_KEY);
}
const isCapacitor = () => Boolean(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());

async function signInGoogle() {
  if (!supabaseClient) { toast("الدخول بجوجل مش جاهز دلوقتي"); return; }
  try {
  const redirectTo = isCapacitor()
    ? "org.egycloud.fitness://login-callback"
    : window.location.origin + window.location.pathname;
  const { data, error } = await supabaseClient.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo, skipBrowserRedirect: isCapacitor() }
  });
  if (error) { toast("حصلت مشكلة في الدخول: " + error.message); return; }
  if (isCapacitor() && data && data.url) {
    const Browser = window.Capacitor.Plugins && window.Capacitor.Plugins.Browser;
    if (Browser && Browser.open) { await Browser.open({ url: data.url }); }
    else { window.location.href = data.url; }
  }
  } catch (e) { toast("حصلت مشكلة في الدخول بجوجل — حاول تاني"); }
}
async function signOut() {
  if (supabaseClient) await supabaseClient.auth.signOut();
  currentUser = null;
  state.preview = false;
  save();
  navigate("auth", null, false);
  render();
}
let syncState = "idle"; // idle | syncing | ok | error | local
async function syncToCloud() {
  if (!supabaseClient || !currentUser) { syncState = "local"; return; }
  syncState = "syncing";
  try {
    const { error } = await supabaseClient.from("fitness_state").upsert(
      { user_id: currentUser.id, data: state, updated_at: new Date().toISOString() },
      { onConflict: "user_id" }
    );
    if (error) { syncState = "error"; return; }
    syncState = "ok";
    state.lastSyncAt = new Date().toISOString();
    try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (e) { /* تجاهل */ }
    const el = document.getElementById("sync-status");
    if (el) el.textContent = syncStatusText();
  } catch (e) { syncState = "error"; /* المزامنة هتتعاد مع الحفظ الجاي */ }
}
function syncStatusText() {
  if (!CONFIGURED) return "المزامنة السحابية لسه مش مفعّلة — بياناتك محفوظة على الجهاز ده بس. استخدم النسخة الاحتياطية تحت عشان تنقلها.";
  if (!currentUser) return "إنت بتجرب من غير حساب: بياناتك على الجهاز ده بس ومش بتتزامن. سجّل دخول بجوجل عشان تتزامن، أو خد نسخة احتياطية ملف.";
  if (syncState === "syncing") return "جاري المزامنة مع حسابك…";
  if (syncState === "error") return "المزامنة فشلت آخر مرة (غالباً النت). بياناتك سليمة على الجهاز وهتتزامن تلقائياً مع الحفظ الجاي.";
  if (state.lastSyncAt) return "متزامن مع حسابك ✓ آخر مزامنة ناجحة: " + state.lastSyncAt.slice(0, 16).replace("T", " ");
  return "مسجل دخولك، والمزامنة بتتم تلقائياً بعد كل حفظ.";
}
async function loadFromCloud() {
  if (!supabaseClient || !currentUser) return;
  try {
    const { data, error } = await supabaseClient
      .from("fitness_state").select("data,updated_at").eq("user_id", currentUser.id).maybeSingle();
    if (error || !data || !data.data) { syncToCloud(); return; }
    const cloudTime = new Date(data.updated_at || 0).getTime();
    const localTime = new Date(state.updatedAt || 0).getTime();
    if (cloudTime > localTime) {
      state = normalizeState(data.data);
      try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (e) { /* تجاهل */ }
    } else {
      syncToCloud();
    }
  } catch (e) { /* نكمل بالبيانات المحلية */ }
}
function handleNativeCallback(url) {
  // org.egycloud.fitness://login-callback#access_token=...&refresh_token=...
  try {
    const hash = url.split("#")[1] || "";
    const p = new URLSearchParams(hash);
    if (p.get("error")) { toast("الدخول بجوجل مكملش — حاول تاني"); return; }
    const access = p.get("access_token"), refresh = p.get("refresh_token");
    if (access && refresh && supabaseClient) {
      supabaseClient.auth.setSession({ access_token: access, refresh_token: refresh });
    }
    const Browser = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Browser;
    if (Browser && Browser.close) Browser.close();
  } catch (e) { /* تجاهل */ }
}

/* ============ أدوات واجهة ============ */
function toast(msg) {
  const t = document.createElement("div");
  t.className = "toast"; t.setAttribute("role","status"); t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 3200);
}
function confirmModal(title, body, confirmText, onConfirm) {
  const root = $("#modal-root");
  root.innerHTML =
    '<div class="modal-back" role="dialog" aria-modal="true" aria-label="'+esc(title)+'"><div class="modal">' +
    "<h2>" + esc(title) + "</h2><p>" + esc(body) + "</p>" +
    '<div class="btn-row"><button class="btn btn-ghost" id="m-cancel">لا، خلّيني أكمل</button>' +
    '<button class="btn btn-danger" id="m-ok">' + esc(confirmText) + "</button></div></div></div>";
  $("#m-cancel").onclick = () => { root.innerHTML = ""; };
  $(".modal-back").addEventListener("click", (e) => { if (e.target.classList.contains("modal-back")) root.innerHTML = ""; });
  $("#m-ok").onclick = () => { root.innerHTML = ""; onConfirm(); };
}
function choiceCard(selected, big, sub, attrs) {
  return '<button type="button" class="choice' + (selected ? " selected" : "") + '" ' + (attrs || "") + ">" +
    '<span class="badge">✓ ده اختيارك</span>' +
    '<span class="big">' + esc(big) + ' <span class="check">✓</span></span>' +
    (sub ? '<span class="sub">' + esc(sub) + "</span>" : "") + "</button>";
}
function chip(selected, label, attrs) {
  return '<button type="button" class="chip' + (selected ? " selected" : "") + '" aria-pressed="' + Boolean(selected) + '" ' + (attrs || "") + ">" + esc(label) + "</button>";
}
function topbar(title, showBack) {
  return '<div class="topbar">' +
    (showBack ? '<button class="back-btn" data-action="back" aria-label="رجوع">→ رجوع</button>' : "") +
    '<span class="title">' + esc(title) + "</span></div>";
}
function navIcon(n){
  const paths={
    home:'<path d="M4 11 12 4l8 7v9h-6v-6H10v6H4z"/>',
    dumbbell:'<path d="M7 8v8M4 10v4M17 8v8M20 10v4M7 12h10"/>',
    grid:'<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
    chart:'<path d="M5 20V10M12 20V4M19 20v-7"/>',
    more:'<circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/>'
  };
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[n]+'</svg>';
}
function bottomNav(active) {
  const items = [
    ["home", "home", "الرئيسية"],
    ["today", "dumbbell", "تمريني"],
    ["atlas", "grid", "التمارين"],
    ["progress", "chart", "تقدمي"],
    ["more", "more", "المزيد"]
  ];
  return '<nav class="bottom-nav" aria-label="التنقل الرئيسي">' + items.map(([v, ic, label]) =>
    '<button data-nav="' + v + '"' + (active === v ? ' class="active" aria-current="page"' : "") + '><span class="ic">' + navIcon(ic) + "</span>" + label + "</button>"
  ).join("") + "</nav>";
}
function sectionHead(step, title, sub) {
  return '<div class="section-head"><span class="section-step">' + step + '</span><div><h2>' + title + '</h2>' +
    (sub ? '<p class="muted">' + sub + '</p>' : '') + '</div></div>';
}
function page(title, body, opts) {
  opts = opts || {};
  return '<main class="page' + (opts.noNav ? " no-nav" : "") + '">' +
    topbar(title, opts.back !== false) + body + "</main>" +
    (opts.noNav ? "" : bottomNav(opts.nav || ""));
}

/* الشخصية المفصلية المتحركة + المعدات (رسم أصلي) */
function equipmentSVG(equip) {
  if (equip === "barbell") return '<g stroke="#10151c" stroke-width="7" stroke-linecap="round"><line x1="70" y1="96" x2="330" y2="96"/></g>' +
    '<g fill="#2b333d"><rect x="58" y="58" width="18" height="76" rx="7"/><rect x="82" y="70" width="14" height="52" rx="6"/>' +
    '<rect x="324" y="58" width="18" height="76" rx="7"/><rect x="304" y="70" width="14" height="52" rx="6"/></g>';
  if (equip === "dumbbell") return '<g fill="#2b333d"><rect x="96" y="150" width="16" height="44" rx="6"/><rect x="288" y="150" width="16" height="44" rx="6"/></g>' +
    '<g stroke="#10151c" stroke-width="6" stroke-linecap="round"><line x1="104" y1="160" x2="104" y2="186"/><line x1="296" y1="160" x2="296" y2="186"/></g>';
  if (equip === "cable") return '<g stroke="#5a6572" stroke-width="4"><line x1="200" y1="8" x2="200" y2="70"/><line x1="200" y1="70" x2="120" y2="150"/><line x1="200" y1="70" x2="280" y2="150"/></g>' +
    '<rect x="168" y="0" width="64" height="18" rx="6" fill="#2b333d"/>';
  if (equip === "machine") return '<g fill="none" stroke="#2b333d" stroke-width="9" stroke-linecap="round"><path d="M60 300 V90 H340 V300"/></g>' +
    '<rect x="150" y="238" width="100" height="16" rx="8" fill="#5a6572"/>';
  return '<ellipse cx="200" cy="306" rx="120" ry="12" fill="rgba(16,21,28,.14)"/>';
}
function figureSVG(ex, playing, speed) {
  const dur = (2.6 / (speed || 1)).toFixed(2) + "s";
  const limb = 'stroke="#10151c" stroke-width="17" stroke-linecap="round" fill="none"';
  const limbFar = 'stroke="#7d8894" stroke-width="15" stroke-linecap="round" fill="none"';
  return '<svg class="fig' + (playing ? "" : " paused") + '" data-move="' + ex.move + '" viewBox="0 0 400 330" style="--dur:' + dur + '" role="img" aria-label="رسم متحرك لتمرين ' + esc(ex.name) + '">' +
    equipmentSVG(ex.equip) +
    '<g class="whole">' +
    // رجل بعيدة
    '<g class="limb thigh-l"><line x1="186" y1="196" x2="178" y2="252" ' + limbFar + '/>' +
    '<g class="limb shin-l"><line x1="178" y1="252" x2="176" y2="304" ' + limbFar + '/></g></g>' +
    // رجل قريبة
    '<g class="limb thigh-r"><line x1="216" y1="196" x2="226" y2="252" ' + limb + '/>' +
    '<g class="limb shin-r"><line x1="226" y1="252" x2="228" y2="304" ' + limb + '/></g></g>' +
    // الجذع والراس والدراع
    '<g class="limb torso-g">' +
    '<line x1="200" y1="198" x2="200" y2="112" stroke="#10151c" stroke-width="26" stroke-linecap="round"/>' +
    '<circle cx="200" cy="82" r="27" fill="#f2f4f7" stroke="#10151c" stroke-width="6"/>' +
    '<path d="M176 74 a27 27 0 0 1 48 0" fill="none" stroke="#10151c" stroke-width="7" stroke-linecap="round"/>' +
    '<ellipse cx="200" cy="312" rx="105" ry="11" fill="rgba(16,21,28,.18)"/>' +
    '<circle class="muscle-glow" cx="200" cy="140" r="20" fill="rgba(255,255,255,.55)"/>' +
    '<g class="limb arm-l"><line x1="188" y1="122" x2="140" y2="162" ' + limbFar + '/>' +
    '<g class="limb fore-l"><line x1="140" y1="162" x2="112" y2="196" ' + limbFar + '/></g></g>' +
    '<g class="limb arm-r"><line x1="212" y1="122" x2="262" y2="162" ' + limb + '/>' +
    '<g class="limb fore-r"><line x1="262" y1="162" x2="292" y2="196" ' + limb + '/></g></g>' +
    "</g></g></svg>";
}
function phaseText(ex) {
  const map = {
    push: ["انزل بتحكم (العضلة بتطول)", "ادفع بقوة وازفر وانت طالع"],
    fly: ["افتح دراعك وحس بالشد", "اقفل وحضن الحركة واعصر"],
    pull: ["اسحب لتحت واعصر ضهرك", "اطلع ببطء لحد التعليق الكامل"],
    row: ["اسحب لبطنك واعصر لوحين كتفك", "ارجع ببطء من غير ما ضهرك يتحرك"],
    squat: ["انزل ببطء وركبك لبره", "ادفع الأرض واطلع بقوة"],
    hinge: ["ادفع وركك لورا وحس بالشد", "شد مؤخرتك وارجع واقف"],
    curl: ["اطلع واعصر البايسبس", "انزل ببطء لحد الفرد الكامل"],
    extension: ["افرد دراعك واعصر الترايسبس", "ارجع ببطء وكوعك ثابت"],
    overhead: ["ادفع فوق راسك وازفر", "انزل بتحكم لمستوى ودنك"],
    lateral: ["ارفع بكوعك لحد مستوى الكتف", "انزل ببطء وقاوم الجاذبية"],
    shrug: ["ارفع كتفك لودانك واثبت", "انزل ببطء وحس بالشد"],
    crunch: ["لف واعصر بطنك وازفر", "ارجع ببطء من غير ما ترتاح"],
    calf: ["اطلع على صوابعك واثبت", "انزل ببطء لحد الشد الكامل"],
    lunge: ["انزل عمودي لتحت", "ادفع بكعبك واطلع"]
  };
  return map[ex.move] || map.push;
}

/* ============ التقييم: البرنامج يتعلم عنك الأول ============ */
const ASSESS_STEPS = [
  { title: "إنت مين؟", desc: "أساسيات بسيطة عشان الخطة تبقى على مقاسك.", fields: [
    { key: "name", label: "اسمك", type: "text", required: true, placeholder: "اكتب اسمك" },
    { key: "gender", label: "النوع", type: "chips", options: ["ذكر", "أنثى"], required: true },
    { key: "age", label: "العمر (سنة)", type: "number", required: true, min: 12, max: 90 },
    { key: "height", label: "الطول (سم)", type: "number", required: true, min: 120, max: 220 },
    { key: "weight", label: "الوزن الحالي (كجم)", type: "number", required: true, min: 35, max: 250 }
  ]},
  { title: "تاريخك مع التمرين", desc: "عشان نبدأ من مستواك الحقيقي، مش من الصفر ولا من فوق طاقتك.", fields: [
    { key: "experience", label: "خبرتك في التمرين", type: "chips", options: ["مبتدئ خالص", "اتمرنت قبل كده ورجعت", "بتمرن من فترة", "متقدم"], required: true },
    { key: "lastWorkout", label: "آخر تمرين كان إمتى؟", type: "chips", options: ["الأسبوع ده", "من أسبوعين لشهر", "من شهر ل٣ شهور", "من زمان قوي"], required: true },
    { key: "strength", label: "قوتك الحالية تقريباً", type: "chips", options: ["لسه بتعلم الأساسيات", "بعرف أشيل أوزان متوسطة", "أوزاني تقيلة ومحترمة"], required: true },
    { key: "sports", label: "بتلعب رياضة تانية؟", type: "chips", options: ["كرة قدم", "سباحة", "جري", "لا، حديد بس"], multi: true }
  ]},
  { title: "هدفك وشكل جسمك", desc: "قولنا عايز توصل لإيه وإمتى، وهنقولك بصراحة إيه الممكن.", fields: [
    { key: "goal", label: "هدفك الأساسي", type: "chips", options: ["أبني عضل", "أخس دهون", "أبني عضل وأخس مع بعض", "قوة ولياقة عامة"], required: true },
    { key: "targetBody", label: "شكل الجسم اللي في دماغك", type: "chips", options: ["ناشف ومحدد", "ضخم وقوي", "رياضي متناسق", "صحي ونشيط"], required: true },
    { key: "timeframe", label: "عايز نتيجة في قد إيه؟", type: "chips", options: ["شهر", "٣ شهور", "٦ شهور", "سنة"], required: true },
    { key: "targetMuscles", label: "عضلات عايز تركز عليها", type: "chips", options: ["الصدر", "الضهر", "الرجلين", "الكتف", "الدراع كله", "الترابيس", "البطن"], multi: true }
  ]},
  { title: "صحتك بصراحة", desc: "دي أهم خطوة. مفيش خطة تنفع لو بتوجعك.", fields: [
    { key: "injuries", label: "عندك إصابات أو مشاكل صحية؟", type: "chips", options: ["لا، سليم الحمد لله", "ركبة", "ضهر", "كتف", "حاجة تانية"], multi: true, required: true },
    { key: "painNow", label: "في ألم حالياً وانت بتتحرك؟", type: "chips", options: ["لا", "ألم خفيف بيروح", "ألم موجود على طول"], required: true },
    { key: "doctor", label: "دكتور قالك حاجة عن التمرين؟", type: "chips", options: ["لا", "أيوه، تمرين خفيف بس", "أيوه، ممنوع حاجات معينة"] }
  ]},
  { title: "حياتك اليومية", desc: "النوم والضغط بيفرقوا في النتيجة زي التمرين بالظبط.", fields: [
    { key: "sleep", label: "بتنام كام ساعة؟", type: "chips", options: ["أقل من ٦", "٦-٧", "٧-٨", "أكتر من ٨"], required: true },
    { key: "stress", label: "مستوى الضغط في حياتك", type: "chips", options: ["هادي", "متوسط", "ضغط عالي"], required: true },
    { key: "job", label: "شغلك طبيعته إيه؟", type: "chips", options: ["قاعد على مكتب", "حركة متوسطة", "شغل بدني تقيل"], required: true }
  ]},
  { title: "أكلك", desc: "العضل بيتبني في المطبخ زي ما بيتبني في الجيم.", fields: [
    { key: "meals", label: "بتاكل كام وجبة في اليوم؟", type: "chips", options: ["وجبة أو اتنين", "٣ وجبات", "٤ وجبات أو أكتر"], required: true },
    { key: "protein", label: "البروتين في أكلك (لحوم/بيض/ألبان)", type: "chips", options: ["قليل", "متوسط", "كويس كل يوم"], required: true },
    { key: "dietStyle", label: "عندك نظام أكل معين؟", type: "chips", options: ["باكل كل حاجة", "نباتي", "بقلل سكريات ودهون"] }
  ]},
  { title: "وقتك ومكانك", desc: "خطة تناسب يومك فعلاً، مش خطة مثالية على الورق.", fields: [
    { key: "days", label: "تقدر تتمرن كام يوم في الأسبوع؟", type: "chips", options: ["يومين", "٣ أيام", "٤ أيام", "٥ أيام", "٦ أيام"], required: true },
    { key: "minutes", label: "التمرين الواحد قد إيه؟", type: "chips", options: ["٣٠ دقيقة", "٤٥ دقيقة", "ساعة", "ساعة ونص"], required: true },
    { key: "place", label: "هتتمرن فين؟", type: "chips", options: ["جيم", "البيت", "الاتنين"], required: true },
    { key: "equipment", label: "الأدوات المتاحة", type: "chips", options: ["كل حاجة في الجيم", "دمبل بس", "حبل مقاومة", "وزن الجسم بس"] }
  ]},
  { title: "حماسك والعقبات", desc: "عشان البرنامج يساعدك تعدي الأيام الصعبة.", fields: [
    { key: "motivation", label: "إيه أكتر حاجة محمساك؟", type: "chips", options: ["شكلي يتحسن", "صحتي وقوتي", "ثقتي في نفسي", "رياضة معينة"], required: true },
    { key: "obstacles", label: "إيه اللي بيوقفك عادة؟", type: "chips", options: ["الوقت", "الكسل", "الأكل", "الإصابات", "الملل"], multi: true }
  ]}
];
let assessStep = 0;
function daysPerWeek() {
  const map = { "يومين": 2, "٣ أيام": 3, "٤ أيام": 4, "٥ أيام": 5, "٦ أيام": 6 };
  return map[state.assessment.days] || 4;
}
function calcTargets() {
  const a = state.assessment;
  const w = Number(a.weight) || 75, h = Number(a.height) || 175, age = Number(a.age) || 30;
  const bmr = Math.round(10 * w + 6.25 * h - 5 * age + (a.gender === "أنثى" ? -161 : 5));
  const jobFactor = a.job === "شغل بدني تقيل" ? 1.55 : a.job === "حركة متوسطة" ? 1.4 : 1.25;
  const tdee = Math.round(bmr * (jobFactor + daysPerWeek() * 0.04));
  let calories = tdee, note = "سعرات تثبيت تقريبية";
  if (a.goal === "أبني عضل") { calories = tdee + 300; note = "فائض بسيط لبناء العضل من غير دهون زيادة"; }
  if (a.goal === "أخس دهون") { calories = tdee - 450; note = "عجز معتدل لخسارة دهون مع الحفاظ على العضل"; }
  if (a.goal === "أبني عضل وأخس مع بعض") { calories = tdee - 100; note = "قريب من التثبيت: بروتين عالي وتمرين قوي"; }
  const protein = Math.round(w * (a.goal === "أخس دهون" ? 2.2 : 2.0));
  let intensity = "متوسطة ومتدرجة";
  if (a.experience === "متقدم" && a.painNow === "لا") intensity = "عالية مع زيادة تدريجية";
  if (a.painNow === "ألم موجود على طول" || a.doctor === "أيوه، تمرين خفيف بس") intensity = "خفيفة وآمنة لحد ما الألم يهدى";
  if (a.sleep === "أقل من ٦" || a.stress === "ضغط عالي") intensity += " — وهنراعي نومك وضغطك في كل تمرين";
  return { bmr, tdee, calories, note, protein, intensity };
}
function healthWarnings() {
  const a = state.assessment, out = [];
  if (a.painNow === "ألم موجود على طول") out.push("عندك ألم موجود على طول: هنبدأ خفيف، وأي تمرين يزود الألم وقفه فوراً واستشير دكتور.");
  if (a.doctor === "أيوه، ممنوع حاجات معينة") out.push("التزم بتعليمات دكتورك قبل أي حاجة في البرنامج.");
  if (Array.isArray(a.injuries) && a.injuries.includes("ركبة")) out.push("ركبتك: هنفضل تمارين رجلين بمدى مريح ونتجنب النزول العميق المؤلم.");
  if (Array.isArray(a.injuries) && a.injuries.includes("ضهر")) out.push("ضهرك: خليك حذر في الديدليفت والتجديف، وشد بطنك في كل عدة.");
  if (Array.isArray(a.injuries) && a.injuries.includes("كتف")) out.push("كتفك: تجنب الضغط ورا الرقبة، وخلي المدى من غير ألم.");
  if (a.sleep === "أقل من ٦") out.push("نومك قليل: ده هيبطأ الاستشفاء. حاول تزود ساعة نوم، هتفرق أكتر من أي مكمل.");
  if (a.protein === "قليل") out.push("بروتينك قليل: من غير بروتين كفاية العضل مش هيتبني مهما اتمرنت.");
  return out;
}
function startWeight(ex) {
  const a = state.assessment;
  const w = Number(a.weight) || 75;
  let f = ex.factor;
  if (a.experience === "مبتدئ خالص") f *= 0.55;
  else if (a.experience === "اتمرنت قبل كده ورجعت") f *= 0.75;
  else if (a.experience === "متقدم") f *= 1.25;
  if (a.gender === "أنثى") f *= 0.65;
  if (a.painNow && a.painNow !== "لا") f *= 0.7;
  return Math.max(0, Math.round(w * f / 2.5) * 2.5);
}

/* ============ الخطة الأسبوعية: مصدر واحد للحقيقة ============ */
const SPLITS = {
  2: [["جسم كامل أ", ["chest", "back", "legs", "shoulders"]], ["جسم كامل ب", ["legs", "back", "chest", "arms"]]],
  3: [["دفع: صدر وكتف وترايسبس", ["chest", "shoulders", "arms"]], ["سحب: ضهر وبايسبس وترابيس", ["back", "traps", "arms"]], ["رجلين وبطن", ["legs", "abs"]]],
  4: [["علوي أ: صدر وضهر", ["chest", "back", "shoulders"]], ["سفلي أ: رجلين وبطن", ["legs", "abs"]], ["علوي ب: كتف ودراع", ["shoulders", "arms", "traps"]], ["سفلي ب: رجلين وضهر", ["legs", "back"]]],
  5: [["دفع: صدر وكتف", ["chest", "shoulders"]], ["سحب: ضهر وترابيس", ["back", "traps"]], ["رجلين", ["legs"]], ["علوي: صدر وضهر ودراع", ["chest", "back", "arms"]], ["دراع وبطن", ["arms", "abs"]]],
  6: [["دفع أ", ["chest", "shoulders", "arms"]], ["سحب أ", ["back", "traps", "arms"]], ["رجلين أ", ["legs", "abs"]], ["دفع ب", ["shoulders", "chest", "arms"]], ["سحب ب", ["back", "arms"]], ["رجلين ب", ["legs", "traps"]]]
};
const DAY_NAMES = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
function exercisesForMuscles(muscles, limit) {
  const homeOnly = state.assessment.place === "البيت" && state.assessment.equipment === "وزن الجسم بس";
  const per = muscles.length >= 3 ? 2 : 3;
  let out = [];
  muscles.forEach((m) => {
    let list = exByMuscle(m);
    if (homeOnly) list = list.filter((e) => e.equip === "body").concat(list.filter((e) => e.equip !== "body"));
    out = out.concat(list.slice(0, per));
  });
  return out.slice(0, limit || 8).map((e) => Object.assign({}, e, {
    restSec: e.restSec || (e.factor >= 0.55 ? 120 : e.factor >= 0.28 ? 90 : 60)
  }));
}
function getWeeklyPlan() {
  if (state.program && state.program.type === "builder") return builderWeeklyPlan(state.program);
  const days = daysPerWeek();
  const split = SPLITS[days] || SPLITS[4];
  // أيام التمرين موزعة على الأسبوع بداية من السبت
  const patterns = { 2: [6, 2], 3: [6, 1, 3], 4: [6, 0, 2, 4], 5: [6, 0, 1, 3, 4], 6: [6, 0, 1, 2, 3, 4] };
  const pattern = patterns[days] || patterns[4];
  return DAY_NAMES.map((name, i) => {
    const idx = pattern.indexOf(i);
    if (idx === -1) return { day: name, dayIndex: i, rest: true, title: "راحة واستشفاء", muscles: [], exercises: [] };
    const [title, muscles] = split[idx % split.length];
    return { day: name, dayIndex: i, rest: false, title, muscles, exercises: exercisesForMuscles(muscles) };
  });
}
function todayPlan() {
  const plan = getWeeklyPlan();
  const dow = new Date().getDay();
  // الأسبوع بيبدأ السبت في العرض، لكن dayIndex هو يوم JS الحقيقي
  return plan.find((d) => d.dayIndex === dow) || plan[0];
}
function readinessFactor() {
  const r = state.readiness[todayKey()];
  if (!r) return { factor: 1, label: "لسه معملتش تشيك الجاهزية النهاردة" };
  const score = (Number(r.sleep) + (6 - Number(r.soreness)) + Number(r.energy)) / 3; // 1..5
  if (score >= 4) return { factor: 1.05, label: "جاهزيتك عالية: زوّد سنة صغيرة لو آخر مجموعة سهلة" };
  if (score >= 3) return { factor: 1, label: "جاهزية طبيعية: امشِ على الخطة" };
  if (score >= 2) return { factor: 0.9, label: "جاهزية قليلة: خفف الأوزان ١٠٪ وركز على الأداء" };
  return { factor: 0.8, label: "جسمك تعبان: تمرين خفيف أو راحة، النوم أهم النهاردة" };
}
function lastLog(exId) {
  const logs = state.logs.filter((l) => l.exId === exId);
  return logs.length ? logs[logs.length - 1] : null;
}
function suggestedWeight(ex) {
  const last = lastLog(ex.id);
  const base = last ? Number(last.weight) : startWeight(ex);
  let next = base, why = last ? "نفس وزن آخر مرة" : "وزن بداية مقترح من تقييمك";
  if (last && Number(last.rpe) <= 8 && Number(last.reps) >= 8) { next = base + 2.5; why = "آخر مرة كانت سهلة نسبياً (RPE " + last.rpe + "): زوّد ٢.٥ كجم"; }
  else if (last && Number(last.rpe) >= 10) { next = Math.max(0, base - 2.5); why = "آخر مرة وصلت لآخرك: خفف ٢.٥ كجم وابنِ من جديد"; }
  const rf = readinessFactor().factor;
  next = Math.round(next * rf / 2.5) * 2.5;
  if (rf !== 1) why += " — متعدل حسب جاهزيتك النهاردة";
  return { weight: next, why, last };
}
function muscleFreshness() {
  const now = Date.now();
  const out = {};
  Object.keys(MUSCLES).forEach((m) => {
    let lastTime = 0;
    state.sessions.forEach((s) => {
      if ((s.muscles || []).includes(m)) lastTime = Math.max(lastTime, new Date(s.date).getTime());
    });
    if (!lastTime) { out[m] = { pct: 100, label: "جاهزة تماماً", cls: "good" }; return; }
    const hours = (now - lastTime) / 36e5;
    const pct = Math.min(100, Math.round(hours / 72 * 100));
    out[m] = pct >= 85 ? { pct, label: "جاهزة", cls: "good" }
      : pct >= 55 ? { pct, label: "بتستشفى", cls: "warn" }
      : { pct, label: "لسه تعبانة", cls: "bad" };
  });
  return out;
}
function weeklySetsByMuscle() {
  const weekAgo = Date.now() - 7 * 864e5;
  const counts = {};
  Object.keys(MUSCLES).forEach((m) => { counts[m] = 0; });
  state.logs.forEach((l) => {
    if (new Date(l.date).getTime() >= weekAgo) {
      const ex = exById(l.exId);
      if (ex) counts[ex.muscle]++;
    }
  });
  return counts;
}
const VOLUME_LANDMARKS = { // MEV / MAV / MRV مجموعات أسبوعياً تقريبية
  chest: [8, 16, 22], back: [10, 18, 25], legs: [8, 16, 22],
  shoulders: [8, 18, 26], arms: [6, 16, 24], traps: [4, 12, 18], abs: [4, 14, 20]
};
function plateauNote() {
  const recent = state.sessions.filter((s) => Date.now() - new Date(s.date).getTime() < 28 * 864e5);
  if (recent.length >= 16) return "اتمرنت كتير آخر ٤ أسابيع. أسبوع تخفيف (Deload) بأوزان ٦٠٪ هيخليك ترجع أقوى.";
  const prDates = Object.values(state.prs).map((p) => new Date(p.date).getTime());
  if (state.sessions.length >= 8 && prDates.length && Date.now() - Math.max.apply(null, prDates) > 35 * 864e5)
    return "مفيش رقم قياسي جديد من أكتر من شهر: جرّب تزود مجموعة، أو تغير ترتيب التمارين، أو تراجع أكلك ونومك.";
  return "مفيش علامات إجهاد زائد دلوقتي. كمّل زيادة تدريجية صغيرة كل أسبوع.";
}

/* ============ الشاشات ============ */
function googleIcon() {
  return '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C41 35.4 44 30.2 44 24c0-1.3-.1-2.6-.4-3.9z"/></svg>';
}
function viewAuth() {
  const pending = !CONFIGURED;
  return '<main class="auth-wrap"><section class="glass auth-card">' +
    '<img class="logo" src="icons/icon.svg" alt="شعار برنامج اللياقة والرياضة">' +
    "<h1>برنامج اللياقة والرياضة</h1>" +
    '<p class="muted">برنامجك الشخصي من <strong>Egy Cloud</strong><br>بيتعلم عنك الأول، وبعدين يبني تمرينك على مقاسك.</p>' +
    (pending
      ? '<div class="notice">تسجيل الدخول بجوجل لسه بيجهز.<br>تقدر تجرب البرنامج كامل دلوقتي من غير حساب، وبياناتك هتتحفظ على جهازك.</div>'
      : '<p>سجّل دخولك بجوجل عشان بياناتك تتزامن وتفضل معاك على أي جهاز.</p>') +
    '<button class="btn google-btn" data-action="google-login" ' + (pending ? "disabled" : "") + ">" +
    googleIcon() + " الدخول بجوجل</button>" +
    (pending
      ? '<div class="btn-row"><button class="btn btn-primary btn-block" data-action="preview">جرّب من غير حساب</button></div>'
      : "") +
    '<p class="small muted">بالدخول إنت موافق على <a href="privacy.html">سياسة الخصوصية</a>.</p>' +
    "</section></main>";
}

function fieldHTML(f) {
  const val = state.assessment[f.key];
  if (f.type === "chips") {
    const selected = f.multi ? (Array.isArray(val) ? val : []) : [val];
    return '<div class="field"><span style="font-weight:700;display:block;margin:14px 0 6px">' + esc(f.label) +
      (f.multi ? ' <span class="muted small">(اختار أكتر من واحدة)</span>' : "") + '</span><div class="chips">' +
      f.options.map((o) => chip(selected.includes(o), o, 'data-assess="' + f.key + '" data-value="' + esc(o) + '" data-multi="' + (f.multi ? "1" : "") + '"')).join("") +
      "</div></div>";
  }
  return '<label class="field"><span>' + esc(f.label) + "</span>" +
    '<input type="' + f.type + '" data-assess-input="' + f.key + '" value="' + esc(val == null ? "" : val) + '"' +
    (f.placeholder ? ' placeholder="' + esc(f.placeholder) + '"' : "") +
    (f.min ? ' min="' + f.min + '"' : "") + (f.max ? ' max="' + f.max + '"' : "") +
    (f.type === "number" ? ' inputmode="decimal"' : "") + "></label>";
}
function stepValid(step) {
  return step.fields.every((f) => {
    if (!f.required) return true;
    const v = state.assessment[f.key];
    if (f.multi) return Array.isArray(v) && v.length > 0;
    if (f.type === "number") return Number(v) >= (f.min || 0) && Number(v) <= (f.max || 9999);
    return v != null && String(v).trim() !== "";
  });
}
function viewAssessment() {
  const step = ASSESS_STEPS[assessStep];
  const pct = Math.round((assessStep + 1) / ASSESS_STEPS.length * 100);
  return '<main class="page no-nav">' + topbar("التقييم — خطوة " + (assessStep + 1) + " من " + ASSESS_STEPS.length, assessStep > 0) +
    '<div class="progress-track"><div class="progress-fill" style="width:' + pct + '%"></div></div>' +
    '<section class="glass card"><h2>' + esc(step.title) + '</h2><p class="muted">' + esc(step.desc) + "</p>" +
    step.fields.map(fieldHTML).join("") +
    '<div class="btn-row">' +
    (assessStep > 0 ? '<button class="btn btn-ghost" data-action="assess-back">→ اللي قبلها</button>' : "") +
    '<button class="btn btn-primary" data-action="assess-next" ' + (stepValid(step) ? "" : "disabled") + ">" +
    (assessStep === ASSESS_STEPS.length - 1 ? "خلصنا — شوف البرنامج اتعلم إيه عنك" : "التالي ←") + "</button></div>" +
    '<p class="small muted center">اختيارك بيبان عليه «ده اختيارك» ✓ — تقدر تغيّره في أي وقت.</p>' +
    "</section></main>";
}
function viewSummary() {
  const a = state.assessment, t = calcTargets(), warns = healthWarnings();
  return page("البرنامج اتعلم عنك",
    '<section class="glass card"><h2>دي صورتك يا ' + esc(a.name || "بطل") + " 👋</h2>" +
    "<p>هدفك: <strong>" + esc(a.goal || "") + "</strong> — جسم " + esc(a.targetBody || "") +
    " خلال " + esc(a.timeframe || "") + ". هتتمرن <strong>" + daysPerWeek() + " أيام</strong> في الأسبوع في " +
    esc(a.place || "") + "، وخبرتك: " + esc(a.experience || "") + ".</p>" +
    '<div class="stat-grid">' +
    '<div class="stat"><span class="num">' + fmt(t.calories) + '</span><span class="lbl">سعرة يومياً تقريباً</span></div>' +
    '<div class="stat"><span class="num">' + fmt(t.protein) + ' جم</span><span class="lbl">بروتين يومياً</span></div>' +
    '<div class="stat"><span class="num">' + fmt(t.tdee) + '</span><span class="lbl">سعرات الحرق اليومي</span></div>' +
    "</div>" +
    "<p>" + esc(t.note) + ".</p><p>شدة التمرين المناسبة ليك: <strong>" + esc(t.intensity) + "</strong>.</p>" +
    (Array.isArray(a.targetMuscles) && a.targetMuscles.length
      ? "<p>تركيزك على: <strong>" + esc(a.targetMuscles.join("، ")) + "</strong> — هنزود حجمها في الخطة.</p>" : "") +
    warns.map((w) => '<div class="notice">' + esc(w) + "</div>").join("") +
    '<div class="btn-row"><button class="btn btn-ghost" data-action="redo-assessment">عدّل إجاباتي</button>' +
    '<button class="btn btn-primary" data-action="finish-assessment">تمام، ابدأ التمرين ←</button></div>' +
    "</section>", { nav: "today" });
}

function programLabel() {
  const p = state.program;
  if (!p) return "";
  if (p.type === "today") return "تمرين النهاردة بس";
  if (p.type === "duration") return "برنامج " + ({ 1: "شهر", 2: "شهرين", 3: "٣ شهور", 6: "٦ شهور", 12: "سنة" }[p.months] || p.months + " شهر");
  if (p.type === "muscle") return "تركيز على " + (MUSCLES[p.muscle] || p.muscle);
  if (p.type === "builder") return "برنامج " + (p.muscles||[]).map((m)=>BUILDER_MUSCLES[m]||MUSCLES[m]).join(" + ") + " — " + ({1:"شهر",2:"شهرين",3:"٣ شهور",6:"٦ شهور",12:"سنة"}[p.months]||p.months+" شهر");
  return "";
}
/* ============ اختار حسب وقتك وأدواتك + اقتراحات المدرب ============ */
let picker = { minutes: 45, equip: "gym" };
let customWorkout = null; // {title, muscles, exercises, minutes, equipLabel}
const PICKER_EQUIP = [
  ["gym", "جيم كامل", null],
  ["dumbbell", "دمبل بس", ["dumbbell", "body"]],
  ["body", "وزن الجسم بس", ["body"]],
  ["cable", "كابل وأجهزة", ["cable", "machine"]]
];
function generatePickerWorkout() {
  const count = picker.minutes <= 20 ? 3 : picker.minutes <= 30 ? 4 : picker.minutes <= 45 ? 5 : picker.minutes <= 60 ? 6 : 8;
  const allowed = (PICKER_EQUIP.find((x) => x[0] === picker.equip) || PICKER_EQUIP[0])[2];
  const fresh = muscleFreshness();
  // العضلات الأكثر استشفاءً الأول، مع تفضيل المفضلة داخل كل عضلة
  const muscleOrder = Object.keys(MUSCLES).sort((a, b) => fresh[b].pct - fresh[a].pct);
  const picked = [], used = {};
  let round = 0;
  while (picked.length < count && round < 4) {
    for (const m of muscleOrder) {
      if (picked.length >= count) break;
      let list = exByMuscle(m).filter((e) => !allowed || allowed.includes(e.equip));
      list = list.slice().sort((a, b) => isFavorite(b.id) - isFavorite(a.id));
      const ex = list.find((e) => !used[e.id]);
      if (ex && (round === 0 || picked.filter((x) => x.muscle === m).length < 2)) {
        picked.push(ex); used[ex.id] = 1;
      }
    }
    round++;
  }
  const muscles = Array.from(new Set(picked.map((e) => e.muscle)));
  const equipLabel = (PICKER_EQUIP.find((x) => x[0] === picker.equip) || [])[1] || "";
  customWorkout = {
    title: "تمرين " + picker.minutes + " دقيقة — " + equipLabel,
    muscles, exercises: picked, minutes: picker.minutes, equipLabel
  };
  return customWorkout;
}
function pickerCard() {
  const w = customWorkout;
  return '<section class="glass card"><h2>اختار حسب وقتك وأدواتك</h2>' +
    '<p class="muted">معندكش وقت الخطة الكاملة؟ قولنا عندك كام دقيقة وإيه الأدوات المتاحة، وهنركّب لك تمرين على قدّهم من العضلات الأكثر استشفاءً.</p>' +
    '<h3>عندك وقت قد إيه؟</h3><div class="chips">' +
    [20, 30, 45, 60, 90].map((m) => chip(picker.minutes === m, m + " دقيقة", 'data-action="picker-minutes" data-minutes="' + m + '"')).join("") +
    '</div><h3>الأدوات المتاحة</h3><div class="chips">' +
    PICKER_EQUIP.map(([k, label]) => chip(picker.equip === k, label, 'data-action="picker-equip" data-equip="' + k + '"')).join("") +
    '</div><div class="btn-row"><button class="btn btn-primary" data-action="picker-generate">ركّب لي التمرين</button></div>' +
    (w ? '<div class="notice ok"><strong>' + esc(w.title) + "</strong> — " + w.exercises.length + " تمارين: " +
      w.exercises.map((e) => esc(e.name)).join("، ") + "</div>" +
      w.exercises.map(exerciseRow).join("") +
      '<div class="btn-row"><button class="btn btn-primary" data-action="picker-start">ابدأ التمرين ده ←</button>' +
      '<button class="btn btn-ghost" data-action="picker-generate">غيّره</button></div>'
      : "") +
    "</section>";
}
/* المدرب بيتعلم من أيامك المسجلة: بيرتب جلساتك اللي فاتت حسب شبهها
   بتمرين النهاردة (العضلات المستهدفة والمستشفية) وإحساسك بعدها. */
function loggedDays() {
  const days = {};
  state.logs.forEach((l) => {
    const d = String(l.date).slice(0, 10);
    if (!days[d]) days[d] = { date: d, exIds: [], muscles: [] };
    if (!days[d].exIds.includes(l.exId)) days[d].exIds.push(l.exId);
    const ex = exById(l.exId);
    if (ex && !days[d].muscles.includes(ex.muscle)) days[d].muscles.push(ex.muscle);
  });
  state.sessions.forEach((x) => {
    const d = String(x.date).slice(0, 10);
    if (!days[d]) days[d] = { date: d, exIds: [], muscles: (x.muscles || []).slice() };
    days[d].title = x.title; days[d].feeling = x.feeling; days[d].pain = x.pain;
    (x.muscles || []).forEach((m) => { if (!days[d].muscles.includes(m)) days[d].muscles.push(m); });
  });
  return Object.values(days).filter((d) => d.muscles.length).sort((a, b) => b.date.localeCompare(a.date));
}
function coachSuggestions() {
  const days = loggedDays();
  if (days.length < 3) return { ready: false, days: days.length, items: [] };
  const today = currentWorkout();
  const fresh = muscleFreshness();
  const targetMuscles = today.rest ? Object.keys(MUSCLES).filter((m) => fresh[m].pct >= 85) : today.muscles;
  const scored = days.map((d) => {
    const overlap = d.muscles.filter((m) => targetMuscles.includes(m)).length;
    const freshScore = d.muscles.reduce((n, m) => n + (fresh[m] ? fresh[m].pct : 0), 0) / Math.max(1, d.muscles.length);
    let score = overlap * 40 + freshScore * 0.5;
    if (d.feeling === "ممتاز ومولع") score += 18;
    else if (d.feeling === "كويس") score += 10;
    else if (d.feeling === "مجهد قوي") score -= 14;
    if (d.pain === "ألم في مفصل") score -= 25;
    const exercises = d.exIds.map(exById).filter(Boolean);
    return { day: d, score, overlap, exercises: exercises.length ? exercises : exercisesForMuscles(d.muscles, 6) };
  }).sort((a, b) => b.score - a.score);
  const seen = {}, items = [];
  for (const x of scored) {
    const key = x.day.muscles.slice().sort().join(",");
    if (seen[key]) continue;
    seen[key] = 1;
    items.push(x);
    if (items.length >= 3) break;
  }
  return { ready: true, days: days.length, items };
}
function coachCard() {
  const c = coachSuggestions();
  let body = '<section class="glass card"><h2>اقتراحات مدربك</h2>';
  if (!c.ready) {
    body += '<p class="muted">المدرب بيحتاج <strong>٣ أيام تمرين مسجلة</strong> على الأقل عشان يبدأ يقترح عليك من تاريخك. عندك لحد دلوقتي <strong>' +
      c.days + "</strong> " + (c.days === 1 ? "يوم" : "أيام") + " — كمّل تسجيل وهنبدأ نقترح.</p>";
  } else {
    body += '<p class="muted">مرتبة حسب شبهها بتمرين النهاردة واستشفاء عضلاتك وإحساسك بعد كل مرة:</p>' +
      c.items.map((x, i) =>
        '<div class="row-item"><span class="pill">' + (i + 1) + '</span><div class="grow">' +
        "<strong>" + esc(x.day.title || ("تمرين " + x.day.muscles.map((m) => MUSCLES[m]).join(" + "))) + "</strong><br>" +
        '<span class="small muted">عملته يوم ' + esc(x.day.date) + " — " +
        x.exercises.map((e) => esc(e.name)).join("، ") +
        (x.day.feeling ? " · إحساسك كان: " + esc(x.day.feeling) : "") + "</span></div>" +
        '<button class="btn btn-ghost" data-action="coach-start" data-index="' + i + '">اتمرنه</button></div>').join("");
  }
  body += '<p class="small muted">بصراحة: المدرب ده بيحسب على جهازك من سجلّك إنت بس، مش ذكاء اصطناعي سحابي ومش بيبعت بياناتك لحد. كل ما سجلت أكتر، اقتراحاته بقت أدق.</p></section>';
  return body;
}

/* ============ باني البرنامج: عضلات + مدة ============ */
const BUILDER_MUSCLES = { arms:"الدراعات", chest:"الصدر", back:"الضهر", shoulders:"الكتف", legs:"الرجلين", abs:"البطن", traps:"الترابيس" };
let builderSel = { muscles: [], months: 3 };
function initBuilderSel() {
  const p = state.program;
  if (p && p.type === "builder") builderSel = { muscles: (p.muscles||[]).slice(), months: p.months || 3 };
  else if (!builderSel.muscles.length && Array.isArray(state.assessment.targetMuscles)) {
    const rev = {}; Object.keys(BUILDER_MUSCLES).forEach((k)=>{ rev[BUILDER_MUSCLES[k]] = k; });
    builderSel.muscles = state.assessment.targetMuscles.map((x)=>rev[x] || (x==="الدراع كله" ? "arms" : null)).filter(Boolean);
  }
}
function builderWeeks(months) { return Math.round((months || 3) * 4.33); }
function builderPhase(p) {
  const total = builderWeeks(p.months);
  const elapsed = Math.max(0, Math.floor((Date.now() - new Date(p.startedAt || Date.now()).getTime()) / (7*864e5)));
  const week = Math.min(total, elapsed + 1);
  const deload = week % 4 === 0;
  const ratio = week / total;
  const name = deload ? "أسبوع تخفيف واستشفاء" : ratio <= .25 ? "مرحلة التأسيس وإتقان الأداء" : ratio <= .7 ? "مرحلة البناء وزيادة الحمل" : "مرحلة الذروة وتثبيت النتيجة";
  return { week, total, deload, name,
    label: "أسبوع " + week + " من " + total + " — " + name,
    progression: deload ? "الأسبوع ده أوزانك حوالي ٦٠٪ ومجموعة أقل، عشان جسمك يستشفى ويرجع أقوى."
      : "التدرج: لما تكمل آخر مجموعة بعداتها كاملة وبمجهود RPE ٨ أو أقل، زوّد الوزن ٢.٥ كجم المرة الجاية. كل ٤ أسابيع فيه أسبوع تخفيف." };
}
function builderSessions(muscles, days, week) {
  const sessions = [];
  const focusCount = muscles.length <= 2 ? muscles.length : muscles.length === 3 ? 2 : Math.ceil(muscles.length / 2);
  for (let i = 0; i < days; i++) {
    const focus = [];
    for (let j = 0; j < focusCount; j++) {
      const m = muscles[(i * focusCount + j) % muscles.length];
      if (!focus.includes(m)) focus.push(m);
    }
    const per = (muscles.length <= 2 && days >= 3) ? 2 : Math.max(2, Math.min(4, Math.round(6 / focus.length)));
    let exercises = [];
    focus.forEach((m, fi) => {
      let list = exByMuscle(m).slice();
      const homeOnly = state.assessment.place === "البيت" && state.assessment.equipment === "وزن الجسم بس";
      if (homeOnly) list.sort((a,b)=>(a.equip!=="body")-(b.equip!=="body"));
      list.sort((a,b)=>isFavorite(b.id)-isFavorite(a.id));
      const off = (i + fi) % Math.max(1, list.length);
      const rotated = list.slice(off).concat(list.slice(0, off));
      rotated.slice(0, per).forEach((ex) => {
        const deload = week && week % 4 === 0;
        const extra = week ? Math.min(2, Math.floor((week - 1) / 4)) : 0;
        exercises.push(Object.assign({}, ex, {
          sets: Math.max(2, ex.sets + extra - (deload ? 1 : 0)),
          restSec: ex.factor >= 0.55 ? 120 : ex.factor >= 0.28 ? 90 : 60
        }));
      });
    });
    sessions.push({ title: focus.map((m)=>BUILDER_MUSCLES[m]).join(" + "), muscles: focus, exercises: exercises.slice(0, 8) });
  }
  return sessions;
}
function builderWeeklyPlan(p) {
  const days = p.days || daysPerWeek();
  const patterns = { 2:[6,2], 3:[6,1,3], 4:[6,0,2,4], 5:[6,0,1,3,4], 6:[6,0,1,2,3,4] };
  const pattern = patterns[days] || patterns[4];
  const sessions = builderSessions(p.muscles || [], days, builderPhase(p).week);
  return DAY_NAMES.map((name, i) => {
    const idx = pattern.indexOf(i);
    if (idx === -1) return { day:name, dayIndex:i, rest:true, title:"راحة واستشفاء", muscles:[], exercises:[] };
    const s = sessions[idx % sessions.length];
    return { day:name, dayIndex:i, rest:false, title:s.title, muscles:s.muscles, exercises:s.exercises };
  });
}
function builderVerdict(muscles, months) {
  const names = muscles.map((m)=>BUILDER_MUSCLES[m]).join(" و");
  const base = { 1:"في شهر هتحس بفرق واضح في القوة والامتلاء، والشكل هيبدأ يتغير سنة صغيرة لو أكلك ونومك مظبوطين — مش تحول كامل.",
    2:"في شهرين الفرق في " + names + " هيبقى ملحوظ في المراية والصور، خصوصاً لو لسه راجع للتمرين.",
    3:"في ٣ شهور ده أول تحول حقيقي يتشاف: حجم وقوة أوضح في " + names + " مع التزام بالأكل والبروتين.",
    6:"في ٦ شهور تقدر تبني أكبر كتلة ممكنة في " + names + " في المدة دي، والناس هتلاحظ من غير ما تقول.",
    12:"في سنة، مع مراحل بناء وتخفيف، " + names + " هيبقوا على مستوى مختلف فعلاً وتبقى العادة جزء من حياتك." }[months];
  return base + " البرنامج بيوزع العضلات على أيامك عشان كل عضلة تستشفى، وبيزود الحمل تدريجياً — النتيجة مربوطة بالتزامك وأكلك ونومك، مش وعد سحري.";
}
function viewBuilder() {
  initBuilderSel();
  const days = daysPerWeek();
  const sessions = builderSel.muscles.length ? builderSessions(builderSel.muscles, days, 1) : [];
  const weeklySets = {};
  sessions.forEach((s)=>s.exercises.forEach((e)=>{ weeklySets[e.muscle] = (weeklySets[e.muscle]||0) + e.sets; }));
  const durations = [[1,"شهر","بداية وفرق في القوة"],[2,"شهرين","فرق ملحوظ في الشكل"],[3,"٣ شهور","تحول حقيقي"],[6,"٦ شهور","أقصى كتلة"],[12,"سنة","جسم جديد"]];
  return page("ابنِ برنامجك",
    '<section class="glass card">' + sectionHead('١','عايز تمرّن إيه في جسمك؟','اختار عضلة أو أكتر — مثال: الدراعات والصدر.') +
    '' +
    '<div class="muscle-grid">' + Object.keys(BUILDER_MUSCLES).map((m) => {
      const sel = builderSel.muscles.includes(m);
      return '<button type="button" class="muscle-pick' + (sel ? " selected" : "") + '" data-action="builder-muscle" data-muscle="' + m + '" aria-pressed="' + sel + '">' +
        '<span>' + BUILDER_MUSCLES[m] + '</span>' + (sel ? '<span class="badge">✓ ده اختيارك</span>' : '<span class="small muted">' + exByMuscle(m).length + ' تمارين بالفيديو</span>') + '</button>';
    }).join("") + '</div>' +
    '</section><section class="glass card">' + sectionHead('٢','برنامجك مدته قد إيه؟','المدة بتحدد مراحل التدرج والنتيجة المتوقعة.') + '<div class="duration-grid">' +
    durations.map(([m,label,sub])=>choiceCard(builderSel.months===m,label,sub,'data-action="builder-months" data-months="'+m+'"')).join("") + '</div>' +
    '<p class="muted">هتتمرن <strong>' + days + ' أيام في الأسبوع</strong> حسب تقييمك، والبرنامج هيتوزع عليهم بذكاء.</p></section>' +
    (builderSel.muscles.length ?
      '<section class="glass card">' + sectionHead('٣','برنامجك الجاهز','راجعه، ولو عجبك ابدأه وهيبقى برنامجك الرسمي.') + '<h3 class="program-ready-title">'  + esc(builderSel.muscles.map((m)=>BUILDER_MUSCLES[m]).join(" + ")) + '</h3>' +
      '<div class="notice ok"><strong>النتيجة المتوقعة بصراحة:</strong><br>' + esc(builderVerdict(builderSel.muscles, builderSel.months)) + '</div>' +
      sessions.map((s,i)=>'<div class="row-item"><span class="pill">يوم '+(i+1)+'</span><div class="grow"><strong>'+esc(s.title)+'</strong><br><span class="small muted">' +
        s.exercises.map((e)=>esc(e.name)+" ("+e.sets+"×"+esc(e.reps)+"، راحة "+e.restSec+"ث)").join(" · ") + '</span></div></div>').join("") +
      '<p class="small muted">حجمك الأسبوعي: ' + builderSel.muscles.map((m)=>BUILDER_MUSCLES[m]+" "+(weeklySets[m]||0)+" مجموعة").join(" · ") +
      '. كل تمرين له فيديو حقيقي من أطلس، والتدرج أسبوعي مع أسبوع تخفيف كل ٤ أسابيع.</p>' +
      healthWarnings().map((w)=>'<div class="notice">'+esc(w)+'</div>').join("") +
      '<button class="btn btn-primary btn-block btn-lg" data-action="builder-start">ابدأ البرنامج ده ←</button></section>'
      : '<section class="glass card center"><p class="muted">اختار العضلات اللي عايز تمرنها، وهنبني لك البرنامج هنا على طول.</p></section>'),
    { nav:"home" });
}


/* ============ البرنامج الفعلي: أيام قابلة للفتح وتمارين بالفيديو ============ */
function orderedPlan() {
  const plan = getWeeklyPlan();
  return [6, 0, 1, 2, 3, 4, 5].map((i) => plan.find((d) => d.dayIndex === i));
}
function workoutForDay(dayIndex) {
  const d = getWeeklyPlan().find((x) => x.dayIndex === Number(dayIndex));
  if (!d) return null;
  const p = state.program;
  const suffix = p && p.type === "builder" && !d.rest ? " — أسبوع " + builderPhase(p).week : "";
  return Object.assign({}, d, { title: d.rest ? d.title : d.title + suffix });
}
function nextWorkoutDay() {
  const plan = getWeeklyPlan();
  const dow = new Date().getDay();
  for (let off = 1; off <= 7; off++) {
    const d = plan.find((x) => x.dayIndex === (dow + off) % 7);
    if (d && !d.rest) return Object.assign({}, d, { offset: off });
  }
  return null;
}
function exerciseThumb(ex) {
  const src = EX_VIDEO[ex.id];
  if (!src) return '<span class="workout-thumb fallback">▶</span>';
  const poster = src.match(/^media\/(m\d+)\.mp4$/);
  if (poster) return '<span class="workout-thumb"><img loading="lazy" data-b64="media/' + poster[1] + '.jpg.b64" alt="فيديو ' + esc(ex.name) + '"><span class="play-badge">▶</span></span>';
  return '<span class="workout-thumb"><video data-b64="' + src + '.b64" muted loop playsinline preload="metadata" aria-label="فيديو ' + esc(ex.name) + '"></video><span class="play-badge">▶</span></span>';
}
function workoutExerciseCard(ex, i) {
  const s = suggestedWeight(ex);
  return '<button type="button" class="workout-ex" data-action="open-exercise" data-id="' + ex.id + '">' +
    exerciseThumb(ex) +
    '<span class="grow"><strong>' + (i + 1) + '. ' + esc(ex.name) + '</strong>' +
    '<span class="small muted">' + MUSCLES[ex.muscle] + ' · ' + EQUIP_AR[ex.equip] + '</span>' +
    '<span class="ex-meta"><b>' + ex.sets + ' مجموعات × ' + esc(ex.reps) + ' عدة</b>' +
    '<b>راحة ' + (ex.restSec || 90) + ' ثانية</b>' +
    '<b>الوزن المقترح: ' + (s.weight > 0 ? s.weight + ' كجم' : 'وزن الجسم') + '</b></span>' +
    '<span class="small muted">' + esc(s.why) + ' — اضغط عشان تشوف الفيديو كامل</span></span>' +
    '<span class="chevron">‹</span></button>';
}
function workoutPreviewHTML(w, heading) {
  return '<h2>' + esc(heading || w.title) + '</h2>' +
    '<p class="muted">' + w.muscles.map((m) => MUSCLES[m]).join(' + ') + ' — ' + w.exercises.length +
    ' تمارين · حوالي ' + (w.exercises.length * 9) + ' دقيقة · كل تمرين بفيديو حقيقي من أطلس</p>' +
    w.exercises.map(workoutExerciseCard).join('');
}
function dayCard(d) {
  const dow = new Date().getDay();
  return '<button type="button" class="day-card' + (d.rest ? ' rest' : '') + (d.dayIndex === dow ? ' today' : '') +
    '" data-action="open-day" data-day="' + d.dayIndex + '">' +
    '<span class="day-head"><strong>' + d.day + '</strong>' +
    (d.dayIndex === dow ? '<span class="pill good">النهاردة</span>' : '') +
    '<span class="pill">' + (d.rest ? 'راحة 🌙' : d.exercises.length + ' تمارين') + '</span></span>' +
    '<span class="day-title">' + esc(d.title) + '</span>' +
    (d.rest
      ? '<span class="small muted">راحة واستشفاء — اضغط عشان تشوف التمرين الجاي وتبدأه لو حابب</span>'
      : '<span class="small muted">' + d.exercises.map((e) => esc(e.name)).join('، ') + '</span>') +
    '<span class="day-open">' + (d.rest ? 'افتح اليوم والتمرين الجاي ←' : 'افتح تمرين ' + d.day + ' كامل بالفيديو ←') + '</span></button>';
}
function weeklyProgramHTML() {
  const p = state.program;
  return '<section class="glass card"><h2>برنامجك الأسبوعي كامل</h2>' +
    '<p class="muted">' + (p ? esc(programLabel()) + ' · ' : '') + daysPerWeek() +
    ' أيام تمرين في الأسبوع. اضغط أي يوم عشان تفتح تمرينه كامل بالفيديوهات والمجموعات والأوزان وتبدأه.</p>' +
    (p && p.type === 'builder'
      ? '<div class="notice ok"><strong>' + esc(builderPhase(p).label) + '</strong><br><span class="small">' + esc(builderPhase(p).progression) + '</span></div>'
      : '') +
    orderedPlan().map(dayCard).join('') + '</section>';
}
function viewDay(dayIndex) {
  const d = workoutForDay(dayIndex);
  if (!d) return viewToday();
  const dow = new Date().getDay();
  let body = '';
  if (d.rest) {
    const nx = nextWorkoutDay();
    body += '<section class="glass card"><h2>' + d.day + ' — راحة واستشفاء 🌙</h2>' +
      '<p>العضل بيكبر في الراحة مش في التمرين. امشِ، اشرب مية، ونام كويس.</p>' +
      '<div class="btn-row"><button class="btn btn-ghost" data-nav="swimming">سباحة خفيفة</button></div></section>';
    if (nx) {
      const w = workoutForDay(nx.dayIndex);
      body += '<section class="glass card">' +
        workoutPreviewHTML(w, 'التمرين الجاي: ' + nx.day + ' — ' + w.title) +
        '<button class="btn btn-primary btn-block btn-lg" data-action="start-day" data-day="' + nx.dayIndex + '">' +
        (nx.offset === 1 ? 'ابدأ تمرين بكرة النهاردة ←' : 'ابدأ التمرين الجاي دلوقتي ←') + '</button></section>';
    }
  } else {
    body += '<section class="glass card">' +
      workoutPreviewHTML(d, d.day + (d.dayIndex === dow ? ' (النهاردة)' : '') + ' — ' + d.title) +
      '<button class="btn btn-primary btn-block btn-lg" data-action="start-day" data-day="' + d.dayIndex + '">ابدأ تمرين ' + d.day + ' دلوقتي ←</button>' +
      '<p class="small muted center">الجلسة هتمشي بيك تمرين تمرين: فيديو، مجموعات، وزن، وراحة بين المجموعات.</p></section>';
  }
  body += '<div class="btn-row"><button class="btn btn-ghost btn-block" data-nav="today">شوف أسبوعك كامل في «تمريني» ←</button></div>';
  return page('تمرين ' + d.day, body, { nav: 'today' });
}

function viewHome() {
  const a = state.assessment, p = state.program;
  const w = currentWorkout();
  const nx = w.rest ? nextWorkoutDay() : null;
  const hero = w.rest
    ? '<div class="hero-copy"><span class="hero-tag">النهاردة راحة 🌙</span><h2>يوم راحة واستشفاء</h2>' +
      (nx ? '<p>التمرين الجاي <strong>' + nx.day + ': ' + esc(nx.title) + '</strong> — ' + nx.exercises.length + ' تمارين:</p></div>' +
        '<div class="hero-exs">' + nx.exercises.map((e) => '<span>' + esc(e.name) + ' · ' + e.sets + '×' + esc(e.reps) + '</span>').join('') + '</div>' +
        '<button class="btn btn-light btn-block btn-lg" data-action="start-day" data-day="' + nx.dayIndex + '">' +
        (nx.offset === 1 ? 'ابدأ تمرين بكرة النهاردة' : 'ابدأ التمرين الجاي دلوقتي') + '</button>' +
        '<div class="btn-row"><button class="btn btn-outline-light" data-action="open-day" data-day="' + nx.dayIndex + '">افتح التمرين الجاي كامل بالفيديو</button></div>'
      : '<p>مشي خفيف، مية، ونوم كويس.</p></div>')
    : '<div class="hero-copy"><span class="hero-tag">تمرين النهاردة</span><h2>' + esc(w.title) + '</h2><p>' +
      w.muscles.map((m) => MUSCLES[m]).join(" + ") + " · " + w.exercises.length + " تمارين · حوالي " +
      (w.exercises.length * 9) + " دقيقة</p></div>" +
      '<div class="hero-exs">' + w.exercises.slice(0, 4).map((e) => '<span>' + esc(e.name) + "</span>").join("") + "</div>" +
      '<button class="btn btn-light btn-block btn-lg" data-action="start-session">ابدأ التمرين دلوقتي</button>';
  return page("أهلاً " + (a.name || "بيك"),
    '<section class="hero">' + hero + "</section>" +
    '<section class="glass card builder-home"><span class="hero-tag dark">ابنِ برنامجك بذكاء</span><h2>عايز تمرّن إيه في جسمك؟</h2>' +
    '<p class="muted">قولنا العضلات اللي عايز تركز عليها، زي الدراعات والصدر، واختار المدة — والبرنامج هيتبني على مقاسك بأيامك وتمارين أطلس بالفيديو.</p>' +
    '<button class="btn btn-primary btn-block btn-lg" data-action="choose-builder">' + (p && p.type === "builder" ? "عدّل برنامجي ←" : "ابنِ برنامجي دلوقتي ←") + '</button></section>' +
    '<section class="glass card"><h2>عايز تعمل إيه النهاردة؟</h2>' +
    '<p class="muted">٣ اختيارات بس، واختيارك بيبان عليه «ده اختيارك».</p>' +
    choiceCard(p && p.type === "today", "تمرين النهاردة بس", "تمرين واحد جاهز على مقاسك من خطتك الأسبوعية", 'data-action="choose-today"') +
    choiceCard(p && p.type === "duration", "برنامج تدريب بمدة", "شهر لحد سنة — خطة كاملة بهدف واضح ومتابعة", 'data-action="choose-duration"') +
    choiceCard(p && p.type === "muscle", "أدرّب عضلة معينة", "تمرين مركز لعضلة واحدة حسب استشفائها", 'data-action="choose-muscle"') +
    (p ? '<div class="notice ok">برنامجك الحالي: <strong>' + esc(programLabel()) + "</strong></div>" +
      '<div class="btn-row"><button class="btn btn-danger" data-action="cancel-program">إلغاء البرنامج الحالي</button></div>' : "") +
    "</section>", 
    { nav: "home", back: false });
}
function viewDuration() {
  const p = state.program;
  const opts = [
    [1, "شهر واحد", "بداية وملحوظة في القوة والنشاط"],
    [2, "شهرين", "فرق واضح في الشكل لو التزمت"],
    [3, "٣ شهور", "تحول حقيقي يتشاف في الصور"],
    [6, "٦ شهور", "أقصى كتلة عضلية ممكنة في المدة دي"],
    [12, "سنة كاملة", "جسم جديد فعلاً، عادة مدى الحياة"]
  ];
  return page("برنامج بمدة",
    '<section class="glass card"><h2>عايز البرنامج قد إيه؟</h2>' +
    opts.map(([m, label, sub]) => choiceCard(p && p.type === "duration" && p.months === m, label, sub, 'data-action="set-duration" data-months="' + m + '"')).join("") +
    '<p class="muted small">الخطة الأسبوعية هتفضل واحدة، والمدة بتحدد هدفك ومتابعتك وموعد إعادة التقييم.</p></section>',
    { nav: "today" });
}
function viewMuscleChoice() {
  const p = state.program;
  const fresh = muscleFreshness();
  return page("أدرّب عضلة معينة",
    '<section class="glass card"><h2>اختار العضلة</h2>' +
    Object.keys(MUSCLES).map((m) => choiceCard(
      p && p.type === "muscle" && p.muscle === m,
      MUSCLES[m], "الاستشفاء: " + fresh[m].label + " (" + fresh[m].pct + "٪) — " + exByMuscle(m).length + " تمارين",
      'data-action="set-muscle" data-muscle="' + m + '"')).join("") +
    "</section>", { nav: "today" });
}

function readinessCard() {
  const r = state.readiness[todayKey()] || { sleep: 3, soreness: 2, energy: 3 };
  const done = Boolean(state.readiness[todayKey()]);
  const slider = (key, label, low, high) =>
    '<label class="field"><span>' + label + ': <strong id="rd-' + key + '-val">' + r[key] + "</strong> من ٥</span>" +
    '<input type="range" min="1" max="5" step="1" value="' + r[key] + '" data-readiness="' + key + '">' +
    '<span class="small muted">' + low + " ←→ " + high + "</span></label>";
  return '<section class="glass card"><h3>جاهزيتك النهاردة ' + (done ? '<span class="pill good">اتسجلت ✓</span>' : "") + "</h3>" +
    slider("sleep", "نومك امبارح", "وحش", "ممتاز") +
    slider("soreness", "وجع العضلات", "مفيش", "وجع جامد") +
    slider("energy", "طاقتك", "فاصل", "مولع") +
    "<p><strong>" + esc(readinessFactor().label) + "</strong></p>" +
    '<button class="btn btn-ghost btn-block" data-action="save-readiness">احفظ الجاهزية وعدّل الأوزان</button></section>';
}
function exerciseRow(ex, i) {
  const s = suggestedWeight(ex);
  return '<div class="row-item"><span class="pill">' + (i + 1) + '</span><div class="grow">' +
    "<strong>" + esc(ex.name) + "</strong><br><span class=\"small muted\">" + MUSCLES[ex.muscle] + " — " +
    ex.sets + " مجموعات × " + esc(ex.reps) + " عدة — راحة " + (ex.restSec || 90) + " ثانية — إيقاع " + esc(ex.tempo) + "</span><br>" +
    '<span class="small">الوزن المقترح: <strong>' + (s.weight > 0 ? s.weight + " كجم" : "وزن الجسم") + "</strong> — " + esc(s.why) + "</span></div>" +
    '<button class="btn btn-ghost" data-action="open-exercise" data-id="' + ex.id + '">شوفه</button></div>';
}
function currentWorkout() {
  const p = state.program;
  if (p && p.type === "builder") { const t = todayPlan(); return Object.assign({}, t, { title: t.rest ? t.title : t.title + " — أسبوع " + builderPhase(p).week }); }
  if (p && p.type === "muscle") {
    return { title: "تمرين " + MUSCLES[p.muscle], muscles: [p.muscle], exercises: exByMuscle(p.muscle).slice(0, 6).map((e) => Object.assign({}, e, { restSec: e.factor >= 0.55 ? 120 : e.factor >= 0.28 ? 90 : 60 })), rest: false };
  }
  const t = todayPlan();
  return t;
}
function viewToday() {
  const w = currentWorkout();
  const doneToday = state.sessions.some((s) => s.date.slice(0, 10) === todayKey());
  const p = state.program;
  let body = '<section class="glass card program-head"><span class="hero-tag dark">برنامجك الفعلي</span>' +
    '<h2>' + (p ? esc(programLabel()) : 'خطتك الأسبوعية') + '</h2>' +
    (p && p.type === 'builder'
      ? '<p class="muted"><strong>' + esc(builderPhase(p).label) + '</strong> · ' + daysPerWeek() + ' أيام تمرين في الأسبوع</p>'
      : '<p class="muted">' + daysPerWeek() + ' أيام تمرين في الأسبوع — اضغط أي يوم تحت عشان تفتح تمرينه كامل.</p>') +
    '</section>';
  if (w.rest) {
    const nx = nextWorkoutDay();
    body += '<section class="glass card center"><h2>النهاردة راحة 🌙</h2>' +
      '<p>العضل بيكبر في الراحة مش في التمرين. امشِ، اشرب مية، ونام كويس.</p>' +
      '<div class="btn-row"><button class="btn btn-ghost" data-nav="swimming">سباحة خفيفة</button></div></section>';
    if (nx) {
      const nw = workoutForDay(nx.dayIndex);
      body += '<section class="glass card">' +
        workoutPreviewHTML(nw, 'التمرين الجاي: ' + nx.day + ' — ' + nw.title) +
        '<button class="btn btn-primary btn-block btn-lg" data-action="start-day" data-day="' + nx.dayIndex + '">' +
        (nx.offset === 1 ? 'ابدأ تمرين بكرة النهاردة ←' : 'ابدأ التمرين الجاي دلوقتي ←') + '</button></section>';
    }
  } else {
    body += '<section class="glass card">' +
      workoutPreviewHTML(w, 'تمرين النهاردة: ' + w.title) +
      (doneToday ? '<div class="notice ok">خلصت تمرين النهاردة ✓ — أحسنت. تقدر تعمل تمرين إضافي خفيف لو حابب.</div>' : '') +
      '<button class="btn btn-primary btn-block btn-lg" data-action="start-session">ابدأ التمرين دلوقتي ←</button>' +
      '<div class="btn-row"><button class="btn btn-danger" data-action="cancel-workout">إلغاء تمرين النهاردة</button></div></section>';
  }
  body += weeklyProgramHTML();
  body += readinessCard();
  return page("تمريني", body, { nav: "today", back: false });
}
function viewWeek() {
  return page("برنامجي الأسبوعي",
    weeklyProgramHTML() +
    '<section class="glass card"><div class="btn-row"><button class="btn btn-ghost" data-action="redo-assessment">غيّر أيام تمريني</button></div></section>',
    { nav: "today", back: false });
}
function recoveryCard() {
  const fresh = muscleFreshness();
  return '<section class="glass card"><h3>خريطة الاستشفاء</h3>' +
    Object.keys(MUSCLES).map((m) =>
      '<div class="row-item"><div class="grow"><strong>' + MUSCLES[m] + '</strong> <span class="pill ' + fresh[m].cls + '">' + fresh[m].label + "</span>" +
      '<div class="bar-track" style="margin-top:6px"><div class="bar-fill ' + fresh[m].cls + '" style="width:' + fresh[m].pct + '%"></div></div></div>' +
      "<strong>" + fresh[m].pct + "٪</strong></div>").join("") +
    '<p class="small muted">العضلة بتحتاج حوالي ٤٨-٧٢ ساعة عشان تستشفى بالكامل بعد تمرين تقيل.</p></section>';
}

/* ============ نتيجة بعد قد إيه؟ ============ */
let timelineSel = { muscles: [], months: 3 };
function timelineVerdict() {
  const a = state.assessment;
  const m = timelineSel.months;
  const beginner = a.experience === "مبتدئ خالص" || a.experience === "اتمرنت قبل كده ورجعت";
  const rate = beginner ? 0.9 : a.experience === "متقدم" ? 0.25 : 0.5; // كجم عضل شهرياً تقريبياً
  const gain = (rate * m).toFixed(1);
  const warns = healthWarnings();
  let verdict, smart;
  if (m === 1) {
    verdict = "في شهر: قوتك هتزيد بشكل ملحوظ ونشاطك هيتغير، والشكل هيبدأ يبان سنة صغيرة خصوصاً لو مبتدئ. عضل صافي حوالي " + gain + " كجم لو أكلك ونومك مظبوطين.";
    smart = "الاختيار الذكي لشهر: ركز على تعلم الأداء الصحيح وزيادة الأوزان تدريجياً، ومتستناش تحول شكلي كبير.";
  } else if (m === 3) {
    verdict = "في ٣ شهور: ده أول تحول حقيقي يتشاف في الصور والهدوم. عضل صافي تقريبي " + gain + " كجم، مع فرق واضح في القوة.";
    smart = "الاختيار الذكي: ٣ شهور التزام كامل بالخطة والأكل — دي المدة اللي بتفرق فعلاً.";
  } else if (m === 6) {
    verdict = "في ٦ شهور: أقصى كتلة عضلية ممكنة في المدة دي حوالي " + gain + " كجم عضل صافي للمبتدئ الملتزم، وأقل للمتقدم. الناس هتلاحظ الفرق من غير ما تقول.";
    smart = "الاختيار الذكي: ٦ شهور مع إعادة تقييم كل ٣ شهور وتعديل السعرات حسب وزنك.";
  } else {
    verdict = "في سنة: جسم مختلف فعلاً. العضل الصافي ممكن يوصل " + gain + " كجم في أول سنة للمبتدئ، وبعدها المعدل بيهدى وده طبيعي.";
    smart = "الاختيار الذكي لسنة: فكر فيها كعادة حياة، وقسمها مراحل ٣ شهور عشان متملش.";
  }
  if (a.goal === "أخس دهون") verdict += " وبما إن هدفك خسارة دهون، الميزان ممكن ينزل ٢-٤ كجم شهرياً بشكل صحي مع الحفاظ على عضلك بالبروتين العالي.";
  return { verdict, smart, warns };
}
function viewTimeline() {
  const opts = [
    [1, "شهر — نتيجة ملحوظة", "قوة ونشاط وبداية فرق في الشكل"],
    [3, "٣ شهور — تحول حقيقي", "الفرق يتشاف في الصور والهدوم"],
    [6, "٦ شهور — أقصى كتلة", "أكبر عضل ممكن في المدة دي"],
    [12, "سنة — جسم جديد", "عادة حياة ونتيجة تدوم"]
  ];
  const v = timelineVerdict();
  return page("نتيجة بعد قد إيه؟",
    '<section class="glass card"><h2>عايز تكبر إيه؟</h2><div class="chips">' +
    ["الدراع كله", "الترابيس", "الصدر", "الكتف", "الضهر", "الرجلين", "البطن", "الجسم كله"].map((m) =>
      chip(timelineSel.muscles.includes(m), m, 'data-action="timeline-muscle" data-value="' + m + '"')).join("") +
    "</div><h2>في قد إيه؟</h2>" +
    opts.map(([m, label, sub]) => choiceCard(timelineSel.months === m, label, sub, 'data-action="timeline-months" data-months="' + m + '"')).join("") +
    '<div class="notice ok"><strong>الحكم الصريح' +
    (timelineSel.muscles.length ? " على " + esc(timelineSel.muscles.join(" و")) : "") + ":</strong><br>" + esc(v.verdict) + "</div>" +
    "<p><strong>" + esc(v.smart) + "</strong></p>" +
    v.warns.map((w) => '<div class="notice">' + esc(w) + "</div>").join("") +
    '<p class="small muted">الأرقام دي تقديرات واقعية من معدلات بناء العضل المعروفة، مش وعود تسويقية. نتيجتك الفعلية بتتوقف على التزامك وأكلك ونومك.</p>' +
    '<div class="btn-row"><button class="btn btn-primary" data-action="timeline-start">ابدأ برنامج ' +
    ({ 1: "شهر", 3: "٣ شهور", 6: "٦ شهور", 12: "سنة" }[timelineSel.months]) + " ←</button></div></section>",
    { nav: "today" });
}

/* ============ مكتبة التمارين وتفاصيل التمرين ============ */
let libFilter = "all";
let figState = { playing: true, speed: 1, progress: 0 };

/* صور تمارين احترافية (بداية/ذروة الحركة) — Exercise data by RepDB (repdb.co), free tier with attribution */
const EX_MEDIA_MAIN = { "farmer-carry":1, "plank":1 };
const EX_MEDIA_MAP = {"bench-press": "bench-press", "incline-db": "incline-db-press", "chest-fly": "cable-fly", "push-up": "push-up", "machine-press": "chest-press-machine", "dips": "dips", "deadlift": "deadlift", "lat-pulldown": "lat-pulldown", "barbell-row": "barbell-row", "seated-row": "seated-cable-row", "pull-up": "pull-up", "db-row": "single-arm-db-row", "squat": "squat", "leg-press": "leg-press", "romanian": "romanian-deadlift", "lunge": "db-lunge", "leg-curl": "leg-curl", "calf-raise": "dumbbell-calf-raise", "ohp": "ohp", "db-shoulder": "dumbbell-shoulder-press", "lateral-raise": "lateral-raise", "rear-delt": "rear-delt-fly", "face-pull": "face-pull", "barbell-curl": "barbell-curl", "db-curl": "seated-dumbbell-curl", "hammer-curl": "hammer-curl", "triceps-pushdown": "tricep-pushdown", "overhead-ext": "machine-triceps-extension", "close-grip": "close-grip-bench-press", "shrug": "db-shrug", "upright-row": "upright-row", "farmer-carry": "dumbbell-farmers-walk", "crunch": "crunches", "leg-raise": "hanging-leg-raise", "cable-crunch": "cable-crunch", "plank": "plank"};
const EX_MEDIA_BASE = "https://raw.githubusercontent.com/RepDB/exercise-dataset/main/images/flat/";
function exMedia(ex, playing, speed) {
  const dur = (2.6 / (speed || 1)).toFixed(2) + "s";
  const cls = "ex-media" + (playing ? "" : " paused");
  if (EX_MEDIA_MAIN[ex.id]) return '<span class="' + cls + '"><img loading="lazy" alt="' + esc(ex.name) + '" src="' + EX_MEDIA_BASE + EX_MEDIA_MAP[ex.id] + '-main.webp"></span>';
  return '<span class="' + cls + '" style="--dur:' + dur + '">' +
    '<img loading="lazy" alt="' + esc(ex.name) + ' — بداية الحركة" src="' + EX_MEDIA_BASE + EX_MEDIA_MAP[ex.id] + '-start.webp">' +
    '<img loading="lazy" class="peak" alt="' + esc(ex.name) + ' — ذروة الحركة" src="' + EX_MEDIA_BASE + EX_MEDIA_MAP[ex.id] + '-peak.webp"></span>';
}
function figureBlock(ex) {
  const phases = phaseText(ex);
  return '<div class="figure-wrap">' + atlasVideoHTML(EX_VIDEO[ex.id]) +
    '<p class="small muted center">فيديو حقيقي من أطلس النشط — شغّل ووقّف واسحب شريط الفيديو لأي نقطة</p></div>' +
    '<div class="phase-box"><div class="phase">١) ' + esc(phases[0]) + '</div><div class="phase">٢) ' + esc(phases[1]) + "</div>" +
    '<p style="margin:.5em 0 0">الإيقاع: <strong>' + esc(ex.tempo) + "</strong> (نزول-ثبات-طلوع بالثواني)</p></div>";
}
let libSearch = "";
let libFavOnly = false;
function libraryList() {
  let list = libFilter === "all" ? EXERCISES.slice() : exByMuscle(libFilter);
  if (libFavOnly) list = list.filter((ex) => isFavorite(ex.id));
  const q = libSearch.trim().toLowerCase();
  if (q) {
    list = list.filter((ex) =>
      ex.name.toLowerCase().includes(q) ||
      exNameEn(ex).toLowerCase().includes(q) ||
      MUSCLES[ex.muscle].includes(q) ||
      EQUIP_AR[ex.equip].includes(q) ||
      EQUIP_EN[ex.equip].includes(q) ||
      exTargets(ex).join(" ").includes(q));
  }
  return list;
}
function libraryGridHTML() {
  const list = libraryList();
  if (!list.length) {
    return '<p class="muted center">' + (libFavOnly && !state.favorites.length
      ? "لسه معندكش تمارين مفضلة. افتح أي تمرين واضغط «أضف للمفضلة»."
      : "مفيش تمرين مطابق لبحثك. جرّب كلمة تانية بالعربي أو الإنجليزي.") + "</p>";
  }
  return list.map((ex) => '<button class="ex-card" data-action="open-exercise" data-id="' + ex.id + '">' +
    '<span class="ex-thumb">' + exMedia(ex, true, 1) + "</span>" +
    "<strong>" + (isFavorite(ex.id) ? "★ " : "") + esc(ex.name) + "</strong>" +
    '<span dir="ltr">' + esc(exNameEn(ex)) + "</span>" +
    "<span>" + MUSCLES[ex.muscle] + " · " + EQUIP_AR[ex.equip] + " · " + ex.sets + "×" + esc(ex.reps) + "</span></button>").join("");
}
function viewLibrary() { return viewAtlas(); }
function viewExercise(id) {
  const ex = exById(id);
  if (!ex) return viewLibrary();
  const s = suggestedWeight(ex);
  const pr = state.prs[ex.id];
  const fav = isFavorite(ex.id);
  const alts = alternativesFor(ex, 4);
  return page(ex.name,
    '<section class="glass card"><h2>' + esc(ex.name) + '</h2>' +
    '<p class="muted" dir="ltr" style="text-align:right">' + esc(exNameEn(ex)) + "</p>" +
    '<p><span class="pill">' + MUSCLES[ex.muscle] + '</span> <span class="pill">' +
    EQUIP_AR[ex.equip] + "</span> " +
    '<span class="pill">' + ex.sets + " × " + esc(ex.reps) + "</span></p>" +
    figureBlock(ex) +
    '<div class="btn-row"><button class="btn ' + (fav ? "btn-primary" : "btn-ghost") +
    '" data-action="toggle-favorite" data-id="' + ex.id + '">' +
    (fav ? "★ في المفضلة — شيله" : "☆ أضف للمفضلة") + "</button></div>" +
    '<h3>العضلات المستهدفة</h3><div class="chips">' +
    exTargets(ex).map((t, i) => '<span class="pill ' + (i === 0 ? "good" : "") + '">' + esc(t) + (i === 0 ? " (الأساسية)" : "") + "</span>").join("") +
    "</div>" +
    '<h3>خطوات الأداء بالعربي</h3><ol>' + exStepsAr(ex).map((st) => "<li>" + esc(st) + "</li>").join("") + "</ol>" +
    "<p><strong>نصيحة الأداء:</strong> " + esc(ex.tip) + "</p>" +
    "<p>الوزن المقترح ليك: <strong>" + (s.weight > 0 ? s.weight + " كجم" : "وزن الجسم") + "</strong> — " + esc(s.why) + "</p>" +
    (s.last ? "<p>آخر مرة: " + s.last.weight + " كجم × " + s.last.reps + " عدة (RPE " + s.last.rpe + ") يوم " + esc(s.last.date.slice(0, 10)) + "</p>" : "") +
    (pr ? "<p>🏆 أفضل وزن ليك: <strong>" + pr.weight + " كجم × " + pr.reps + "</strong> يوم " + esc(pr.date.slice(0, 10)) + "</p>" : "") +
    '<div class="btn-row"><button class="btn btn-primary" data-action="start-single" data-id="' + ex.id + '">اتمرن التمرين ده ←</button></div>' +
    "</section>" +
    '<section class="glass card"><h3>بدائل لنفس العضلة بأدوات تانية</h3>' +
    '<p class="small muted">لو الأداة مشغولة أو مش متاحة، دي تمارين ' + MUSCLES[ex.muscle] + " البديلة:</p>" +
    alts.map((a) => '<div class="row-item"><div class="grow"><strong>' + (isFavorite(a.id) ? "★ " : "") + esc(a.name) +
      '</strong> <span class="pill">' + EQUIP_AR[a.equip] + '</span><br><span class="small muted">' +
      a.sets + " × " + esc(a.reps) + " — " + esc(exTargets(a).join("، ")) + "</span></div>" +
      '<button class="btn btn-ghost" data-action="open-exercise" data-id="' + a.id + '">شوفه</button></div>').join("") +
    "</section>", { nav: "today" });
}

/* ============ مشغّل التمرين ============ */
let session = null; // {title, muscles, exercises, exIndex, setIndex, doneSets, startedAt}
let restTimer = null;
function startSession(workout) {
  session = {
    title: workout.title, muscles: workout.muscles.slice(),
    exercises: workout.exercises.slice(), exIndex: 0, setIndex: 0,
    doneSets: 0, startedAt: new Date().toISOString()
  };
  figState = { playing: true, speed: 1, progress: 0 };
  navigate("session");
}
function viewSession() {
  if (!session) return viewToday();
  const ex = session.exercises[session.exIndex];
  if (!ex) return viewSessionFeedback();
  const s = suggestedWeight(ex);
  const totalSets = session.exercises.reduce((n, e) => n + e.sets, 0);
  const pct = Math.round(session.doneSets / totalSets * 100);
  return page(session.title,
    '<div class="progress-track"><div class="progress-fill" style="width:' + pct + '%"></div></div>' +
    '<section class="glass card"><p class="muted">تمرين ' + (session.exIndex + 1) + " من " + session.exercises.length +
    " — مجموعة " + (session.setIndex + 1) + " من " + ex.sets + "</p>" +
    "<h2>" + esc(ex.name) + "</h2>" + figureBlock(ex) +
    "<p><strong>نصيحة:</strong> " + esc(ex.tip) + "</p>" +
    "<p>الهدف: <strong>" + esc(ex.reps) + " عدة</strong> — راحة بين المجموعات: <strong>" + (ex.restSec || 90) + " ثانية</strong> — الوزن المقترح: <strong>" +
    (s.weight > 0 ? s.weight + " كجم" : "وزن الجسم") + "</strong><br><span class=\"small muted\">" + esc(s.why) + "</span></p>" +
    '<div class="set-log">' +
    '<label class="field"><span>الوزن (كجم)</span><input type="number" id="set-weight" inputmode="decimal" step="2.5" value="' + s.weight + '"></label>' +
    '<label class="field"><span>العدات</span><input type="number" id="set-reps" inputmode="numeric" value="10"></label>' +
    '<label class="field"><span>المجهود RPE (١-١٠)</span><input type="number" id="set-rpe" inputmode="numeric" min="1" max="10" value="8"></label>' +
    "</div>" +
    '<div id="rest-box"></div>' +
    '<div class="btn-row"><button class="btn btn-primary" data-action="log-set">سجّل المجموعة ✓</button></div>' +
    '<div class="btn-row"><button class="btn btn-ghost" data-action="skip-exercise">تخطي التمرين</button>' +
    '<button class="btn btn-danger" data-action="cancel-session">إلغاء التمرين</button></div>' +
    "</section>", { nav: "today" });
}
function startRestTimer(seconds) {
  const box = $("#rest-box");
  if (!box) return;
  clearInterval(restTimer);
  let left = seconds;
  const draw = () => {
    box.innerHTML = '<div class="notice ok center">راحة بين المجموعات<div class="timer">' +
      Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0") + "</div>" +
      '<button class="btn btn-ghost" data-action="skip-rest">تخطي الراحة</button></div>';
  };
  draw();
  restTimer = setInterval(() => {
    left--;
    if (left <= 0) { clearInterval(restTimer); box.innerHTML = '<div class="notice ok center"><strong>يلا، المجموعة الجاية 💪</strong></div>'; }
    else draw();
  }, 1000);
}
let feedback = { feeling: "", pain: "" };
function viewSessionFeedback() {
  return page("خلصت التمرين 🎉",
    '<section class="glass card"><h2>أحسنت يا ' + esc(state.assessment.name || "بطل") + "!</h2>" +
    "<p>سجلت " + (session ? session.doneSets : 0) + " مجموعة. قولنا حاسس بإيه عشان البرنامج يتعلم عنك:</p>" +
    "<h3>إحساسك العام</h3><div class=\"chips\">" +
    ["ممتاز ومولع", "كويس", "تعبان", "مجهد قوي"].map((f) => chip(feedback.feeling === f, f, 'data-action="fb-feeling" data-value="' + f + '"')).join("") +
    "</div><h3>في ألم؟</h3><div class=\"chips\">" +
    ["لا، مفيش ألم", "وجع عضلات طبيعي", "ألم في مفصل"].map((f) => chip(feedback.pain === f, f, 'data-action="fb-pain" data-value="' + f + '"')).join("") +
    '</div><div class="btn-row"><button class="btn btn-primary" data-action="finish-session">احفظ وخلص ←</button></div></section>',
    { nav: "today" });
}
function finishSession() {
  if (!session) { navigate("today", null, false); render(); return; }
  const insights = [];
  if (feedback.pain === "ألم في مفصل") insights.push("سجلنا ألم مفصل بعد تمرين «" + session.title + "»: التمرين الجاي هنخفف الشدة، ولو الألم استمر استشير دكتور.");
  if (feedback.feeling === "مجهد قوي") insights.push("حسيت بإجهاد قوي: هنراقب جاهزيتك ونومك قبل التمرين الجاي ونخفف لو لزم.");
  if (feedback.feeling === "ممتاز ومولع") insights.push("طاقتك كانت ممتازة في «" + session.title + "»: جاهز لزيادة صغيرة في الأوزان المرة الجاية.");
  if (feedback.pain === "لا، مفيش ألم" && feedback.feeling === "كويس") insights.push("تمرين «" + session.title + "» عدى من غير ألم وبإحساس كويس: الخطة ماشية على مقاسك.");
  state.sessions.push({
    date: new Date().toISOString(), title: session.title, muscles: session.muscles,
    sets: session.doneSets, feeling: feedback.feeling, pain: feedback.pain
  });
  insights.forEach((i) => state.insights.unshift({ date: todayKey(), text: i }));
  state.insights = state.insights.slice(0, 30);
  session = null;
  feedback = { feeling: "", pain: "" };
  save();
  toast("اتحفظ التمرين ✓ البرنامج اتعلم عنك حاجة جديدة");
  navigate("progress", null, false);
  render();
}

/* ============ تقدمي ============ */
function weeklyGoalTarget() {
  const g = Number(state.weeklyGoal);
  return g >= 1 && g <= 7 ? g : daysPerWeek();
}
function sessionsThisWeek() {
  return state.sessions.filter((x) => Date.now() - new Date(x.date).getTime() < 7 * 864e5).length;
}
function weeklyGoalCard() {
  const target = weeklyGoalTarget();
  const done = sessionsThisWeek();
  const pct = Math.min(100, Math.round(done / target * 100));
  const r = 52, circ = 2 * Math.PI * r;
  const filled = circ * Math.min(1, done / target);
  return '<section class="glass card"><h3>هدفك الأسبوعي</h3><div class="goal-ring-wrap">' +
    '<svg class="goal-ring" viewBox="0 0 130 130" role="img" aria-label="أنجزت ' + done + " من " + target + ' جلسات هذا الأسبوع">' +
    '<circle cx="65" cy="65" r="' + r + '" class="ring-bg"/>' +
    '<circle cx="65" cy="65" r="' + r + '" class="ring-fill" stroke-dasharray="' + filled.toFixed(1) + " " + circ.toFixed(1) + '"/>' +
    '<text x="65" y="62" class="ring-num">' + done + "/" + target + '</text>' +
    '<text x="65" y="84" class="ring-lbl">جلسة الأسبوع ده</text></svg>' +
    '<div class="grow"><p>' + (done >= target
      ? "<strong>حققت هدفك الأسبوعي 🎉</strong> أي جلسة زيادة بونص، بس متزودش على جسمك."
      : "فاضلك <strong>" + (target - done) + "</strong> " + (target - done === 1 ? "جلسة" : "جلسات") + " على هدفك (" + pct + "٪).") + "</p>" +
    '<p class="small muted">الهدف الافتراضي من خطتك (' + daysPerWeek() + ' أيام). عدّله على قد ظروفك:</p>' +
    '<div class="btn-row"><button class="btn btn-ghost" data-action="goal-minus" aria-label="قلل الهدف">−</button>' +
    '<button class="btn btn-ghost" disabled>' + target + ' جلسات / أسبوع</button>' +
    '<button class="btn btn-ghost" data-action="goal-plus" aria-label="زوّد الهدف">+</button></div>' +
    "</div></div></section>";
}
function bestWeights() {
  const best = {};
  state.logs.forEach((l) => {
    const w = Number(l.weight) || 0;
    if (w <= 0) return;
    if (!best[l.exId] || w > best[l.exId].weight ||
        (w === best[l.exId].weight && Number(l.reps) > best[l.exId].reps)) {
      best[l.exId] = { weight: w, reps: Number(l.reps) || 0, date: l.date };
    }
  });
  Object.keys(state.prs).forEach((id) => {
    const pr = state.prs[id];
    if (!best[id] || pr.weight > best[id].weight) best[id] = pr;
  });
  return Object.keys(best).map((id) => ({ ex: exById(id), pr: best[id] }))
    .filter((x) => x.ex)
    .sort((a, b) => b.pr.weight - a.pr.weight);
}
function viewProgress() {
  const counts = weeklySetsByMuscle();
  const prList = bestWeights();
  const lastWeight = state.weightLog.length ? state.weightLog[state.weightLog.length - 1] : null;
  const firstWeight = state.weightLog.length ? state.weightLog[0] : null;
  const weekSessions = state.sessions.filter((s) => Date.now() - new Date(s.date).getTime() < 7 * 864e5).length;
  return page("تقدمي",
    weeklyGoalCard() +
    '<section class="glass card"><h2>أرقامك</h2><div class="stat-grid">' +
    '<div class="stat"><span class="num">' + state.sessions.length + '</span><span class="lbl">تمرين منجز</span></div>' +
    '<div class="stat"><span class="num">' + weekSessions + '</span><span class="lbl">تمرين الأسبوع ده</span></div>' +
    '<div class="stat"><span class="num">' + state.logs.length + '</span><span class="lbl">مجموعة مسجلة</span></div>' +
    '<div class="stat"><span class="num">' + (lastWeight ? lastWeight.kg : (state.assessment.weight || "—")) + ' كجم</span><span class="lbl">وزنك الحالي' +
    (firstWeight && lastWeight && firstWeight !== lastWeight ? " (بدأت " + firstWeight.kg + ")" : "") + "</span></div></div>" +
    '<div class="grid2"><label class="field"><span>سجّل وزنك النهاردة (كجم)</span>' +
    '<input type="number" id="weight-input" inputmode="decimal" step="0.1" placeholder="مثال: 78.5"></label>' +
    '<div class="field"><span style="display:block;margin-bottom:6px">&nbsp;</span>' +
    '<button class="btn btn-primary btn-block" data-action="log-weight">احفظ الوزن</button></div></div>' +
    (state.weightLog.length ? "<p class=\"small muted\">آخر تسجيلات: " +
      state.weightLog.slice(-5).map((w) => w.date + ": " + w.kg + " كجم").join(" — ") + "</p>" : "") +
    "</section>" +
    diarySection() + coachCard() +
    '<section class="glass card"><h3>🏆 أفضل أوزانك لكل تمرين</h3>' +
    (prList.length ? "<div class=\"table-wrap\"><table><tr><th>التمرين</th><th>أفضل وزن</th><th>العدات</th><th>التاريخ</th></tr>" +
      prList.map((x) => "<tr><td>" + esc(x.ex.name) + "</td><td><strong>" + x.pr.weight + " كجم</strong></td><td>" + x.pr.reps + "</td><td>" + esc(String(x.pr.date).slice(0, 10)) + "</td></tr>").join("") + "</table></div>" +
      '<p class="small muted">دي أعلى أوزان سجلتها فعلاً في كل تمرين، وبتتحدث لوحدها مع كل مجموعة جديدة.</p>'
      : '<div class="empty-state"><strong>لسه مفيش أوزان مسجلة</strong>أول تمرين تسجله هيبقى بداية أرقامك.</div>') +
    "</section>" +
    '<section class="glass card"><h3>حجم التدريب الأسبوعي لكل عضلة</h3>' +
    '<p class="small muted">MEV = أقل حجم يجيب نتيجة، MAV = الحجم الأمثل، MRV = أقصى حجم تقدر تستشفى منه.</p>' +
    "<div class=\"table-wrap\"><table><tr><th>العضلة</th><th>مجموعاتك</th><th>MEV</th><th>MAV</th><th>MRV</th><th>الحالة</th></tr>" +
    Object.keys(MUSCLES).map((m) => {
      const [mev, mav, mrv] = VOLUME_LANDMARKS[m];
      const c = counts[m];
      const st = c === 0 ? ["لسه", ""] : c < mev ? ["أقل من اللازم", "warn"] : c <= mav ? ["في المنطقة المثالية", "good"] : c <= mrv ? ["عالي", "warn"] : ["فوق قدرتك على الاستشفاء", "bad"];
      return "<tr><td>" + MUSCLES[m] + "</td><td>" + c + "</td><td>" + mev + "</td><td>" + mav + "</td><td>" + mrv +
        '</td><td><span class="pill ' + st[1] + '">' + st[0] + "</span></td></tr>";
    }).join("") + "</table></div>" +
    '<div class="notice">' + esc(plateauNote()) + "</div></section>" +
    recoveryCard() +
    (state.insights.length ? '<section class="glass card"><h3>🧠 اتعلمت عنك</h3>' +
      state.insights.slice(0, 8).map((i) => '<div class="row-item"><div class="grow">' + esc(i.text) +
        '<br><span class="small muted">' + esc(i.date) + "</span></div></div>").join("") + "</section>" : ""),
    { nav: "progress", back: false });
}

/* ============ كرة قدم وسباحة ============ */
function footballCountdownText() {
  const now = new Date();
  let start = new Date(now.getFullYear(), 2, 1);
  if (now >= new Date(now.getFullYear(), 3, 1)) start = new Date(now.getFullYear() + 1, 2, 1);
  if (now >= start) return "موسم كرة القدم بدأ — دخل وقت التدريب في الملعب مع تجهيز الرجلين.";
  const days = Math.ceil((start - now) / 864e5);
  return "فاضل " + days + " يوم على أول مارس — كمّل تجهيز الرجلين لحد وقتها.";
}

function viewFootball() {
  const drills = [
    ["إحماء ديناميكي", "١٠ دقائق", "جري خفيف، ركب عالية، فتح وغلق الورك، وتسارعات قصيرة."],
    ["سكوات بوزن الجسم + قفز", "٣ × ١٢", "قوة انفجارية للرجلين، اهبط بنعومة وركبك لبره."],
    ["طعنات مشي", "٣ × ١٠ لكل رجل", "توازن وقوة رجل واحدة زي ما بيحصل في الملعب."],
    ["سمانة على درجة", "٤ × ١٥", "كاحل قوي = سرعة وانطلاق أسرع."],
    ["جسر مؤخرة برجل واحدة", "٣ × ١٢", "بيحمي العضلة الخلفية من الشد."],
    ["توازن على رجل واحدة", "٣ × ٤٠ ثانية", "ثبات الكاحل والركبة وانت بتغير اتجاهك."],
    ["تسارعات ٢٠ متر", "٦ مرات", "راحة كاملة بين كل مرة، جودة قبل كمية."]
  ];
  return page("كرة قدم ⚽",
    '<section class="glass card"><h2>تدريب كرة القدم يبدأ في مارس</h2><p class="muted">' + footballCountdownText() + "</p>" +
    '<div class="notice ok">كرة القدم بره جدولك الحالي دلوقتي. لحد مارس، شغلنا تجهيز الرجلين واللياقة عشان تدخل الموسم جاهز ومش مصاب.</div>' +
    "<h3>تدريبات تجهيز الرجلين (مرتين أسبوعياً)</h3>" +
    drills.map(([n, d, desc]) => '<div class="row-item"><div class="grow"><strong>' + n + '</strong> <span class="pill">' + d +
      '</span><br><span class="small muted">' + desc + "</span></div></div>").join("") +
    '<p class="small muted">اعملها في أيام غير أيام تمرين الرجلين التقيل، ووقف أي تدريب يسبب ألم حاد.</p></section>',
    { nav: "more" });
}
let swimStroke = "حرة";
function viewSwimming() {
  const strokes = [
    ["حرة", "أسرع سباحة وأساس اللياقة. جسمك مستقيم، ولف جسمك مع كل ضربة، واتنفس على الجنب."],
    ["صدر", "أهدى سباحة ومناسبة للاستشفاء. الضربة والركل مع بعض، وانزلق بعد كل دورة."],
    ["ضهر", "ممتازة للضهر والكتف. راسك ثابتة وبصك لفوق، ورجليك بتخبط باستمرار."],
    ["فراشة", "الأصعب والأقوى. حركة موجية من الجسم كله، ابدأ بمسافات قصيرة."]
  ];
  const drills = [
    ["تدريب الرجلين باللوح", "٤ × ٢٥ متر ركل بس"],
    ["دراع واحدة", "٤ × ٢٥ متر لكل دراع"],
    ["انزلاق وعدّ الضربات", "حاول تقلل عدد ضرباتك كل طول"],
    ["فترات سرعة", "٨ × ٢٥ متر سريع مع راحة ٣٠ ثانية"]
  ];
  const total = state.swimLog.reduce((n, s) => n + Number(s.meters || 0), 0);
  return page("سباحة 🏊",
    '<section class="glass card"><h2>أنواع السباحة</h2>' +
    strokes.map(([n, desc]) => '<div class="row-item"><div class="grow"><strong>' + n +
      '</strong><br><span class="small muted">' + desc + "</span></div></div>").join("") +
    "<h3>تدريبات تحسن أسلوبك</h3>" +
    drills.map(([n, d]) => '<div class="row-item"><div class="grow"><strong>' + n + '</strong><br><span class="small muted">' + d + "</span></div></div>").join("") +
    "</section>" +
    '<section class="glass card"><h3>سجل مسافتك</h3>' +
    '<p>إجمالي اللي سبحته: <strong>' + fmt(total) + " متر</strong></p><div class=\"chips\">" +
    strokes.map(([n]) => chip(swimStroke === n, n, 'data-action="swim-stroke" data-value="' + n + '"')).join("") +
    '</div><div class="grid2"><label class="field"><span>المسافة (متر)</span>' +
    '<input type="number" id="swim-meters" inputmode="numeric" placeholder="مثال: 500"></label>' +
    '<div class="field"><span style="display:block;margin-bottom:6px">&nbsp;</span>' +
    '<button class="btn btn-primary btn-block" data-action="log-swim">احفظ السباحة</button></div></div>' +
    (state.swimLog.length ? "<p class=\"small muted\">آخر مرات: " +
      state.swimLog.slice(-5).map((s) => s.date + ": " + s.meters + "م " + esc(s.stroke)).join(" — ") + "</p>" : "") +
    "</section>", { nav: "more" });
}

/* ============ المزيد ============ */
function viewMore() {
  const t = calcTargets();
  const userLine = currentUser
    ? "مسجل دخولك بـ " + esc(currentUser.email || "")
    : state.preview ? "بتجرب من غير حساب — بياناتك على جهازك بس" : "";
  const items = [
    ["football", "كرة قدم", "تبدأ في مارس — تجهيز رجلين لحد وقتها"],
    ["swimming", "سباحة", "أنواع وتدريبات وسجل مسافة"],
    ["timeline", "نتيجة بعد قد إيه؟", "توقعات صريحة من غير وعود كذابة"],
    ["nutrition", "التغذية والسعرات", "أكلك اليومي على مقاس هدفك"],
    ["encyclopedia", "الموسوعة", "معلومات عن التمرين والأكل والاستشفاء"],
    ["summary", "البرنامج اتعلم عنك", "صورتك وسعراتك وبروتينك"]
  ];
  return page("المزيد",
    '<section class="glass card"><h2>' + esc(state.assessment.name || "حسابك") + "</h2>" +
    '<p class="muted">' + userLine + "</p>" +
    "<p>سعراتك اليومية: <strong>" + fmt(t.calories) + "</strong> — بروتين: <strong>" + fmt(t.protein) + " جم</strong>" +
    (state.program ? "<br>برنامجك الحالي: <strong>" + esc(programLabel()) + "</strong>" : "") + "</p></section>" +
    '<section class="glass card">' +
    items.map(([v, label, sub]) => '<button type="button" class="menu-row" data-nav="' + v + '"><span class="grow"><strong>' + label +
      '</strong><span class="small muted">' + sub + '</span></span><span class="chevron">‹</span></button>').join("") +
    "</section>" +
    '<section class="glass card"><h3>النسخة الاحتياطية والمزامنة</h3>' +
    '<p id="sync-status">' + esc(syncStatusText()) + "</p>" +
    '<p class="small muted">النسخة الاحتياطية ملف JSON فيه كل بياناتك (التقييم، السجل، المفضلة، الأهداف). نزّله واحتفظ بيه، واستورده على أي جهاز — الاستيراد بيدمج مع بياناتك الحالية ومش بيمسحها.</p>' +
    '<div class="btn-row"><button class="btn btn-primary" data-action="export-backup">⬇ تنزيل نسخة احتياطية</button>' +
    '<button class="btn btn-ghost" data-action="import-backup">⬆ استيراد نسخة</button></div>' +
    '<input type="file" id="backup-file" accept="application/json,.json" hidden>' +
    "</section>" +
    '<section class="glass card"><h3>إعدادات</h3><div class="btn-row">' +
    '<button class="btn btn-ghost" data-action="redo-assessment">إعادة التقييم</button>' +
    (state.program ? '<button class="btn btn-danger" data-action="cancel-program">إلغاء البرنامج</button>' : "") +
    "</div><div class=\"btn-row\">" +
    '<button class="btn btn-ghost" data-action="sign-out">' + (currentUser ? "تسجيل الخروج" : "الخروج من التجربة") + "</button>" +
    '<button class="btn btn-danger" data-action="wipe">مسح كل البيانات</button></div>' +
    '<div class="btn-row"><button class="btn btn-ghost" data-action="check-update">البحث عن تحديث</button></div>' +
    '<p class="small muted center"><a href="privacy.html">سياسة الخصوصية</a> — برنامج اللياقة والرياضة من Egy Cloud — نسخة " + APP_VERSION + " — خلفية جبال سيناء (قمة جبل سيناء وقت الشروق): <a href="https://commons.wikimedia.org/wiki/File:Mount_Sinai_BW_3.jpg" rel="nofollow">Berthold Werner, CC BY-SA 3.0</a> — صور التمارين: <a href="https://repdb.co" rel="nofollow">Exercise data by RepDB (repdb.co)</a></p></section>',
    { nav: "more", back: false });
}


/* ============ برامج حسب الهدف / تغذية / موسوعة / يوميات ============ */
const GOAL_PROGRAMS = [
  ["بناء كتلة عضلية", "duration", 6, "حجم تدريب عالي وبروتين عالي وفائض سعرات محسوب — للضخامة النظيفة."],
  ["خسارة دهون مع الحفاظ على العضل", "duration", 3, "عجز سعرات معتدل وبروتين عالي وتمارين مقاومة عشان تخس دهون مش عضل."],
  ["قوة بدنية", "duration", 3, "أوزان تقيلة وعدات قليلة في التمارين الأساسية: سكوات، ديدليفت، بنش."],
  ["صدر ودراع ضخمة", "muscle", "chest", "تركيز إضافي على الصدر والدراع مع باقي الجسم في الخطة الأسبوعية."],
  ["ضهر عريض", "muscle", "back", "سحب علوي وتجديف بأنواعه عشان عرض وسمك الضهر."],
  ["رجلين قوية للكورة", "muscle", "legs", "تجهيز الرجلين لموسم كرة القدم في مارس من غير إصابات."]
];
function viewPrograms() {
  const p = state.program;
  return page("برامج حسب الهدف",
    '<section class="glass card"><h2>اختار هدفك، والخطة هتتبني عليه</h2>' +
    '<p class="muted">كل برنامج بيستخدم تقييمك وصحتك ووقتك، وبيتعدل من تسجيلك كل تمرين. تقدر تلغي أو تغير في أي وقت.</p>' +
    GOAL_PROGRAMS.map(([label, type, val, sub], i) => {
      const sel = p && ((type === "duration" && p.type === "duration" && p.months === val) ||
        (type === "muscle" && p.type === "muscle" && p.muscle === val));
      return choiceCard(sel, label, sub, 'data-action="set-goal-program" data-index="' + i + '"');
    }).join("") +
    '<button class="btn btn-ghost btn-block" data-nav="duration">أو اختار مدة البرنامج بنفسك</button></section>',
    { nav: "home" });
}
function viewNutrition() {
  const t = calcTargets();
  const foods = [
    ["صدور فراخ مشوية (١٠٠ جم)", 165, 31], ["بيضة مسلوقة", 78, 6],
    ["تونة في مية (علبة)", 190, 40], ["زبادي يوناني (١٧٠ جم)", 100, 17],
    ["عدس مطبوخ (كوب)", 230, 18], ["فول مدمس (كوب)", 300, 15],
    ["أرز مطبوخ (كوب)", 205, 4], ["شوفان (٥٠ جم)", 190, 6],
    ["لبن كامل (كوب)", 150, 8], ["جبنة قريش (١٠٠ جم)", 98, 11],
    ["سلمون (١٠٠ جم)", 208, 20], ["موزة", 105, 1]
  ];
  const perMeal = Math.round(t.protein / 4);
  return page("التغذية",
    '<section class="hero hero-sm"><div class="hero-copy"><span class="hero-tag">أكلك النهاردة</span>' +
    "<h2>" + fmt(t.calories) + " سعرة · " + fmt(t.protein) + " جم بروتين</h2><p>" + esc(t.note) +
    ". قسم البروتين على ٤ وجبات، حوالي " + perMeal + " جم في الوجبة.</p></div></section>" +
    '<section class="glass card"><h3>يوم أكل نموذجي على هدفك</h3>' +
    [["فطار", "بيض + جبنة قريش + عيش بلدي + خضار"],
     ["غدا", "فراخ أو لحمة أو سمك + أرز أو بطاطس + سلطة كبيرة"],
     ["قبل التمرين بساعتين", "وجبة فيها كربوهيدرات وبروتين معتدل ومية كفاية"],
     ["بعد التمرين", "بروتين سريع الامتصاص + كربوهيدرات تعوض طاقتك"],
     ["عشا", "زبادي يوناني أو تونة + خضار، وبروتينك يكتمل قبل النوم"]]
     .map(([n, d]) => '<div class="row-item"><div class="grow"><strong>' + n + '</strong><br><span class="small muted">' + d + "</span></div></div>").join("") +
    '<p class="small muted">اشرب مية على مدار اليوم، وقلل المشروبات السكرية. المكملات إضافة مش أساس: الأكل والنوم والتمرين هم الأساس.</p></section>' +
    '<section class="glass card"><h3>أطعمة بروتينها عالي</h3><table><tr><th>الأكل</th><th>سعرات</th><th>بروتين</th></tr>' +
    foods.map(([n, c, pr]) => "<tr><td>" + n + "</td><td>" + c + "</td><td>" + pr + " جم</td></tr>").join("") +
    "</table></section>",
    { nav: "more" });
}
function viewEncyclopedia() {
  const articles = [
    ["إزاي العضل بيكبر؟", "التمرين بيكسر ألياف العضل كسر بسيط، والأكل والراحة بيبنوها أكبر. عشان كده الزيادة التدريجية في الوزن أو العدات، مع بروتين كفاية ونوم ٧-٩ ساعات، هي معادلة النمو الحقيقية."],
    ["الاستشفاء أهم من التمرين نفسه", "نفس العضلة محتاجة ٤٨-٧٢ ساعة بعد تمرين تقيل. علامات نقص الاستشفاء: أوزانك بتنزل، نومك وحش، ووجع مستمر. الحل: أسبوع تخفيف بأوزان ٦٠٪."],
    ["البروتين: كام وليه؟", "لبناء العضل استهدف حوالي ١.٦-٢.٢ جم بروتين لكل كيلو من وزن جسمك يومياً، متقسمة على وجباتك. أكتر من كده مش هيزود عضل، بس ممكن يساعدك تشبع."],
    ["الإحماء الصحيح", "٥ دقائق حركة خفيفة، وبعدين مجموعات إحماء بأوزان متدرجة في أول تمرين. الإحماء بيحمي مفاصلك وبيخلي أول مجموعة شغل أقوى."],
    ["ألم العضلات ولا إصابة؟", "وجع العضلات بعد يوم أو اتنين طبيعي. الألم الحاد في مفصل أو أثناء الحركة مش طبيعي: وقف التمرين، خفف، ولو استمر استشير دكتور."],
    ["ثبات الوزن مش فشل", "لو وزنك ثابت وقوتك بتزيد وشكلك بيتحسن، إنت بتخسر دهون وبتبني عضل في نفس الوقت. صورك وقياساتك أصدق من الميزان لوحده."]
  ];
  return page("الموسوعة",
    '<section class="glass card"><h2>افهم جسمك وتمرينك</h2>' +
    articles.map(([n, d]) => '<article class="article"><h3>' + n + "</h3><p>" + d + "</p></article>").join("") +
    '<p class="small muted">معلومات عامة للتعلم، مش بديل عن استشارة طبية لو عندك حالة صحية.</p></section>',
    { nav: "more" });
}
function diarySection() {
  const items = [];
  state.sessions.forEach((x) => items.push({ date: x.date, kind: "تمرين", text: x.title + " — " + x.sets + " مجموعة" }));
  state.weightLog.forEach((x) => items.push({ date: x.date, kind: "وزن", text: x.kg + " كجم" }));
  state.swimLog.forEach((x) => items.push({ date: x.date, kind: "سباحة", text: x.meters + " متر " + x.stroke }));
  items.sort((a, b) => String(b.date).localeCompare(String(a.date)));
  return '<section class="glass card"><h3>سجلّك</h3>' +
    (items.length ? items.slice(0, 30).map((x) =>
      '<div class="row-item"><span class="pill">' + x.kind + '</span><div class="grow"><strong>' + esc(x.text) +
      '</strong><br><span class="small muted">' + esc(String(x.date).slice(0, 10)) + "</span></div></div>").join("")
      : '<p class="muted">لسه مفيش حاجة مسجلة.</p>') + "</section>";
}
function viewDiary() { return viewProgress(); }
function viewDiaryOld() {
  const items = [];
  state.sessions.forEach((x) => items.push({ date: x.date, kind: "تمرين", text: x.title + " — " + x.sets + " مجموعة" + (x.feeling ? " · إحساسك: " + x.feeling : "") }));
  state.weightLog.forEach((x) => items.push({ date: x.date, kind: "وزن", text: x.kg + " كجم" }));
  state.swimLog.forEach((x) => items.push({ date: x.date, kind: "سباحة", text: x.meters + " متر " + x.stroke }));
  items.sort((a, b) => String(b.date).localeCompare(String(a.date)));
  return page("يوميات التمرين",
    '<section class="glass card"><h2>سجلّك كله في مكان واحد</h2>' +
    (items.length ? items.slice(0, 60).map((x) =>
      '<div class="row-item"><span class="pill">' + x.kind + '</span><div class="grow"><strong>' + esc(x.text) +
      '</strong><br><span class="small muted">' + esc(String(x.date).slice(0, 10)) + "</span></div></div>").join("")
      : '<div class="empty-state"><strong>لسه مفيش حاجة مسجلة</strong>أول تمرين تخلصه هيظهر هنا، والبرنامج هيتعلم منه.</div>') +
    '<div class="btn-row"><button class="btn btn-primary" data-nav="today">ابدأ تمرين النهاردة</button></div></section>',
    { nav: "progress" });
}

/* ============ النسخة الاحتياطية: تصدير واستيراد ودمج ============ */
function exportBackup() {
  const payload = {
    app: "fitness-sport", version: APP_VERSION,
    exportedAt: new Date().toISOString(), data: state
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "fitness-backup-" + todayKey() + ".json";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  toast("اتنزلت النسخة الاحتياطية ✓ احتفظ بيها في مكان آمن");
}
function mergeStates(incoming) {
  const inc = normalizeState(incoming);
  const unionBy = (a, b) => {
    const seen = {}, out = [];
    a.concat(b).forEach((x) => {
      const k = JSON.stringify(x);
      if (!seen[k]) { seen[k] = 1; out.push(x); }
    });
    return out;
  };
  const newer = new Date(inc.updatedAt || 0) > new Date(state.updatedAt || 0) ? inc : state;
  const merged = normalizeState(Object.assign({}, state, {
    assessment: newer.assessment,
    assessmentDone: state.assessmentDone || inc.assessmentDone,
    program: newer.program,
    weeklyGoal: newer.weeklyGoal,
    logs: unionBy(state.logs, inc.logs).sort((a, b) => String(a.date).localeCompare(String(b.date))),
    sessions: unionBy(state.sessions, inc.sessions).sort((a, b) => String(a.date).localeCompare(String(b.date))),
    weightLog: unionBy(state.weightLog, inc.weightLog),
    swimLog: unionBy(state.swimLog, inc.swimLog),
    insights: unionBy(state.insights, inc.insights).slice(0, 30),
    favorites: Array.from(new Set(state.favorites.concat(inc.favorites))),
    readiness: Object.assign({}, inc.readiness, state.readiness),
    preview: state.preview
  }));
  merged.prs = Object.assign({}, inc.prs);
  Object.keys(state.prs).forEach((id) => {
    if (!merged.prs[id] || state.prs[id].weight > merged.prs[id].weight) merged.prs[id] = state.prs[id];
  });
  return merged;
}
function importBackupFile(file) {
  if (file.size > 5 * 1024 * 1024) { toast("ملف النسخة الاحتياطية كبير زيادة عن اللازم"); return; }
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result));
      const data = parsed && parsed.data ? parsed.data : parsed;
      if (!data || typeof data !== "object" || (!data.assessment && !data.logs && !data.sessions)) {
        toast("الملف ده مش نسخة احتياطية من البرنامج");
        return;
      }
      const inc = normalizeState(data);
      confirmModal("استيراد النسخة الاحتياطية؟",
        "الملف فيه " + inc.sessions.length + " تمرين و" + inc.logs.length +
        " مجموعة مسجلة. هيندمجوا مع بياناتك الحالية من غير ما حاجة تتمسح.",
        "أيوه، ادمجها", () => {
          state = mergeStates(inc);
          save();
          toast("اتدمجت النسخة الاحتياطية ✓");
          go(state.assessmentDone ? "more" : "assessment");
        });
    } catch (e) {
      toast("معرفناش نقرا الملف — اتأكد إنه ملف النسخة الاحتياطية JSON");
    }
  };
  reader.readAsText(file);
}

/* ============ التوجيه والرجوع ============ */
let route = { view: "auth", param: null };
let historyDepth = 0;
function navigate(view, param, push) {
  route = { view, param: param || null };
  if (push !== false) {
    historyDepth++;
    try { history.pushState({ view, param: route.param, depth: historyDepth }, ""); } catch (e) { /* تجاهل */ }
  }
}
function go(view, param) { navigate(view, param); render(); window.scrollTo(0, 0); }
window.addEventListener("popstate", (e) => {
  if (e.state && e.state.view) {
    route = { view: e.state.view, param: e.state.param };
    historyDepth = e.state.depth || 0;
  } else {
    historyDepth = 0;
    route = { view: defaultView(), param: null };
  }
  render();
});
function signedIn() { return Boolean(currentUser) || state.preview; }
function defaultView() {
  if (!signedIn()) return "auth";
  if (!state.assessmentDone) return "assessment";
  return "home";
}
function render() {
  const app = $("#app");
  let view = route.view;
  if (view !== "auth" && !signedIn()) view = "auth";
  if (signedIn() && !state.assessmentDone && view !== "assessment" && view !== "summary") view = "assessment";
  const views = {
    auth: viewAuth, assessment: viewAssessment, summary: viewSummary,
    home: viewHome, builder: viewBuilder, duration: viewDuration, muscle: viewMuscleChoice,
    today: viewToday, week: viewWeek, day: () => viewDay(route.param), progress: viewProgress, more: viewMore,
    timeline: viewTimeline, library: viewLibrary,
    programs: viewPrograms, nutrition: viewNutrition,
    encyclopedia: viewEncyclopedia, diary: viewDiary,
    exercise: () => viewExercise(route.param),
    atlas: viewAtlas, "atlas-ex": () => viewAtlasExercise(route.param && route.param.kind, route.param && route.param.id),
    session: viewSession, football: viewFootball, swimming: viewSwimming
  };
  app.classList.toggle("no-anim", app.dataset.view === view);
  app.dataset.view = view;
  app.innerHTML = (views[view] || viewHome)();
}

/* ============ الأفعال ============ */
document.addEventListener("click", (e) => {
  const navBtn = e.target.closest("[data-nav]");
  if (navBtn) { go(navBtn.dataset.nav); return; }

  const assessChip = e.target.closest("[data-assess]");
  if (assessChip) {
    const key = assessChip.dataset.assess, value = assessChip.dataset.value;
    if (assessChip.dataset.multi) {
      const arr = Array.isArray(state.assessment[key]) ? state.assessment[key].slice() : [];
      const i = arr.indexOf(value);
      if (i >= 0) arr.splice(i, 1); else arr.push(value);
      state.assessment[key] = arr;
    } else {
      state.assessment[key] = value;
    }
    save(); render();
    return;
  }

  const btn = e.target.closest("[data-action]");
  if (!btn) return;
  const action = btn.dataset.action;

  if (action === "back") {
    if (historyDepth > 0) history.back();
    else go(defaultView());
  }
  else if (action === "google-login") signInGoogle();
  else if (action === "preview") {
    state.preview = true; save();
    go(state.assessmentDone ? "home" : "assessment");
  }
  else if (action === "sign-out") {
    confirmModal("تسجيل الخروج؟", "بياناتك هتفضل محفوظة على الجهاز" + (currentUser ? " ومتزامنة مع حسابك." : "."),
      "أيوه، اخرج", signOut);
  }
  else if (action === "assess-next") {
    if (assessStep < ASSESS_STEPS.length - 1) { assessStep++; render(); window.scrollTo(0, 0); }
    else { state.assessmentDone = true; save(); go("summary"); }
  }
  else if (action === "assess-back") { assessStep = Math.max(0, assessStep - 1); render(); }
  else if (action === "redo-assessment") { assessStep = 0; go("assessment"); }
  else if (action === "finish-assessment") { state.assessmentDone = true; save(); go("home"); }
  else if (action === "choose-today") {
    state.program = { type: "today", startedAt: new Date().toISOString() };
    save(); go("today");
  }
  else if (action === "choose-builder") { initBuilderSel(); go("builder"); }
  else if (action === "builder-muscle") {
    const m = btn.dataset.muscle, i = builderSel.muscles.indexOf(m);
    if (i >= 0) builderSel.muscles.splice(i, 1); else builderSel.muscles.push(m);
    render();
  }
  else if (action === "builder-months") { builderSel.months = Number(btn.dataset.months); render(); }
  else if (action === "builder-start") {
    if (!builderSel.muscles.length) { toast("اختار عضلة واحدة على الأقل"); return; }
    state.program = { type: "builder", muscles: builderSel.muscles.slice(), months: builderSel.months, days: daysPerWeek(), startedAt: new Date().toISOString() };
    state.assessment.targetMuscles = builderSel.muscles.map((m) => BUILDER_MUSCLES[m]);
    save(); toast("ده اختيارك ✓ اتبنى برنامجك"); go("today");
  }
  else if (action === "choose-duration") go("duration");
  else if (action === "choose-muscle") go("muscle");
  else if (action === "set-duration") {
    state.program = { type: "duration", months: Number(btn.dataset.months), startedAt: new Date().toISOString() };
    save(); toast("ده اختيارك ✓ برنامج " + programLabel()); go("today");
  }
  else if (action === "set-muscle") {
    state.program = { type: "muscle", muscle: btn.dataset.muscle, startedAt: new Date().toISOString() };
    save(); toast("ده اختيارك ✓ " + MUSCLES[btn.dataset.muscle]); go("today");
  }
  else if (action === "go-today") go("today");
  else if (action === "set-goal-program") {
    const g = GOAL_PROGRAMS[Number(btn.dataset.index)];
    if (g[1] === "duration") state.program = { type: "duration", months: g[2], startedAt: new Date().toISOString() };
    else state.program = { type: "muscle", muscle: g[2], startedAt: new Date().toISOString() };
    save(); toast("ده اختيارك ✓ " + g[0]); go("today");
  }
  else if (action === "cancel-program") {
    confirmModal("إلغاء البرنامج؟", "برنامجك الحالي («" + programLabel() + "») هيتلغي، لكن سجل تمارينك وتقدمك هيفضلوا محفوظين.",
      "أيوه، إلغاء البرنامج", () => { state.program = null; save(); toast("اتلغى البرنامج"); go("home"); });
  }
  else if (action === "cancel-workout") {
    confirmModal("إلغاء تمرين النهاردة؟", "هتتخطى تمرين النهاردة بس، وخطتك الأسبوعية هتكمل عادي من بكرة.",
      "أيوه، إلغاء النهاردة", () => {
        if (state.program && state.program.type === "today") state.program = null;
        save(); toast("اتلغى تمرين النهاردة — الراحة جزء من الخطة"); go("home");
      });
  }
  else if (action === "atlas-tab") { atlasTab = btn.dataset.tab; atlasLimit = 24; render(); }
  else if (action === "atlas-muscle") { atlasMuscle = btn.dataset.muscle; atlasLimit = 24; render(); }
  else if (action === "atlas-more") { atlasLimit += 24; render(); }
  else if (action === "open-atlas") go("atlas-ex", { kind: btn.dataset.kind, id: btn.dataset.id });
  else if (action === "vid-speed") { const v = document.querySelector(".atlas-video"); if (v) { v.playbackRate = Number(btn.dataset.speed); v.play(); } }
  else if (action === "vid-step") { const v = document.querySelector(".atlas-video"); if (v && v.duration) { v.pause(); v.currentTime = Math.max(0, Math.min(v.duration, v.currentTime + Number(btn.dataset.step) * v.duration)); } }
  else if (action === "open-exercise") { figState = { playing: true, speed: 1, progress: 0 }; go("exercise", btn.dataset.id); }
  else if (action === "lib-filter") { libFilter = btn.dataset.muscle; libFavOnly = false; render(); }
  else if (action === "lib-favorites") { libFavOnly = !libFavOnly; render(); }
  else if (action === "toggle-favorite") {
    const added = toggleFavorite(btn.dataset.id);
    toast(added ? "اتضاف للمفضلة ★" : "اتشال من المفضلة");
    render();
  }
  else if (action === "fig-toggle") {
    figState.playing = !figState.playing;
    if (window.ExVideo) ExVideo.setAll(figState.playing, figState.speed);
    btn.textContent = figState.playing ? "⏸ إيقاف" : "▶ تشغيل";
  }
  else if (action === "fig-speed") {
    figState.speed = Number(btn.dataset.speed);
    if (window.ExVideo) ExVideo.setAll(figState.playing, figState.speed);
    $$("[data-action='fig-speed']").forEach((b) => {
      b.className = "btn " + (Number(b.dataset.speed) === figState.speed ? "btn-primary" : "btn-ghost");
    });
  }
  else if (action === "fig-step") {
    figState.playing = false;
    if (window.ExVideo) figState.progress = ExVideo.stepAll(Number(btn.dataset.step));
    else figState.progress = ((figState.progress || 0) + Number(btn.dataset.step) + 1) % 1;
    const slider = document.getElementById("fig-scrub");
    const label = document.getElementById("fig-pct");
    if (slider) slider.value = Math.round(figState.progress * 1000);
    if (label) label.textContent = Math.round(figState.progress * 100) + "٪";
    const toggle = $("[data-action='fig-toggle']");
    if (toggle) toggle.textContent = "▶ تشغيل";
  }
  else if (action === "picker-minutes") { picker.minutes = Number(btn.dataset.minutes); customWorkout = null; render(); }
  else if (action === "picker-equip") { picker.equip = btn.dataset.equip; customWorkout = null; render(); }
  else if (action === "picker-generate") { generatePickerWorkout(); render(); }
  else if (action === "picker-start") {
    if (!customWorkout) generatePickerWorkout();
    startSession(customWorkout);
  }
  else if (action === "coach-start") {
    const item = coachSuggestions().items[Number(btn.dataset.index)];
    if (item) startSession({
      title: item.day.title || ("تمرين " + item.day.muscles.map((m) => MUSCLES[m]).join(" + ")),
      muscles: item.day.muscles, exercises: item.exercises
    });
  }
  else if (action === "goal-plus") { state.weeklyGoal = Math.min(7, weeklyGoalTarget() + 1); save(); render(); }
  else if (action === "goal-minus") { state.weeklyGoal = Math.max(1, weeklyGoalTarget() - 1); save(); render(); }
  else if (action === "check-update") checkForUpdate(true);
  else if (action === "export-backup") exportBackup();
  else if (action === "import-backup") { const f = document.getElementById("backup-file"); if (f) f.click(); }
  else if (action === "open-day") go("day", Number(btn.dataset.day));
  else if (action === "start-day") {
    const d = workoutForDay(Number(btn.dataset.day));
    if (d && !d.rest && d.exercises.length) startSession(d);
    else toast("اليوم ده راحة — اختار يوم تمرين");
  }
  else if (action === "start-next") {
    const nx = nextWorkoutDay();
    if (nx) startSession(workoutForDay(nx.dayIndex));
  }
  else if (action === "start-session") {
    const w = currentWorkout();
    if (w.rest || !w.exercises.length) {
      const nx = nextWorkoutDay();
      if (nx) startSession(workoutForDay(nx.dayIndex));
      else toast("النهاردة راحة ومفيش تمرين جاي في الخطة");
    } else startSession(w);
  }
  else if (action === "start-single") {
    const ex = exById(btn.dataset.id);
    startSession({ title: ex.name, muscles: [ex.muscle], exercises: [ex] });
  }
  else if (action === "log-set") {
    const ex = session.exercises[session.exIndex];
    const weight = Number($("#set-weight").value) || 0;
    const reps = Number($("#set-reps").value) || 0;
    const rpe = Math.min(10, Math.max(1, Number($("#set-rpe").value) || 8));
    state.logs.push({ date: new Date().toISOString(), exId: ex.id, weight, reps, rpe });
    const pr = state.prs[ex.id];
    if (weight > 0 && (!pr || weight > pr.weight || (weight === pr.weight && reps > pr.reps))) {
      state.prs[ex.id] = { weight, reps, date: new Date().toISOString() };
      if (pr) toast("🏆 رقم قياسي جديد في " + ex.name + "!");
    }
    session.doneSets++;
    session.setIndex++;
    if (session.setIndex >= ex.sets) { session.setIndex = 0; session.exIndex++; }
    save(); render();
    if (session.exIndex < session.exercises.length) startRestTimer(ex.restSec || 90);
  }
  else if (action === "skip-rest") { clearInterval(restTimer); const b = $("#rest-box"); if (b) b.innerHTML = ""; }
  else if (action === "skip-exercise") {
    session.exIndex++; session.setIndex = 0; render();
  }
  else if (action === "cancel-session") {
    confirmModal("إلغاء التمرين؟", "المجموعات اللي سجلتها هتفضل محفوظة، لكن التمرين مش هيتحسب منجز.",
      "أيوه، إلغاء التمرين", () => { session = null; clearInterval(restTimer); go("today"); });
  }
  else if (action === "fb-feeling") { feedback.feeling = btn.dataset.value; render(); }
  else if (action === "fb-pain") { feedback.pain = btn.dataset.value; render(); }
  else if (action === "finish-session") finishSession();
  else if (action === "save-readiness") {
    const r = {};
    $$("[data-readiness]").forEach((input) => { r[input.dataset.readiness] = Number(input.value); });
    state.readiness[todayKey()] = r;
    save(); toast("اتحفظت جاهزيتك ✓ الأوزان اتعدلت على أساسها"); render();
  }
  else if (action === "timeline-muscle") {
    const v = btn.dataset.value;
    const i = timelineSel.muscles.indexOf(v);
    if (i >= 0) timelineSel.muscles.splice(i, 1); else timelineSel.muscles.push(v);
    render();
  }
  else if (action === "timeline-months") { timelineSel.months = Number(btn.dataset.months); render(); }
  else if (action === "timeline-start") {
    state.program = { type: "duration", months: timelineSel.months, startedAt: new Date().toISOString() };
    if (timelineSel.muscles.length) state.assessment.targetMuscles = timelineSel.muscles;
    save(); go("today");
  }
  else if (action === "log-weight") {
    const kg = Number($("#weight-input").value);
    if (!kg || kg < 30 || kg > 300) { toast("اكتب وزن صحيح بالكيلو"); return; }
    state.weightLog.push({ date: todayKey(), kg });
    state.assessment.weight = kg;
    save(); toast("اتحفظ وزنك ✓"); render();
  }
  else if (action === "swim-stroke") { swimStroke = btn.dataset.value; render(); }
  else if (action === "log-swim") {
    const meters = Number($("#swim-meters").value);
    if (!(meters > 0 && meters <= 20000)) { toast("اكتب مسافة سباحة صحيحة بالمتر"); return; }
    if (!meters || meters <= 0) { toast("اكتب المسافة بالمتر"); return; }
    state.swimLog.push({ date: todayKey(), meters, stroke: swimStroke });
    save(); toast("اتحفظت السباحة 🏊"); render();
  }
  else if (action === "wipe") {
    confirmModal("مسح كل البيانات؟", "التقييم والسجل والتقدم هيتمسحوا من الجهاز" + (currentUser ? " ومن حسابك المتزامن" : "") + ". مفيش رجوع.",
      "أيوه، امسح كل حاجة", () => {
        const preview = state.preview;
        state = defaultState(); state.preview = preview;
        assessStep = 0; save(); go("assessment");
      });
  }
});
document.addEventListener("input", (e) => {
  const input = e.target.closest("[data-assess-input]");
  if (input) {
    const key = input.dataset.assessInput;
    state.assessment[key] = input.type === "number" ? (input.value === "" ? "" : Number(input.value)) : input.value;
    save();
    const next = $("[data-action='assess-next']");
    if (next) next.disabled = !stepValid(ASSESS_STEPS[assessStep]);
    return;
  }
  const slider = e.target.closest("[data-readiness]");
  if (slider) {
    const label = $("#rd-" + slider.dataset.readiness + "-val");
    if (label) label.textContent = slider.value;
    return;
  }
  if (e.target.id === "fig-scrub") {
    figState.playing = false;
    figState.progress = Number(e.target.value) / 1000;
    if (window.ExVideo) {
      ExVideo.setAll(false, figState.speed);
      ExVideo.setProgressAll(figState.progress);
    }
    const label = document.getElementById("fig-pct");
    if (label) label.textContent = Math.round(figState.progress * 100) + "٪";
    const toggle = $("[data-action='fig-toggle']");
    if (toggle) toggle.textContent = "▶ تشغيل";
    return;
  }
  if (e.target.id === "lib-search") {
    const val = e.target.value;
    clearTimeout(window._libSearchTimer);
    window._libSearchTimer = setTimeout(() => {
      libSearch = val;
      const grid = document.getElementById("lib-grid");
      const count = document.getElementById("lib-count");
      if (grid) grid.innerHTML = libraryGridHTML();
      if (count) count.textContent = libraryList().length + " تمرين";
    }, 120);
  }
});
document.addEventListener("change", (e) => {
  if (e.target.id === "backup-file" && e.target.files && e.target.files[0]) {
    importBackupFile(e.target.files[0]);
    e.target.value = "";
  }
});


async function checkForUpdate(manual) {
  try {
    const res = await fetch("version.json?t=" + Date.now(), { cache: "no-store" });
    const data = await res.json();
    if (Number(data.version) > APP_VERSION) {
      if (document.getElementById("update-banner")) return;
      const b = document.createElement("div");
      b.id = "update-banner"; b.className = "toast"; b.setAttribute("role", "status");
      b.innerHTML = "فيه نسخة أحدث من البرنامج (" + Number(data.version) + "). <button class=\"btn btn-primary\" id=\"update-reload\">حدّث دلوقتي</button>";
      document.body.appendChild(b);
      document.getElementById("update-reload").onclick = () => location.reload();
    } else if (manual) toast("إنت على أحدث نسخة ✓ (" + APP_VERSION + ")");
  } catch (e) { if (manual) toast("معرفناش نتحقق من التحديث — بص على النت وحاول تاني"); }
}
/* ============ البداية ============ */
async function init() {
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch(() => { /* بدون كاش عادي */ });
  }
  if (isCapacitor() && window.Capacitor.Plugins && window.Capacitor.Plugins.App) {
    window.Capacitor.Plugins.App.addListener("appUrlOpen", (event) => {
      if (event && event.url && event.url.includes("login-callback")) handleNativeCallback(event.url);
    });
  }
  if (supabaseClient) {
    const { data } = await supabaseClient.auth.getSession();
    currentUser = data && data.session ? data.session.user : null;
    if (currentUser) await loadFromCloud();
    supabaseClient.auth.onAuthStateChange(async (event, sess) => {
      currentUser = sess ? sess.user : null;
      if (event === "SIGNED_IN" && currentUser) {
        await loadFromCloud();
        go(state.assessmentDone ? "home" : "assessment");
      } else if (event === "SIGNED_OUT") {
        navigate("auth", null, false); render();
      }
    });
  }
  route = { view: defaultView(), param: null };
  try { history.replaceState({ view: route.view, param: null, depth: 0 }, ""); } catch (e) { /* تجاهل */ }
  render();
  if (location.protocol.startsWith("http")) checkForUpdate(false);
}
init();
