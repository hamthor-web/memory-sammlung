const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const htmlPath = path.join(__dirname, '../prototypen/begleiter-memory/index.html');
const html = fs.readFileSync(htmlPath, 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(match => match[1]);
const data = scripts.find(script => script.includes('const PRESENT_TENSE'));
const logic = scripts.find(script => script.includes('function nextQuery'));
const context = vm.createContext({ assert, console });

vm.runInContext(data + logic + `
  const expectedVerbs = 'lesen sehen machen werden laufen kaufen rennen sein wachen bauen mögen sägen sagen schreiben haben geben leben heben kennen können werfen dürfen loben lieben spielen tanzen waschen naschen bewegen legen';
  assert.equal(Object.keys(PRESENT_TENSE).join(' '), expectedVerbs);
  assert.deepEqual(Array.from(Object.values(NOUNS_BY_ARTICLE), entries => entries.length), [43, 39, 35]);
  assert.equal(nounsByWord.size, 117);
  for (const removed of ['Flügel', 'Gummibärchen']) {
    assert.equal(nounsByWord.has(removed), false);
    for (const pool of nounsByArticle.values()) assert.equal(pool.includes(removed), false);
  }
  const plaster = { kind: 'noun', word: 'Pflaster' };
  const labels = articles.map(word => ({ kind: 'noun', word }));
  assert.equal(labels.filter(card => matches(plaster, card, 'partner')).map(card => card.word).join(), 'das');
  assert.equal(labels.filter(query => matches(query, plaster, 'word')).map(query => query.word).join(), 'das');
  for (const forms of Object.values(PRESENT_TENSE)) {
    assert.equal(forms.length, 6);
    assert.ok(forms.every(Boolean));
  }

  const forms = {
    liest: 'du er sie es',
    kann: 'ich er sie es',
    mag: 'ich er sie es',
    darf: 'ich er sie es',
    tanzt: 'du er sie es ihr',
    sind: 'sie wir',
    lesen: 'sie wir',
  };
  for (const [word, expected] of Object.entries(forms)) {
    const verb = { kind: 'verb', word };
    const partners = [...pronouns.keys()].map(word => ({ kind: 'verb', word }));
    assert.equal(partners.filter(card => matches(verb, card, 'partner')).map(card => card.word).join(' '), expected);
    assert.equal(partners.filter(card => matches(card, verb, 'word')).map(card => card.word).join(' '), expected);
  }

  // Verify every possible prompt and correct choice at every reachable
  // subset of each board. A shown solution retires one matching card as well.
  function checkBoard(cards, direction) {
    const visited = new Set();
    let ambiguous = false;
    function visit(mask) {
      if (!mask || visited.has(mask)) return;
      visited.add(mask);
      const current = cards.map((card, index) => ({ ...card, done: !(mask & (1 << index)) }));
      const available = current.filter(card => !card.done);
      const candidates = new Map(available.flatMap(card =>
        [...queryWords(card, direction)].map(word => [card.kind + ':' + word, { kind: card.kind, word }])));
      assert.ok(candidates.size);
      const selected = nextQuery(current, direction);
      assert.ok(candidates.has(selected.kind + ':' + selected.word));
      const next = nextQuery(current, direction, selected);
      if (candidates.size > 1) assert.notDeepEqual(next, selected);
      const retired = new Set();
      for (const card of current.filter(card => card.done)) {
        const [word] = queryWords(card, direction);
        card.shownFor = card.kind + ':' + word;
        retired.add(card.shownFor);
      }
      const afterHelp = nextQuery(current, direction, selected);
      const afterHelpKey = afterHelp.kind + ':' + afterHelp.word;
      assert.ok(candidates.has(afterHelpKey));
      if ([...candidates.keys()].some(key => !retired.has(key))) assert.ok(!retired.has(afterHelpKey));
      for (const query of candidates.values()) {
        const answers = available.filter(card => matches(query, card, direction));
        assert.ok(answers.length);
        if (answers.length > 1) ambiguous = true;
        for (const card of answers) visit(mask & ~(1 << current.indexOf(card)));
      }
    }
    visit((1 << cards.length) - 1);
    assert.equal(visited.size, (1 << cards.length) - 1);
    return ambiguous;
  }

  // Make board generation and failures reproducible.
  let seed = 20261210;
  Math.random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
  for (const count of [4, 6, 8]) for (const [variant, nounCount] of [['articles', count], ['verbs', 0], ['mixed', count / 2]]) {
    for (const direction of ['word', 'partner']) {
      let ambiguous = 0;
      for (let round = 0; round < 100; round++) {
        const cards = makeCards(variant, direction, count);
        assert.equal(cards.length, count);
        assert.equal(cards.filter(card => card.kind === 'noun').length, nounCount);
        if (checkBoard(cards, direction)) ambiguous++;
      }
      console.log(count, variant, direction, '100 Spielfelder, davon mit mehreren Treffern:', ambiguous);
      assert.ok(ambiguous > 0);
    }
  }
`, context);

// Test the same settlement used by the UI, including zero own hits with an existing surplus.
const scoringScript = scripts.find(script => script.includes('function finishProgress'));
const scoring = scoringScript.slice(scoringScript.indexOf('function roundUnits'), scoringScript.indexOf('function completeRound'));
const scoreContext = vm.createContext({assert, console});
vm.runInContext(scoring + `
  for (const size of [4,6,8]) for (let own=0; own<=size; own++) for (let bank=0; bank<=36; bank++) {
    const state = {units:{maschine:bank,orchester:7},completed:{maschine:['old']}};
    const round = {id:'new',mode:1,picture:'maschine',phase:'search',cards:Array(size),points:[own,0]};
    finishProgress(state,round);
    const total = bank + own * (24 / size);
    const award = own > 0 && total >= 12;
    assert.equal(round.newPart,award);
    assert.equal(state.units.maschine,total - (award ? 12 : 0));
    assert.equal(state.units.orchester,7);
    assert.equal(state.completed.maschine.length,1+Number(award));
  }
  console.log('PASS 777 settlement cases: all board sizes, zero, partial credit, surplus, one award maximum.');
`, scoreContext);
