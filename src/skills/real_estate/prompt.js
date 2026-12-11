// Real-estate content for the second-opinion prompt; layout and schema are in shared/prompt.js.

import { visibleQuestions } from './questions.js';
import { getCountry } from './constants.js';
import { metricLines } from './report.js';
import { buildPromptText } from '../shared/prompt.js';

const intro = {
  ar: 'أنت مراجع ثانٍ لقرار عقاري. برنامج "محاكي ما قبل القرار" حسب الأرقام وأصدر حكماً بقواعد ثابتة. مهمتك ليست إعادة الحساب، بل اكتشاف ما فات القواعد.',
  en: 'You are a second reviewer of a real-estate decision. The "Pre-Decision Simulator" app has already computed the numbers and issued a rule-based verdict. Your job is not to recompute, but to find what the rules missed.',
};

const tasks = (portals) => ({
  ar: `المطلوب (مع التركيز أولاً وقبل كل شيء على جوهر الصفقة العقارية وقصة المستخدم والبيانات/المرفقات التي قدمها):
1. ركّز على تفاصيل هذا العقار تحديداً (الموقع، الملكية، التراخيص، العقد) ولا تضيع التحليل في أسئلة مالية عامة غير مرتبطة بقلق المستخدم. ناقش حكمنا: أقوى حجة ضده، وأي مدخلات تبدو غير منطقية.
2. مخاطر إضافية خاصة بهذه الحالة وهذه الدولة لم تذكرها القواعد (3 إلى 5).
3. أسئلة محددة وحادة يطرحها المستخدم على البائع أو المطور أو المحامي (5 أسئلة).
4. بدائل عملية (2 إلى 3): إيجار واستثمار، وحدة أصغر، إعادة بيع بدل تحت الإنشاء، تمويل مختلف.
5. إن لصق المستخدم بنوداً من العقد أو أرفق مستندات فراجعها بدقة: غرامات التأخير، الفسخ من طرف واحد، مصادرة المدفوع، المساحة الصافية مقابل الإجمالية، تعديل السعر.
6. اذكر أي رسم أو حد أو قانون تعتقد أنه تغيّر.
قيود: لا تخترع قوانين أو أرقاماً، وقل "يحتاج تحقق" عند الشك. لا تقدّم نصيحة استثمارية. اذكر الجهات الرسمية بالاسم (${portals}). اكتب بالعربية.`,
  en: `Tasks (focus FIRST and foremost on the user's actual property deal, story, and any pasted/attached documents):
1. Address the core substance of this specific property (title, permits, contract terms) without derailing into irrelevant generic finance questions. Challenge our verdict: the strongest argument against it, and any inputs that look implausible.
2. Extra risks specific to this case and country that the rules did not raise (3 to 5).
3. Sharp, specific questions the user should ask the seller, developer or lawyer (5).
4. Practical alternatives (2 to 3): rent and invest, smaller unit, resale instead of off-plan, different financing.
5. If the user pasted contract clauses or attached documents, review them closely: delay penalties, one-sided termination, forfeiture of payments, net vs. gross area, price revision.
6. Name any fee, cap or law you believe has changed.
Constraints: do not invent laws or numbers; say "needs verification" when unsure. No investment advice. Name official bodies (${portals}). Answer in English.`,
});

export function buildRealEstatePrompt(ctx) {
  const skill = { visibleQuestions, metricLines, intro, tasks, portals: getCountry(ctx.jurisdiction.id).officialPortals };
  return buildPromptText(skill, ctx);
}
