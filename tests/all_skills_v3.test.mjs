// End-to-end v3.0.0 verification across ALL 8 decision cards:
// medical, real_estate, vehicles, education, career, business, contracts, life_moves.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CATEGORIES } from '../src/data/categories.js';
import { hasSkill, getSkill, runSkill, buildSkillPrompt } from '../src/skills/index.js';
import { buildExternalAiPrompt } from '../src/services/simulatorEngine.js';

const ALL_EIGHT = [
  'medical',
  'real_estate',
  'vehicles',
  'education',
  'career',
  'business',
  'contracts',
  'life_moves',
];

const JURISDICTION_EG = { id: 'EG', ar: 'مصر', en: 'Egypt' };
const JURISDICTION_US = { id: 'US', ar: 'الولايات المتحدة', en: 'United States' };

test('All 8 cards exist in CATEGORIES with bilingual storyPrompt, dataPrompt, sampleScenario and registered skill', () => {
  const ids = CATEGORIES.map((c) => c.id);
  for (const id of ALL_EIGHT) {
    assert.ok(ids.includes(id), `Missing category in CATEGORIES: ${id}`);
    assert.ok(hasSkill(id), `Missing skill registration for: ${id}`);
    const cat = CATEGORIES.find((c) => c.id === id);
    assert.ok(cat.storyPrompt?.ar?.trim().length > 10, `${id} missing storyPrompt.ar`);
    assert.ok(cat.storyPrompt?.en?.trim().length > 10, `${id} missing storyPrompt.en`);
    assert.ok(cat.dataPrompt?.ar?.trim().length > 10, `${id} missing dataPrompt.ar`);
    assert.ok(cat.dataPrompt?.en?.trim().length > 10, `${id} missing dataPrompt.en`);
    assert.ok(cat.sampleScenario?.ar?.trim().length > 10, `${id} missing sampleScenario.ar`);
    assert.ok(cat.sampleScenario?.en?.trim().length > 10, `${id} missing sampleScenario.en`);
  }
});

test('All 8 cards generate specialist-persona external AI prompts with extraData and attachedFileNames (AR & EN)', () => {
  const uniquePersonasAr = new Set();
  const uniquePersonasEn = new Set();

  for (const id of ALL_EIGHT) {
    for (const mode of ['interview', 'report']) {
      const promptAr = buildExternalAiPrompt({
        scenario: `قصة اختبار خاصة بـ ${id}`,
        extraData: `تقرير إضافي لـ ${id}`,
        attachedFileNames: [`scan-${id}.jpg`, `doc-${id}.pdf`],
        categoryId: id,
        jurisdictionId: 'EG',
        lang: 'ar',
        mode,
      });
      assert.ok(promptAr.includes(`قصة اختبار خاصة بـ ${id}`), `${id} (${mode}, ar) missing scenario`);
      assert.ok(promptAr.includes(`تقرير إضافي لـ ${id}`), `${id} (${mode}, ar) missing extraData`);
      assert.ok(promptAr.includes(`scan-${id}.jpg`), `${id} (${mode}, ar) missing attachment 1`);
      assert.ok(promptAr.includes(`doc-${id}.pdf`), `${id} (${mode}, ar) missing attachment 2`);
      assert.ok(promptAr.includes('"blackHoles"'), `${id} (${mode}, ar) missing JSON schema`);

      const promptEn = buildExternalAiPrompt({
        scenario: `Test case story for ${id}`,
        extraData: `Extra report data for ${id}`,
        attachedFileNames: [`scan-${id}.jpg`, `doc-${id}.pdf`],
        categoryId: id,
        jurisdictionId: 'US',
        lang: 'en',
        mode,
      });
      assert.ok(promptEn.includes(`Test case story for ${id}`), `${id} (${mode}, en) missing scenario`);
      assert.ok(promptEn.includes(`Extra report data for ${id}`), `${id} (${mode}, en) missing extraData`);
      assert.ok(promptEn.includes(`scan-${id}.jpg`), `${id} (${mode}, en) missing attachment 1`);
      assert.ok(promptEn.includes(`doc-${id}.pdf`), `${id} (${mode}, en) missing attachment 2`);
      assert.ok(promptEn.includes('"blackHoles"'), `${id} (${mode}, en) missing JSON schema`);

      if (mode === 'interview') {
        const personaAr = promptAr.match(/\*\*(.+?)\*\*/)?.[1];
        const personaEn = promptEn.match(/\*\*(.+?)\*\*/)?.[1];
        assert.ok(personaAr, `${id} missing AR specialist persona`);
        assert.ok(personaEn, `${id} missing EN specialist persona`);
        uniquePersonasAr.add(personaAr);
        uniquePersonasEn.add(personaEn);
      }
    }
  }

  assert.equal(uniquePersonasAr.size, 8, 'Each of the 8 cards should have a distinct AR specialist persona');
  assert.equal(uniquePersonasEn.size, 8, 'Each of the 8 cards should have a distinct EN specialist persona');
});

test('All 8 skills preserve scenario, extraData, and attachedFileNames through runSkill -> buildSkillPrompt (AR & EN)', () => {
  for (const id of ALL_EIGHT) {
    const skill = getSkill(id);
    const seedAnswers = id === 'medical' ? { emergency: 'none' } : {};
    const firstSubtype = skill.visibleQuestions(seedAnswers, 'EG').find((q) => q.id === 'subtype')?.options?.[0]?.value;
    assert.ok(firstSubtype, `${id} should expose a subtype question`);

    const sim = runSkill(
      id,
      { ...seedAnswers, subtype: firstSubtype },
      {
        scenario: `Case story for ${id}`,
        extraData: `Attached notes for ${id}`,
        attachedFileNames: [`report-${id}.pdf`, `photo-${id}.png`],
        jurisdictionId: 'EG',
        jurisdictionNote: null,
      }
    );

    assert.equal(sim.extraData, `Attached notes for ${id}`);
    assert.deepEqual(sim.attachedFileNames, [`report-${id}.pdf`, `photo-${id}.png`]);
    assert.ok(sim.skillReport?.caseId, `${id} missing caseId`);

    const promptAr = buildSkillPrompt(sim, JURISDICTION_EG, 'ar');
    assert.ok(promptAr.includes(sim.skillReport.caseId), `${id} AR prompt missing caseId`);
    assert.ok(promptAr.includes(`Case story for ${id}`), `${id} AR prompt missing scenario`);
    assert.ok(promptAr.includes(`Attached notes for ${id}`), `${id} AR prompt missing extraData`);
    assert.ok(promptAr.includes(`report-${id}.pdf`), `${id} AR prompt missing pdf attachment`);
    assert.ok(promptAr.includes(`photo-${id}.png`), `${id} AR prompt missing png attachment`);

    const promptEn = buildSkillPrompt(sim, JURISDICTION_US, 'en');
    assert.ok(promptEn.includes(sim.skillReport.caseId), `${id} EN prompt missing caseId`);
    assert.ok(promptEn.includes(`Case story for ${id}`), `${id} EN prompt missing scenario`);
    assert.ok(promptEn.includes(`Attached notes for ${id}`), `${id} EN prompt missing extraData`);
    assert.ok(promptEn.includes(`report-${id}.pdf`), `${id} EN prompt missing pdf attachment`);
    assert.ok(promptEn.includes(`photo-${id}.png`), `${id} EN prompt missing png attachment`);
  }
});
