// FriendMarket prototype — seed data, helpers, persistence.

window.FM_FMT = {
  written: { glyph: '✎', label: 'Written' },
  audio:   { glyph: '♪', label: 'Audio' },
  video:   { glyph: '▶', label: 'Video' },
};

window.FM_CATEGORIES = ['Music', 'Movies & TV', 'Gaming', 'Animals', 'Books', 'Technology', 'Food', 'Art', 'Languages', 'Lifestyle'];

window.FM_NAME_COLORS = ['#1a6dd4', '#1f9e3f', '#e07b00', '#8a3ffc', '#d6336c', '#0a9ea6', '#c2410c', '#6d28d9'];

window.fmColorFor = function (name) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return window.FM_NAME_COLORS[h % window.FM_NAME_COLORS.length];
};

window.fmUid = (() => { let n = 1000; return () => 'id' + (++n) + '_' + Math.floor(Math.random() * 1e4); })();

// ---- relative time (today / yesterday / N days ago); posts expire after 10 days ----
const FM_DAY = 86400000;
window.FM_MAX_DAYS = 10;
window.fmDaysAgo = (ts) => Math.floor((Date.now() - ts) / FM_DAY);
window.fmTimeLabel = (ts) => {
  if (!ts) return 'today';
  const d = window.fmDaysAgo(ts);
  if (d <= 0) return 'today';
  if (d === 1) return 'yesterday';
  return d + ' days ago';
};
const daysBack = (d) => Date.now() - d * FM_DAY - 3600000;
const hrsBack = (h) => Date.now() - h * 3600000;

// ---- seed ----
window.fmSeed = function () {
  // helper: a finished/active conversation
  const conv = (id, name, presence, topicTitle, outcome, daysAgo) => ({
    id, name, presence, topicTitle, outcome,
    messages: [
      { from: name, text: 'hey! thanks for chatting about ' + topicTitle.toLowerCase().replace(/[?.!]+$/, '') + ' :)', mine: false, ts: daysBack(daysAgo) },
      { from: 'me', text: 'likewise — that was a good one!', mine: true, ts: daysBack(daysAgo) },
    ],
  });

  // past chats (enough to paginate at 10/page)
  const pastDefs = [
    ['reverb_kid', 'away', 'Trade dream-pop & shoegaze deep cuts', 'success', 1],
    ['paws_and_reflect', 'online', 'Adopting a senior cat', 'success', 2],
    ['neon_moth', 'online', 'Late-night city photography', 'no', 3],
    ['crt_glow', 'away', 'Restoring old CRT TVs', 'success', 5],
    ['dial_tone', 'online', 'The lost art of the mixtape', 'success', 7],
    ['vellum_void', 'away', 'Favorite fountain pens', 'no', 9],
    ['soft_static', 'online', 'Ambient albums to fall asleep to', 'success', 12],
    ['gilded_gif', 'online', 'Pixel art starter tips', 'success', 14],
    ['modem_hymn', 'away', 'BBS nostalgia', 'no', 18],
    ['byte_betty', 'online', 'Speedrunning for beginners', 'success', 21],
    ['tape_hiss', 'away', 'Cassette culture revival', 'success', 25],
    ['ferro_fluid', 'online', 'Desk-toy obsessions', 'no', 30],
  ];

  const conversations = {
    // active chats (no outcome yet)
    cv0: {
      id: 'cv0', name: 'blue_swirl', presence: 'online', topicTitle: 'Is the Dreamcast underrated?', outcome: null,
      messages: [
        { from: 'blue_swirl', text: 'heyy thanks for accepting! so. the Dreamcast.', mine: false, ts: hrsBack(5) },
        { from: 'blue_swirl', text: 'underrated or MOST underrated, no in between', mine: false, ts: hrsBack(5) },
        { from: 'me', text: "lol ok i'm listening. sell me on the VMU", mine: true, ts: hrsBack(1) },
      ],
    },
    cva: { id: 'cva', name: 'midori_tron', presence: 'away', topicTitle: 'Practicing conversational Japanese', outcome: null, unread: 2, messages: [
      { from: 'me', text: 'hi! happy to go slow. want to start with self-intros?', mine: true, ts: hrsBack(4) },
      { from: 'midori_tron', text: 'yes! よろしく おねがいします ～', mine: false, ts: hrsBack(3) },
      { from: 'midori_tron', text: 'should we pick a time to do a quick call this week?', mine: false, ts: hrsBack(2) },
    ] },
    cvb: { id: 'cvb', name: 'fern_gully', presence: 'online', topicTitle: 'First-time houseplant panic', outcome: null, unread: 1, messages: [
      { from: 'me', text: 'ok deep breath — how often are you watering it?', mine: true, ts: hrsBack(6) },
      { from: 'fern_gully', text: "maybe… every other day? is that bad? that's bad isn't it", mine: false, ts: hrsBack(0) },
    ] },
  };
  pastDefs.forEach((d, i) => { conversations['cp' + i] = conv('cp' + i, d[0], d[1], d[2], d[3], d[4]); });

  return {
    account: null, // { username, email, presence, status }
    view: 'browse',
    blocked: [],
    topics: [
      { id: 'dp1', name: 'dusk_pilot', presence: 'online', status: 'perpetually between timezones', title: 'Anyone moved abroad alone? How was month 1?', desc: 'Just landed in a new country with two suitcases and a lot of questions. Would love to compare notes with others who have done this.', format: 'written', category: 'Lifestyle', replies: 4, ts: daysBack(0), mine: false },
      { id: 'dp2', name: 'dusk_pilot', presence: 'online', status: 'perpetually between timezones', title: 'Favorite city for solo travel that felt totally safe?', desc: 'Not looking for adventure — looking for ease. Walkable, friendly, good food. Tell me where you felt immediately at home.', format: 'written', category: 'Travel', replies: 7, ts: daysBack(1), mine: false },
      { id: 'dp3', name: 'dusk_pilot', presence: 'online', status: 'perpetually between timezones', title: 'Let us swap film photography shots', desc: "Shooting on a beat-up Olympus OM-1. Happy to share scans and talk process, grain, and all the mistakes.", format: 'audio', category: 'Art', replies: 2, ts: daysBack(2), mine: false },
      { id: 'dp4', name: 'dusk_pilot', presence: 'online', status: 'perpetually between timezones', title: 'Recs for books that feel like a warm hug', desc: 'Need something cozy, not sad. Character-driven, slow-burn, ideally set somewhere with good food. No thriller vibes please.', format: 'written', category: 'Books', replies: 9, ts: daysBack(3), mine: false },
      { id: 'dp5', name: 'dusk_pilot', presence: 'online', status: 'perpetually between timezones', title: 'Learning to cook from scratch — where to start?', desc: 'I can boil pasta and that is it. Want to build actual skills, not just follow recipes blindly. Happy to video call while cooking.', format: 'video', category: 'Food', replies: 5, ts: daysBack(4), mine: false },
      { id: 'dp6', name: 'dusk_pilot', presence: 'online', status: 'perpetually between timezones', title: 'Talk me through your creative block cures', desc: "I design for a living and I am completely dry. What snaps you back? Looking for anything that is not 'just take a walk'.", format: 'audio', category: 'Art', replies: 3, ts: daysBack(5), mine: false },
      { id: 'dp7', name: 'dusk_pilot', presence: 'online', status: 'perpetually between timezones', title: 'Best album you discovered this year?', desc: 'Not necessarily new — just new to you. I want the one that made you stop what you were doing and just sit with it.', format: 'written', category: 'Music', replies: 11, ts: daysBack(6), mine: false },
      { id: 'dp8', name: 'dusk_pilot', presence: 'online', status: 'perpetually between timezones', title: 'Does anyone else journal? What is your system?', desc: 'I have started and abandoned roughly forty journals. Looking for a method that actually sticks — analog, digital, voice memos, anything.', format: 'written', category: 'Lifestyle', replies: 6, ts: daysBack(7), mine: false },
      { id: 'dp9', name: 'dusk_pilot', presence: 'online', status: 'perpetually between timezones', title: 'Retro gaming night over video call?', desc: 'Looking for someone to stream old-school JRPG sessions. No commentary needed — just companionable silence and occasional gasps.', format: 'video', category: 'Gaming', replies: 2, ts: daysBack(8), mine: false },
      { id: 'dp10', name: 'dusk_pilot', presence: 'online', status: 'perpetually between timezones', title: 'Learning Spanish — want a casual practice buddy', desc: 'B1ish. Want weekly low-stakes conversation where mistakes are welcome and nobody is grading anything.', format: 'audio', category: 'Languages', replies: 4, ts: daysBack(10), mine: false },
      { id: 'dp11', name: 'dusk_pilot', presence: 'online', status: 'perpetually between timezones', title: 'What does your perfect Sunday morning look like?', desc: 'Tell me the ritual — coffee order, playlist, reading material, window or no window. I am curating inspiration.', format: 'written', category: 'Lifestyle', replies: 13, ts: daysBack(11), mine: false },
      { id: 'dp12', name: 'dusk_pilot', presence: 'online', status: 'perpetually between timezones', title: 'Graphic novel recommendations — where do I start?', desc: 'I have read Maus and Persepolis. I liked both for different reasons. Open to anything except superheroes.', format: 'written', category: 'Books', replies: 8, ts: daysBack(14), mine: false },
      { id: 'dp13', name: 'dusk_pilot', presence: 'online', status: 'perpetually between timezones', title: 'Thoughts on the 4-day work week — real or hype?', desc: 'My company is trialing it and I have feelings. Would love to hear from people who have actually done it longer term.', format: 'written', category: 'Lifestyle', replies: 5, ts: daysBack(16), mine: false },
      { id: 'dp14', name: 'dusk_pilot', presence: 'online', status: 'perpetually between timezones', title: 'Horror movie watch-along — slow burn preferred', desc: 'Not gore, not jump scares — give me dread. Looking for someone to watch over video call and debrief after.', format: 'video', category: 'Movies', replies: 3, ts: daysBack(19), mine: false },
      { id: 'dp15', name: 'dusk_pilot', presence: 'online', status: 'perpetually between timezones', title: 'Share your most niche hobby — no judgment', desc: "I collect train timetables from the 1970s. Your turn. The weirder the better. Let's bond over it.", format: 'written', category: 'Lifestyle', replies: 17, ts: daysBack(21), mine: false },
      { id: 'el1', name: 'echo_loop', presence: 'away', status: 'still on page 3', title: 'Anyone up for a sci-fi book swap?', desc: 'Trading paperbacks and opinions. Currently obsessed with Ursula Le Guin. Drop your favorites and I will drop mine.', format: 'written', category: 'Books', replies: 4, ts: daysBack(0), mine: false },
      { id: 'el2', name: 'echo_loop', presence: 'away', status: 'still on page 3', title: 'Favorite instrumental albums to focus to?', desc: 'I need a new background listen for long work sessions. Share what you put on when you need to disappear into something.', format: 'audio', category: 'Music', replies: 7, ts: daysBack(3), mine: false },
      { id: 'el3', name: 'echo_loop', presence: 'away', status: 'still on page 3', title: 'Thoughts on minimal interior design?', desc: 'Slowly turning my apartment into something calmer. Looking for people who have done this and can share what actually worked.', format: 'written', category: 'Lifestyle', replies: 2, ts: daysBack(7), mine: false },
      { id: 'pd1', name: 'pixel_drift', presence: 'online', status: 'making something, not sure what', title: 'Learn Figma together from scratch?', desc: 'Total beginner. Want to find someone else who is also just starting so we can figure it out without feeling behind.', format: 'video', category: 'Technology', replies: 5, ts: daysBack(1), mine: false },
      { id: 'pd2', name: 'pixel_drift', presence: 'online', status: 'making something, not sure what', title: 'Hot takes on overrated movies — go', desc: 'Not looking for a fight. Just want to have the conversation everyone is too polite to have. I will start: Inception.', format: 'written', category: 'Movies & TV', replies: 11, ts: daysBack(4), mine: false },
      { id: 'pd3', name: 'pixel_drift', presence: 'online', status: 'making something, not sure what', title: 'Anyone else obsessed with old maps?', desc: 'I spend too much time on David Rumsey. Would love to talk cartography, historical geography, or just weird place names.', format: 'written', category: 'Art', replies: 3, ts: daysBack(6), mine: false },
      { id: 'pd4', name: 'pixel_drift', presence: 'online', status: 'making something, not sure what', title: 'Cooking for one — what actually works?', desc: 'Every recipe is for four people. I need ideas that scale down without making me sad. Video call while cooking welcome.', format: 'video', category: 'Food', replies: 8, ts: daysBack(9), mine: false },
      { id: 'tm1', name: 'the_moth_hour', presence: 'online', status: 'night owl, always', title: 'Spooky audiobooks or podcasts for the commute?', desc: 'Not horror — more like eerie, unsettling, makes you glance over your shoulder. Recommendations very welcome.', format: 'audio', category: 'Books', replies: 6, ts: daysBack(2), mine: false },
      { id: 'tm2', name: 'the_moth_hour', presence: 'online', status: 'night owl, always', title: 'What game genuinely changed how you think?', desc: 'Not your favorite, not the most fun. The one that left you sitting quietly afterward wondering about something.', format: 'video', category: 'Gaming', replies: 9, ts: daysBack(5), mine: false },
      { id: 'tm3', name: 'the_moth_hour', presence: 'online', status: 'night owl, always', title: 'Learning guitar completely from scratch', desc: 'Just bought a cheap acoustic. Have no idea what I am doing. Looking for someone patient who wants to learn alongside or guide me.', format: 'audio', category: 'Music', replies: 1, ts: daysBack(8), mine: false },
    ],
    requests: [
      // incoming (a few)
      { id: 'rq1', ts: hrsBack(1), dir: 'incoming', name: 'aqua_nora', presence: 'online', senderStatus: 'patch cables everywhere, send help', topicTitle: 'Anyone else learning to solder?', category: 'Technology', format: 'video', message: "saw your post — i'm obsessed with synths too! wanna trade patch ideas while we solder sometime?", also: 'eurorack + ambient stuff', status: 'pending' },
      { id: 'rq2', ts: hrsBack(20), dir: 'incoming', name: 'pixel_pete', presence: 'away', senderStatus: 'collecting cat gifs since 1999', topicTitle: 'First-time houseplant panic', category: 'Lifestyle', format: 'written', message: 'oh no, the pothos panic is real — i killed three before one survived. happy to talk you down off the ledge!', also: '', status: 'pending' },
      { id: 'rq3', ts: daysBack(2), dir: 'incoming', name: 'tape_hiss', presence: 'online', senderStatus: 'side B is always better', topicTitle: 'Trade dream-pop & shoegaze deep cuts', category: 'Music', format: 'audio', message: "i have a folder literally named \"foggiest\". this is my moment. let's swap.", also: 'field recordings + tape loops', status: 'pending' },
      { id: 'rq4', ts: daysBack(5), dir: 'incoming', name: 'byte_betty', presence: 'away', senderStatus: 'GG no re', topicTitle: 'Is the Dreamcast underrated?', category: 'Gaming', format: 'video', message: "the VMU defense starts NOW. i'm ready to hear everything.", also: '', status: 'pending' },
    ],
    conversations,
    openChats: [],
    reports: [
      { id: 'rep1', type: 'topic', targetId: 'dp1', name: 'echo_loop', title: 'Favorite city for solo travel that felt totally safe?', reason: 'spam', severity: 'low', ts: daysBack(3), status: 'pending' },
      { id: 'rep2', type: 'topic', targetId: 'pd2', name: 'aqua_nora', title: 'Hot takes on overrated movies — go', reason: 'harassment', severity: 'high', ts: daysBack(5), status: 'pending' },
      { id: 'rep3', type: 'topic', targetId: 'tm2', name: 'dusk_pilot', title: 'What game genuinely changed how you think?', reason: 'dislike', severity: 'low', ts: daysBack(8), status: 'dismissed' },
      { id: 'rep4', type: 'topic', targetId: 'el1', name: 'pixel_pete', title: 'Anyone up for a sci-fi book swap?', reason: 'spam', severity: 'low', ts: daysBack(12), status: 'removed' },
    ],
    hiddenTopics: [],
    reportedTopics: [],
  };
};

// sent requests get appended after seed so they can reference an active conv id
(function () {
  const base = window.fmSeed;
  window.fmSeed = function () {
    const s = base();
    s.requests.push(
      { id: 'sq1', ts: hrsBack(3), dir: 'outgoing', name: 'blue_swirl', presence: 'online', topicTitle: 'Is the Dreamcast underrated?', category: 'Gaming', format: 'video', message: "ok you win, the VMU was genius. let's do a proper call?", status: 'accepted', convId: 'cv0' },
      { id: 'sq2', ts: hrsBack(26), dir: 'outgoing', name: 'flux_core', presence: 'online', topicTitle: 'Anyone else learning to solder?', category: 'Technology', format: 'video', message: 'total beginner here but i have a fresh iron and big dreams. teach me?', status: 'pending' },
      { id: 'sq3', ts: daysBack(3), dir: 'outgoing', name: 'reverb_kid', presence: 'away', topicTitle: 'Trade dream-pop & shoegaze deep cuts', category: 'Music', format: 'audio', message: 'i will trade you my entire 2007 playlist, no take-backs.', status: 'pending' },
    );
    return s;
  };
})();

window.FM_REPLIES = [
  'oh totally, go on', 'haha yes exactly', "wait that's such a good point",
  'ok we should definitely take this to a call sometime', 'i could talk about this for hours tbh',
  'sending you my discord in a sec', ':)) you get it',
];

// ---- persistence ----
window.FM_STORE_KEY = 'friendmarket:proto:v13';
window.fmLoad = function () {
  try {
    const raw = localStorage.getItem(window.FM_STORE_KEY);
    if (raw) {
      const stored = JSON.parse(raw);
      // Always ensure seed topics are present so Browse is never empty for real users
      const seed = window.fmSeed();
      const existingIds = new Set((stored.topics || []).map((t) => t.id));
      const missingSeeds = seed.topics.filter((t) => !t.mine && !existingIds.has(t.id));
      if (missingSeeds.length > 0) stored.topics = [...(stored.topics || []), ...missingSeeds];
      return stored;
    }
  } catch (e) {}
  return window.fmSeed();
};
window.fmSave = function (state) {
  try { localStorage.setItem(window.FM_STORE_KEY, JSON.stringify(state)); } catch (e) {}
};
