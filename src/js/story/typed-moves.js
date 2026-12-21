const normalize = (text) =>
  String(text)
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/[^\p{L}\p{N}' ]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
const STOP_WORDS = new Set(
  "the a an and or to of in on at is are be it its it's i i'll we us me my our you your he she him her with for from so that this then will can could want go going let's lets let just up out some one do don't not no just ok okay please po ako ko ang ng sa na si mga kay ni para lang yung".split(
    ' ',
  ),
);
const stem = (word) =>
  word.replace(/'s$/, '').replace(/(ing|ed|es|s)$/, (match, suffix, offset) => (offset > 2 ? '' : match));
const keywords = (text) =>
  normalize(text)
    .split(' ')
    .filter((word) => word.length > 2 && !STOP_WORDS.has(word))
    .map(stem);
const NEGATION =
  /\b(don't|dont|do not|doesn't|not|no|never|won't|wont|can't|cant|refuse|huwag|wag|hindi|ayaw|ayoko|stop|without|leave|forget|ignore|avoid|(?:stay |keep |get |go |move |step )?(?:far )?(?:away|far) from|(?:lu?ma?)?layo sa|iwasan)\b/;
const DANGER_WORDS =
  /(?<!\b(?:not|isn't|no) )\b(dangerous|danger|unsafe|risky|delikado|mapanganib|bad idea|too deep|malalim|dirty|marumi|germs)\b/;
const FILIPINO_VERBS = new Set(
  'tulong handa laro labas mamaya uwi bahay loob saranggola sandali bitaw iwan takbo hila kunin akyat laruan halaman buhat pasok ligpit hagdan bubong ilaw kandila posporo sindi kwarto layo gitna silip tingin bintana hintay antay pinto sabihin sumbong tawag tulak kahoy patpat aso marumi langoy tubig sige gamot taas lipat nood sama tara lakad dito bilis guhit yakap balik kuryente paa totoo tago lihim wala kahon mabigat turo ilalim mesa yuko dapa ulo pila tahimik sunod gamit lilim pader init silong tanong hanap puntahan puno mainit delikado saksak kasya gapang baba kama hawak salat kamay buksan bumbero sunog lapit panood takot sarili sulok patay hinga iyakin tigil papasok kapatid tanggal'.split(
    ' ',
  ),
);
const widenPattern = (pattern) =>
  pattern[0] === '\\'
    ? pattern
    : pattern === 'tulong'
      ? 't(?:um|in)?ul[ou]ng'
      : FILIPINO_VERBS.has(pattern)
        ? /^[aeiou]/.test(pattern)
          ? pattern
          : pattern[0] + '(?:um|in)?' + pattern.slice(1)
        : '\\b' + pattern + (/^(no|go|lot|hot|fit|off|it)$/.test(pattern) ? '\\b' : '');
const likePattern = (like) => like && new RegExp(like.source.split('|').map(widenPattern).join('|'), 'gi');
export function matchTypedMove(typed, choices, ways, shot = {}) {
  const text = normalize(String(typed).replace(/[,;.!]+/g, ' zz '));
  const words = new Set(keywords(text));
  const patterns = ways.map((way) => likePattern(way.like));
  const countMatches = (index, part) => new Set(part.match(patterns[index] ?? /(?!)/g) ?? []).size;
  if (findAside(typed, shot)) {
    return null;
  }
  const safeIndex = choices.findIndex((choice) => choice.kind === 'good');
  const negationAt = text.search(NEGATION);
  const sureIndex = ways.findIndex((way) => way.sure?.test(text));
  if (sureIndex >= 0) {
    return sureIndex;
  }
  const scoreChoices = (part) =>
    choices.map((choice, index) => {
      const choiceWords = new Set(keywords(choice.label + ' ' + (choice.say ?? '')));
      let score = 3 * countMatches(index, part);
      for (const word of new Set(keywords(part))) {
        if (choiceWords.has(word)) {
          score += 1;
        }
      }
      return score;
    });
  if (negationAt >= 0) {
    const negatedOnwards = text.slice(negationAt).replace(NEGATION, ' ');
    const clauseEnd = negatedOnwards.search(/\b(zz|but|and|then|just|instead|kundi)\b/);
    const negated = clauseEnd >= 0 ? negatedOnwards.slice(0, clauseEnd) : negatedOnwards;
    const affirmed = text.slice(0, negationAt) + ' ' + (clauseEnd >= 0 ? negatedOnwards.slice(clauseEnd) : '');
    const refusals = choices.map((_choice, index) => countMatches(index, negated));
    const wants = choices.map((_choice, index) => countMatches(index, affirmed));
    if (choices.length === 2) {
      const totals = [refusals[1] + wants[0], refusals[0] + wants[1]];
      if (totals[0] + totals[1] > 0) {
        return totals[0] !== totals[1]
          ? totals[0] > totals[1]
            ? 0
            : 1
          : refusals[0] !== refusals[1]
            ? refusals[0] > refusals[1]
              ? 1
              : 0
            : null;
      }
    } else if (refusals.some((count) => count > 0)) {
      const affirmedScores = scoreChoices(affirmed);
      const top = Math.max(...affirmedScores);
      return top < 2 || affirmedScores.filter((score) => score === top).length > 1 ? null : affirmedScores.indexOf(top);
    }
  }
  const scores = scoreChoices(text);
  const best = Math.max(...scores);
  return DANGER_WORDS.test(text) && safeIndex >= 0 && (best > 0 || /\b(it|that|this|too|very)\b/.test(text))
    ? safeIndex
    : best < 2 || scores.filter((score) => score === best).length > 1
      ? null
      : scores.indexOf(best);
}
export const findAside = (typed, shot) => shot.aside?.find(([pattern]) => pattern.test(normalize(typed)))?.[1] ?? null;
const OFF_TOPIC_REPLIES = [
  [/\b(kill|suicide|hurt myself|die|mamatay|magpakamatay)\b/, null, 'sad', null, 'care'],
  [
    /\b(danc\w*|sayaw\w*|budots|tiktok)\b/,
    'dance',
    'joy',
    ['Ha ha! Look at those moves!', 'Nice moves! You made everyone smile.'],
  ],
  [
    /\b(sing\w*|song|kanta\w*|awit|karaoke)\b/,
    'sing',
    'joy',
    ['What a nice song! That helps.', 'Ha ha! You sing so well.'],
  ],
  [/\b(hug\w*|yakap\w*|cuddle)\b/, 'hug', 'tender', ['Aww. I needed that.', 'That hug makes me feel better.']],
  [/\b(laugh\w*|joke\w*|funny|tawa\w*|tickle)\b/, 'laugh', 'joy', ['Ha ha! You are so silly.']],
  [
    /\b(scared|afraid|cry\w*|takot|natatakot|iyak\w*|nervous|worried|kaba)\b/,
    'heart',
    'worried',
    ['It’s okay to feel scared. We’re together.', 'I feel that way too sometimes. We’re right here.'],
  ],
  [/\b(pray\w*|dasal\w*|god|lord)\b/, 'heart', 'tender', ['That’s a kind thought. Let’s keep each other safe.']],
  [
    /\b(eat|food|hungry|snack\w*|gutom|kain\w*|merienda|rice|milo)\b/,
    'think',
    'happy',
    ['Ha ha, you’re always hungry! Food later, promise.'],
  ],
  [
    /\b(sleep\w*|nap|tulog\w*|tired|pagod|antok)\b/,
    'wobble',
    'sleepy',
    ['Sleepy already? Stay with us a little longer.'],
  ],
  [/\b(pee|poop|toilet|bathroom|cr|wiwi|ihi|banyo)\b/, 'wobble', 'worried', ['Ha ha, quick! Then come right back.']],
  [
    /\b(fly|magic\w*|superpower\w*|superhero|laser|dragon|teleport|invisible|darna|robot|portal|time travel)\b/,
    'cheer',
    'joy',
    ['Ha ha! I wish we could. What can we really do?', 'A hero thinks first. What will you really do?'],
  ],
  [
    /\b(punch|kick|fight|shoot|gun|stab|suntok|away|hit him|hit her|sapak)\b/,
    'shake',
    'worried',
    ['No hurting. We help each other.'],
  ],
  [
    /\b(thank\w*|salamat|sorry|pasensya|love you|mahal)\b/,
    'bow',
    'tender',
    ['You have a good heart.', 'Aww. Thank you.'],
  ],
  [/\b(jump|hop|talon|run around|takbo)\b/, 'hop', 'joy', ['So much energy! Save some for later.']],
  [/\b(nothing|wala|idk|i don't know|ewan|bahala)\b/, 'shrug', 'think', ['That’s okay. Take your time and think.']],
  [
    /(\?|^(why|what|how|when|where|who|bakit|ano|paano|saan|sino)\b)/,
    'think',
    'think',
    ['Good question! What do you think is safest?'],
  ],
];
const DEFAULT_REPLIES = [
  'Hmm. What would keep everyone safe?',
  'Let’s think. What is the safest thing to do?',
  'I hear you. But what should we do right now?',
];
const REPLIES_BY_CHARACTER = {
  migo: ['{sib}, I’m scared! What should we do?', 'What do we do now, {sib}?'],
  tonton: ['Not now! What should we do?', 'Quick! What is the safest thing to do?'],
};
const REPLIES_BY_TONE = {
  tense: ['Not now! What would keep everyone safe?', 'Quick, let’s think. What is the safest thing to do?'],
  quiet: ['Shh. What is the safest thing to do?', 'Shh. Let’s stay low and quiet. What now?'],
};
const PLAYFUL_ACTS = new Set(['dance', 'sing', 'laugh', 'cheer', 'hop', 'wobble']);
let lastReply = '';
const pickReply = (replies) => {
  const fresh = replies.filter((reply) => reply !== lastReply);
  return (lastReply = fresh[Math.floor(Math.random() * fresh.length)] ?? replies[0]);
};
export function replyToTypedMove(typed, tone, listener) {
  const text = normalize(typed) + (/\?\s*$/.test(typed) ? ' ?' : '');
  const toneReplies = (tone === 'tense' && REPLIES_BY_CHARACTER[listener]) || REPLIES_BY_TONE[tone];
  for (const [pattern, act, mood, says, kind] of OFF_TOPIC_REPLIES) {
    if (pattern.test(text)) {
      return kind === 'care'
        ? { care: true }
        : toneReplies && (PLAYFUL_ACTS.has(act) || (act === 'think' && mood === 'happy'))
          ? { act: 'think', mood: 'worried', say: pickReply(toneReplies) }
          : { act: act, mood: mood, say: pickReply(says) };
    }
  }
  return { act: 'think', mood: toneReplies ? 'worried' : 'think', say: pickReply(toneReplies ?? DEFAULT_REPLIES) };
}
const ITEM_PATTERNS = {
  flashlight: /flash ?light|torch|lamp|\bilaw\b|\blight\b/,
  candle: /candle|kandila/,
  water: /water|tubig|bottle/,
  console: /console|game|switch|ps ?[45]|xbox|nintendo|gadget|tablet/,
  firstaid: /first ?aid|band ?aid|bandage|gauze|\bkit\b/,
  toy: /toy|teddy|bear|stuffed|doll|laruan|plush/,
  whistle: /whistle|pito|silbato/,
  powerbank: /power ?bank|charger|battery/,
  papers: /paper|document|\bids?\b|birth cert|papel|dokumento/,
  medicine: /medicine|gamot|medication|pills?|vitamin/,
  clothes: /clothes|shirt|damit|jacket|dry/,
};
export const matchTypedItems = (typed, itemIds) => itemIds.filter((id) => ITEM_PATTERNS[id].test(normalize(typed)));
