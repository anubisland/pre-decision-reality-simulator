import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildExternalAiPrompt,
  parseExternalAiResponse,
} from '../src/services/simulatorEngine.js';

test('parseExternalAiResponse handles plain string arrays without producing blank cards', () => {
  const aiReply = `إليك التقرير النهائي:
\`\`\`json
{
  "riskScore": 74,
  "verdict": "تحتاج لرأي استشاري قرنية ثانٍ قبل الإجراء.",
  "blackHoles": [
    "رفض القرنية المزروعة: احتمال وارد خاصة مع كبر السن.",
    "وجود مشكلة خفية في الشبكية تمنع تحسن النظر بعد الزرع.",
    "طول فترة التعافي والقطرات اليومية.",
    "ارتفاع ضغط العين بعد العملية.",
    "تكرار الحاجة لتدخل جراحي ثانٍ."
  ],
  "interrogation": [
    "هل تم فحص الشبكية بأشعة OCT للتأكد من سلامتها؟",
    "هل يصلح لحالتي زرع قرنية طبقي جزئي DMEK؟"
  ],
  "alternatives": [
    "طلب رأي استشاري قرنية ثانٍ مستقل.",
    "مناقشة الزرع الطبقي الجزئي بدلاً من الكلي.",
    "تقييم خطر الانتظار مقابل الجراحة."
  ]
}
\`\`\``;

  const sim = parseExternalAiResponse({
    rawText: aiReply,
    scenario: 'زرع قرنية بعد المياه البيضاء',
    categoryId: 'medical',
    jurisdictionId: 'US',
  });

  assert.equal(sim.riskScore, 74);
  assert.equal(sim.blackHoles.length, 5);
  assert.equal(sim.blackHoles[0].title.ar, 'رفض القرنية المزروعة');
  assert.ok(sim.blackHoles[0].detail.ar.includes('كبر السن'));
  assert.ok(sim.blackHoles.every((b) => b.title.ar.length > 0));
  assert.equal(sim.alternatives.length, 3);
  assert.ok(sim.alternatives.every((a) => a.title.ar.length > 0));
  assert.equal(sim.interrogation.length, 2);
  assert.ok(sim.interrogation[0].question.ar.includes('OCT'));
});

test('parseExternalAiResponse handles alternate object keys (name/description, green_flag/red_flag)', () => {
  const aiReply = JSON.stringify({
    riskScore: 60,
    verdict: 'Verify property tax arrears first.',
    blackHoles: [{ name: 'Unpaid Tax Lien', description: 'Back taxes transfer to buyer.' }],
    interrogation: [{ q: 'Is there a tax clearance certificate?', green_flag: 'Official receipt shown', red_flag: 'Verbal promise only' }],
    alternatives: [{ option: 'Escrow Holdback', action: 'Hold 10% until clearance is issued.' }],
  });

  const sim = parseExternalAiResponse({
    rawText: aiReply,
    scenario: 'Property tax dispute',
    categoryId: 'real_estate',
    jurisdictionId: 'EG',
  });

  assert.equal(sim.blackHoles[0].title.en, 'Unpaid Tax Lien');
  assert.equal(sim.blackHoles[0].detail.en, 'Back taxes transfer to buyer.');
  assert.equal(sim.interrogation[0].question.en, 'Is there a tax clearance certificate?');
  assert.equal(sim.interrogation[0].greenFlag.en, 'Official receipt shown');
  assert.equal(sim.interrogation[0].redFlag.en, 'Verbal promise only');
  assert.equal(sim.alternatives[0].title.en, 'Escrow Holdback');
  assert.equal(sim.alternatives[0].detail.en, 'Hold 10% until clearance is issued.');
});

test('interview prompt includes explicit JSON schema keys and attached file names', () => {
  const prompt = buildExternalAiPrompt({
    scenario: 'عملية زرع قرنية',
    attachedFileNames: ['oct-scan.jpg', 'doctor-report.pdf'],
    categoryId: 'medical',
    jurisdictionId: 'US',
    lang: 'ar',
    mode: 'interview',
  });

  assert.ok(prompt.includes('oct-scan.jpg'));
  assert.ok(prompt.includes('doctor-report.pdf'));
  assert.ok(prompt.includes('"blackHoles"'));
  assert.ok(prompt.includes('"title"'));
  assert.ok(prompt.includes('"greenFlag"'));
});
