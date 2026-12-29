const assert = require('node:assert/strict');
const { chromium } = require("playwright");
const base = process.env.TEST_BASE || 'http://127.0.0.1:8765/';
const entry = '.begleiter-link';

async function enter(page) {
  await page.locator(entry).click();
  await page.locator('#introSkip').click();
  await page.waitForURL('**/prototypen/begleiter-memory/index.html');
  await page.waitForFunction(() => typeof checkpoint === 'function');
}

async function playRound(page, variant, direction, mode, checkResume, count = 6) {
  await page.locator("#count").click();
  await page.locator(`#count-options [data-value="${count}"]`).click();
  await page.locator('#variant').click();
  await page.locator(`#variant-options [data-value="${variant}"]`).click();
  await page.locator('#direction').click();
  await page.locator(`#direction-options [data-value="${direction}"]`).click();
  await page.locator(`[data-mode="${mode}"]`).click();
  await page.locator('#start').click();
  assert.equal(await page.locator('#board .card').count(), count);
  await page.locator('#ready').click();

  if (checkResume) {
    const query = await page.locator('#search-word').textContent();
    await page.reload();
    await page.locator('#resume').click();
    assert.equal(await page.locator('#search-word').textContent(), query);
  }

  let wrongTried = false;
  let multipleAnswers = 0;
  for (let found = 0; found < count; found++) {
    const { answers, wrong } = await page.evaluate(() => {
      const answers = [];
      let wrong = -1;
      game.cards.forEach((card, index) => {
        if (card.done) return;
        if (matches(game.query, card, game.direction)) answers.push(index);
        else wrong = index;
      });
      return { answers, wrong };
    });
    assert.ok(answers.length);
    if (!wrongTried && wrong >= 0) {
      const card = page.locator(`#board [data-index="${wrong}"]`);
      await card.click();
      assert.equal(await page.locator('#feedback').getAttribute('data-kind'), 'miss');
      await page.waitForFunction(()=>game.phase!=='miss');
      if (mode === 2) await page.locator('#take-turn').click();
      wrongTried = true;
    }
    if (answers.length > 1) multipleAnswers++;
    await page.locator(`#board [data-index="${answers.at(-1)}"]`).click();
    assert.match(await page.locator('#feedback').textContent(), /^Richtig!/);
    await page.waitForFunction(()=>game.phase!=='hit');
  }
  assert.ok(await page.locator('#finish').isVisible());
  console.log(variant, direction, 'bis zum Abschluss gespielt, Suchaufträge mit mehreren Treffern:', multipleAnswers);
  await page.locator('#back').click();
  return multipleAnswers;
}

async function checkLegacyRounds(page) {
  const snapshot = await page.evaluate(() => ({
    profile: activeProfile.id,
    rewards: [progressStage('maschine'), progressStage('orchester')],
    picture: selectedPicture(),
  }));
  const cases = [
    { direction: 'word', words: ['Pflaster', 'Fenster', 'Buch', 'Eimer', 'Feder', 'Auto'], cue: 'das', answer: 0 },
    { direction: 'partner', words: ['der', 'die', 'das', 'der', 'die', 'das'], cue: 'Pflaster', answer: 5 },
    { direction: 'word', words: ['Flügel', 'Fenster', 'Buch', 'Eimer', 'Feder', 'Auto'], cue: 'der' },
    { direction: 'partner', words: ['der', 'die', 'das', 'der', 'die', 'das'], cue: 'Gummibärchen' },
  ];
  for (const [index, fixture] of cases.entries()) {
    await page.evaluate(({ fixture, index }) => {
      const prior = checkpoint();
      delete prior.selectedCount; // A backup made before the card selector existed.
      CollectionSession.save(gameKey, { ...prior, round: {
        id: 'legacy-noun-' + index, variant: 'articles', direction: fixture.direction, mode: 1,
        picture: selectedPicture(), phase: 'search',
        cards: fixture.words.map(word => ({ kind: 'noun', word })),
        query: { kind: 'noun', word: fixture.cue }, turned: null,
        names: [activeProfile.name, 'Spieler 2'], points: [0, 0], player: 0,
      } });
    }, { fixture, index });
    await page.reload();
    assert.deepEqual(await page.evaluate(() => ({
      profile: activeProfile.id,
      rewards: [progressStage('maschine'), progressStage('orchester')],
      picture: selectedPicture(),
    })), snapshot);
    if (fixture.answer === undefined) {
      assert.ok(await page.locator('#resume').isHidden());
      assert.ok(await page.getByText('Deine alte Runde', { exact: false }).isVisible());
      await page.getByRole('button', { name: 'Neue Runde', exact: true }).click();
      assert.equal(await page.locator('#board .card').count(), 4);
      await page.locator('#back').click();
      continue;
    }
    assert.equal(await page.locator('#count').textContent(), '4 Karten');
    await page.locator('#resume').click();
    assert.equal(await page.locator('#board .card').count(), 6);
    assert.equal(await page.locator('#search-word').textContent(), fixture.cue);
    const card = page.locator('#board [data-index="' + fixture.answer + '"]');
    if (fixture.direction === 'partner') {
      const wrong = page.locator('#board [data-index="1"]');
      await wrong.click();
      assert.equal(await page.locator('#feedback').getAttribute('data-kind'), 'miss');
      await page.waitForFunction(()=>game.phase!=='miss');
      assert.ok(await page.locator('#search-image img').evaluate(image => image.complete && image.naturalWidth > 0));
      assert.equal(await page.locator('#search-image img').getAttribute('src'),
        await page.evaluate(() => nounsByWord.get('Pflaster').image));
    } else {
      assert.ok(await page.locator('#search-image').isHidden());
    }
    await card.click();
    assert.equal(await page.locator('#feedback').textContent(), 'Richtig! das Pflaster');
    if (fixture.direction === 'word') {
      assert.equal(await card.locator('.card-word').textContent(), 'Pflaster');
      assert.ok(await card.locator('img').evaluate(image => image.complete && image.naturalWidth > 0));
    }
    await page.waitForFunction(()=>game.phase!=='hit');
    assert.equal(await page.locator('#progress').textContent(), '1 von 6 gefunden');
    await page.locator('#back').click();
    const savedRound = await page.evaluate(() => readRound());
    await page.locator('#count').click();
    await page.locator('#count-options [data-value="8"]').click();
    await page.reload();
    assert.equal(await page.locator('#count').textContent(), '8 Karten');
    await page.locator('#resume').click();
    assert.deepEqual(await page.evaluate(() => game), savedRound);
    assert.equal(await page.locator('#board .card').count(), 6);
    assert.equal(await page.locator('#progress').textContent(), '1 von 6 gefunden');
    await page.locator('#back').click();
  }
}

async function main() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const page = await browser.newPage({ viewport: { width: 412, height: 915 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(() => {
      let seed = 12061210;
      Math.random = () => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return seed / 2 ** 32;
      };
    });
    await page.goto(base);
    await page.locator('#name').fill('Testkind');
    await page.locator('#newProfile button').click();
    await enter(page);
    assert.equal(await page.locator('#count').textContent(), '4 Karten');

    for (const variant of ['articles', 'verbs', 'mixed']) {
      for (const direction of ['word', 'partner']) {
        const mode = variant === 'mixed' ? 2 : 1;
        const checkResume = variant === 'verbs' && direction === 'partner';
        let multipleAnswers = await playRound(page, variant, direction, mode, checkResume);
        // A randomly drawn mixed field can have just one match per prompt.
        for (let retry = 0; variant === 'mixed' && !multipleAnswers && retry < 10; retry++) {
          multipleAnswers = await playRound(page, variant, direction, mode, false);
        }
        assert.ok(multipleAnswers > 0, variant + ' ' + direction);
        if (variant === 'articles' && direction === 'word') {
          await page.locator('#progress-toggle').click();
          await page.locator('#choose-picture').click();
          await page.locator('#picture-choices').getByRole('button', { name: /Das Tierorchester/ }).click();
        }
      }
    }
    assert.deepEqual(await page.evaluate(() => [progressStage('maschine'), progressStage('orchester')]), [1, 3]);
    await checkLegacyRounds(page);
    const original = await page.evaluate(() => checkpoint());
    await page.locator('#collection-home').click();
    await page.locator('#changeProfile').click();
    await page.locator('#name').fill('Zweites Testkind');
    await page.locator('#newProfile button').click();
    await enter(page);
    assert.deepEqual(await page.evaluate(() => checkpoint()), {});
    assert.equal(await page.locator('#count').textContent(), '4 Karten');
    await playRound(page, 'articles', 'word', 1, true, 4);
    await page.locator('#progress-toggle').click();
    await page.locator('#choose-picture').click();
    await page.locator('#picture-choices').getByRole('button', {name:/Das Tierorchester/}).click();
    await playRound(page, 'verbs', 'word', 1, true, 8);
    await page.locator('#start').click();
    await page.locator('#ready').click();
    await page.reload();
    await page.locator('#resume').click();
    assert.equal(await page.locator('#board .card').count(), 8);
    assert.deepEqual(await page.evaluate(() => [progressStage(),progressStage('orchester')]), [1,1]);
    await page.locator('#back').click();
    await page.locator('#collection-home').click();
    await page.waitForFunction(() => typeof MemoryBackup !== 'undefined');
    const backup = await page.evaluate(async () => MemoryBackup.parse(await MemoryBackup.create(localStorage)));
    assert.equal(backup.profiles.length, 2);
    assert.deepEqual(backup.profiles[0].progress.rounds['begleiter-memory'].state, original);
    assert.equal(backup.profiles[1].progress.rounds['begleiter-memory'].state.round.phase,'search');
    const restored = await browser.newPage();
    await restored.goto(base);
    const states = await restored.evaluate(async document => {
      const plan = await MemoryBackup.prepare(localStorage, document);
      MemoryBackup.apply(localStorage, plan);
      const profiles = MemoryProfiles.createStore(localStorage).list();
      const progress = MemoryProgress.createStore(localStorage);
      return profiles.map(profile => progress.loadRound(profile.id, 'begleiter-memory'));
    }, backup);
    assert.deepEqual(states, backup.profiles.map(profile => profile.progress.rounds['begleiter-memory'].state));
    await restored.close();
    assert.deepEqual(errors, []);
    console.log('Pflaster in beiden Richtungen, zwei alte inkompatible Runden, Profile und Fortschritt geprüft');
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
