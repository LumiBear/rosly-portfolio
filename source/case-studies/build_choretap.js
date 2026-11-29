const fs = require('fs');
const { S, ic, IMG } = require('./screens.js');
const sprite = fs.readFileSync('./build.js', 'utf8').match(/const sprite = `([\s\S]*?)`;/)[1];

const css0 = fs.readFileSync('./style.css', 'utf8');
const phoneCss = css0.slice(css0.indexOf('/* ---------- phones')).replace(/\.btn,\.chip\{white-space:nowrap\}\n?/, '') + '\n.btn,.chip{white-space:nowrap}\n';
const font = fs.readFileSync('./plus-jakarta-sans-latin-wght-normal.woff2').toString('base64');
const fontFace = (process.env.DEPLOY ? `@font-face{font-family:"PJS";src:url(../../assets/fonts/plus-jakarta-sans-latin-wght-normal.woff2) format("woff2");font-weight:200 800;font-display:swap}` : `@font-face{font-family:"PJS";src:url(data:font/woff2;base64,${font}) format("woff2");font-weight:200 800}`) + `@font-face{font-family:Unbounded;src:url(${process.env.DEPLOY?'../../assets/fonts/':'/home/claude/repo/site/assets/fonts/'}unbounded-latin-400-normal.woff2) format("woff2");font-weight:400;font-display:swap}@font-face{font-family:"Schibsted Grotesk";src:url(${process.env.DEPLOY?'../../assets/fonts/':'/home/claude/repo/site/assets/fonts/'}schibsted-grotesk-latin-wght-normal.woff2) format("woff2");font-weight:400 900;font-display:swap}`;
const pageCss = fs.readFileSync('./page2.css', 'utf8');
const client = fs.readFileSync('./client.js', 'utf8');

const POSTER = fs.readFileSync('./poster.jpg').toString('base64');
const VID = fs.readFileSync('./vid.mp4').toString('base64');
const vsrc = process.env.DEPLOY ? '../../assets/video/choretap-walkthrough.mp4' : `data:video/mp4;base64,${VID}`;
const psrc = process.env.DEPLOY ? '../../assets/video/choretap-walkthrough-poster.jpg' : `data:image/jpeg;base64,${POSTER}`;
const DEPLOY = !!process.env.DEPLOY;
const uri = (n) => DEPLOY ? `../../assets/img/choretap/${n}` : `data:image/webp;base64,${fs.readFileSync(IMG + n).toString('base64')}`;
const inline = (h) => h.replace(/\/home\/claude\/site\/assets\/img\/choretap\/([a-z0-9-]+\.webp)/g, (m, n) => uri(n));

const raw = (k) => inline(S.raw(k));
const pins = (arr) => arr.map((p, i) => `<div class="hp" style="left:${p[1]}px;top:${p[0]}px;--i:${i}">${i + 1}</div>`).join('');

// [y, x] per pin, in phone coordinates (phone is 282 x 622 inside the frame)
const STEPS = [
  { k: 'setup', n: '01 · Setup', t: 'Place a sticker in under a minute.', p: 'Setup happens at the spot. You scan it, name it, and it is live.',
    pins: [[262, 270], [433, 270], [520, 270], [70, 270]],
    notes: [['The drawing teaches the gesture', 'A phone meets a sticker, so the first action explains the product. No tutorial.'], ['Chips before typing', 'Common spots are one tap. Typing is the fallback because typing is the step people skip.'], ['Named after the object', '“Kitchen trash lid” reads like a sentence when it shows up in the feed later.'], ['Three dots, three steps', 'You see how long this takes before you commit to it.']] },
  { k: 'today', n: '02 · Today', t: 'What’s yours, and what’s happening at home.', p: 'The home screen answers two questions. What do I owe, and what did everyone else just do.',
    pins: [[150, 270], [100, 270], [300, 270], [508, 270]],
    notes: [['A greeting, then the job', 'Date, apartment and first name come first, so the screen reads as personal before it reads as a to-do list.'], ['Everyone in one glance', 'Stacked avatars show who lives here. Housemates exist in the product from the first second.'], ['Your turn, with a Tap shortcut', 'Each chore carries its own Tap button for when the sticker is out of reach or not placed yet.'], ['Washer and dryer timers', 'Live rings show what is running around the house, so nobody texts “is the dryer done?”']] },
  { k: 'tap', n: '03 · The tap', t: 'One second, then it’s done.', p: 'The confirmation rewards the tap, shows what changed and leaves a way out.',
    pins: [[127, 270], [337, 270], [427, 270], [525, 270]],
    notes: [['A clear, quick reward', 'The checked star pulses and the headline says exactly what was logged. You never wonder if it worked.'], ['Rotation is automatic', 'The next person appears right away. Nobody has to remember whose turn it is, or be the one who asks.'], ['Undo for a few seconds', 'A visible countdown ring makes a wrong tap cheap to fix, which keeps the log honest.'], ['Credit goes to a name', 'The feed says who did the work and when. Effort becomes visible without anyone announcing it.']] },
  { k: 'stickers', n: '04 · Stickers', t: 'The kit, at a glance.', p: 'A short list that answers what is stuck where, and whether it is working.',
    pins: [[166, 270], [244, 270], [337, 270], [455, 270]],
    notes: [['Progress without pressure', 'A segmented bar shows how much of the kit is placed. It nudges you to finish without scolding.'], ['Icons match the room', 'Color-coded tiles echo the Today screen, so one look connects the list to the object.'], ['Each sticker states its gesture', 'Tap, long-press or start a load. The rule sits next to the object, so you learn it by looking.'], ['Two statuses only', '“Active” or “Place it.” A sticker either works or needs you.']] },
  { k: 'balance', n: '05 · Balance', t: 'Fair share, framed gently.', p: 'The hardest screen to get right. It shows the month as a picture and never ranks anyone.',
    pins: [[132, 270], [224, 270], [235, 270], [420, 270]],
    notes: [['Week or month, one tap', 'People can zoom out, because one bad week should not read as a bad housemate.'], ['One plain verdict', '“Even” sits in the middle as the headline. If it is lopsided, it says so calmly.'], ['Colors, not numbers', 'The donut shows shares with no percentages and no rank order.'], ['Noticing invisible work', 'The yellow card surfaces effort nobody asked for and offers a thank-you in one tap.']] },
  { k: 'guest', n: '06 · Guest page', t: 'A fridge tag that needs no app.', p: 'Anyone can tap it: a new roommate, a friend staying over, a parent visiting.',
    pins: [[61, 270], [260, 270], [333, 270], [593, 270]],
    notes: [['It opens on the web', 'The address bar shows a plain link. Nothing to install and nothing to sign up for.'], ['One-tap copy', 'The Wi-Fi password copies with one button. Typing a long password is what makes guests ask.'], ['The questions guests always ask', 'Wi-Fi, trash day and house rules sit in separate cards, so the answer is where you look first.'], ['A way to say hi', '“Say hi to the house” lets a guest be seen without becoming an account.']] },
];

const body = `
<header class="pf-head"><a class="pf-mark" href="/">Rosly Tavarez</a><nav class="pf-steps chapters" id="chapters" aria-label="Case study steps"></nav><nav class="pf-nav" aria-label="Primary"><a href="/#work" aria-current="page">Work</a><a href="/play/">Play</a><a href="/about/">About</a><a href="/files/RoslyTavarez_Resume.pdf">Résumé</a><a href="mailto:roslytav@gmail.com">Contact</a></nav></header><div class="sec" hidden><span></span></div>

<!-- HERO -->
<section class="hero" data-label="Overview">
  <div class="ghost" data-px=".05">ChoreTap</div>
  <div class="w" style="height:100%">
    <div class="hmeta">
      <div><span>Project</span><b>ChoreTap, an NFC shared chore system</b></div>
      <div><span>Role</span><b>UX designer, solo</b></div>
      <div><span>Timeline</span><b>Fall 2026</b></div>
      <div><span>Tools</span><b>Figma, NFC tags, web</b></div>
      <div><span>Scope</span><b>App, sticker kit, guest page</b></div>
    </div>
    <div class="hphone" data-px="-.04"><div class="vphone"><div class="vscreen" id="case-video">
      <video id="cv" playsinline controls preload="metadata" poster="${psrc}" src="${vsrc}"></video></div></div></div>
    <div class="toast" style="left:calc(50% - 560px);top:290px;transform:translateY(var(--y,0)) rotate(-4deg)" data-px=".11"><small>CT-01 · 12 MIN AGO</small>Jonah took the trash out</div>
    <div class="toast" style="right:calc(50% - 600px);top:520px;background:var(--pinkS);transform:translateY(var(--y,0)) rotate(3deg)" data-px=".16"><small>CT-02 · JUST NOW</small>Priya emptied the dishwasher</div>
    <div class="disc" style="left:calc(50% - 470px);top:520px;transform:translateY(var(--y,0))" data-px=".2"><svg viewBox="0 0 24 24" width="46" height="46" fill="#ffc94a" stroke="#ffc94a" stroke-width="1.5" stroke-linejoin="round"><path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/></svg></div>
    <div class="hl rv"><h1>Tap it where the chore happens.</h1><div class="cap" style="margin-top:16px"><small>The idea</small><b>A sticker on the bin, a tap when it’s done, and the whole house knows.</b></div></div>
    <div class="hr rv" style="--d:.15s"><div class="cap"><small>Scroll</small><b>Six screens, one house, nobody has to nag.</b></div></div>
  </div>
</section>

<!-- STATEMENT -->
<section class="state" data-label="Overview">
  <div class="w">
    <div class="k" style="margin-bottom:28px">01 &nbsp; Overview</div>
    <p class="big wdwrap">Roommates rarely fight about the schedule. They fight about work nobody saw, a dishwasher nobody can read, and the one person who ended up as the manager.</p>
    <div class="mrows">
      <div class="rv"><p style="font-size:19px;color:var(--ink)">Most chore apps add another step at the exact moment people are least willing to take it. ChoreTap moves the check-off to where the work happens. A small NFC sticker on the trash bin, dishwasher or cleaning caddy logs the chore with one tap, credits the person who did it, and updates the whole house instantly.</p></div>
      <div class="rv" style="--d:.1s">
        <div class="mrow">Project name <b>ChoreTap</b></div><div class="mrow">Type <b>Mobile app + physical kit</b></div><div class="mrow">Role <b>UX designer</b></div><div class="mrow">Status <b style="background:var(--pink);color:var(--ink)">Complete</b></div>
      </div>
    </div>
  </div>
</section>

<!-- PROBLEM -->
<section data-label="Problem">
  <div class="w"><div class="stackwrap">
    <div class="l"><div class="k" style="margin-bottom:22px">02 &nbsp; Problem framing</div><h2 class="two">Four ways shared chores <em>break down.</em></h2><p style="margin-top:22px;font-size:18px">Each one is a social problem first and a scheduling problem second.</p></div>
    <div>
      <div class="sc" style="top:120px;z-index:1"><div class="t"><div><div class="k">01</div><h3 style="margin-top:12px">Invisible work</h3></div><p>Nobody sees who took out the trash, so effort goes unrecognized and resentment builds quietly.</p></div>
        <div class="v"><div style="width:100%"><div class="avs" style="transform:scale(1.5);transform-origin:left;margin-bottom:34px"><div class="av r">R</div><div class="av j">J</div><div class="av p">P</div><div class="av" style="background:transparent;border:2px dashed #b9b4c6;color:#9a97a0">?</div></div><div class="bub">Who took the trash out?</div><div class="cap" style="margin-top:14px"><small>Nobody saw</small><b>Nobody says</b></div></div></div></div>
      <div class="sc" style="top:142px;z-index:2"><div class="t"><div><div class="k">02</div><h3 style="margin-top:12px">Unclear status</h3></div><p>“Did you already run the dishwasher?” turns into repeated texts.</p></div>
        <div class="v"><div style="display:flex;flex-direction:column;gap:9px;width:100%"><div class="bub">did you run the dishwasher</div><div class="bub">did you run the dishwasher??</div><div class="bub me">i think so?</div><div class="bub">is it clean or dirty</div></div></div></div>
      <div class="sc" style="top:164px;z-index:3"><div class="t"><div><div class="k">03</div><h3 style="margin-top:12px">Too much friction</h3></div><p>Opening an app and ticking a box is the first step people skip, so the log goes stale.</p></div>
        <div class="v"><div style="width:100%;display:flex;flex-direction:column;gap:7px;font-weight:700;font-size:14px">${['Open the app', 'Find the task', 'Check the box', 'Add a note', 'Save'].map((x, i) => `<div style="display:flex;gap:10px;align-items:center;background:#fff;border-radius:99px;padding:7px 16px 7px 8px;opacity:${1 - i * .16}"><span style="width:22px;height:22px;border-radius:50%;background:#e9e7e2;display:grid;place-items:center;font-size:11px">${i + 1}</span>${x}</div>`).join('')}<div style="display:flex;gap:10px;align-items:center;background:var(--ink);color:#fff;border-radius:99px;padding:8px 18px 8px 8px;width:max-content;margin-top:6px"><span style="width:26px;height:26px;border-radius:50%;background:var(--pink);color:var(--ink);display:grid;place-items:center;font-size:15px">${ic('tap')}</span>Tap</div></div></div></div>
      <div class="sc" style="top:186px;z-index:4"><div class="t"><div><div class="k">04</div><h3 style="margin-top:12px">Nagging as a role</h3></div><p>One roommate becomes the manager, and the relationship pays for it.</p></div>
        <div class="v"><div style="width:100%"><div style="display:flex;gap:10px;align-items:center"><div class="av p" style="width:46px;height:46px;font-size:18px;margin:0">P</div><div class="cap"><small>Priya</small><b>The manager</b></div></div><div style="display:flex;flex-direction:column;gap:8px;margin-top:20px"><div class="bub">Reminder #1</div><div class="bub" style="margin-left:22px">Reminder #2</div><div class="bub" style="margin-left:44px">Reminder #3, please</div></div></div></div></div>
    </div>
  </div></div>
</section>

<!-- PRINCIPLE -->
<section class="band" data-label="Principle">
  <div class="rings"><i></i><i></i><i></i><b>${ic('tap')}</b></div>
  <div class="w"><div class="k" style="margin-bottom:28px">Core design principle</div><h2 class="rv">The tap takes one second and happens where the chore is done.</h2></div>
</section>

<!-- RESEARCH -->
<section data-label="Research">
  <div class="w">
    <div class="sh"><div class="k"><b>03</b> Research · Fall 2026</div><h2 class="two">Questions <em>before screens.</em></h2><p>I wrote the questions first, then the methods, then the bets I expected to be wrong about. The hypotheses below are the ones the design rests on.</p></div>
    <div class="bento">
      <div class="bc rv" style="grid-column:span 5"><div class="k">Three question areas</div>
        ${[['01', 'How roommates split chores today', ['Who decides who does what?', 'What gets done without being assigned?', 'What happens when a chore gets skipped?']], ['02', 'How visibility changes motivation', ['Does being seen feel fair or watched?', 'When does credit turn into pressure?', 'What makes thanks feel good, not graded?']], ['03', 'Whether people can find and tap the spot', ['Do people find the right spot first try?', 'Where is a sticker too awkward to tap?', 'How do people recover from a wrong tap?']]].map((a) => `<div class="qa"><span class="n">${a[0]}</span><div><h4>${a[1]}</h4><ul>${a[2].map((x) => `<li>${x}</li>`).join('')}</ul></div></div>`).join('')}</div>
<div class="col" style="grid-column:span 7">
      <div class="bc rv" style="flex:1;--d:.08s" data-in><div class="k">Methods and timing · weeks from kickoff</div><div class="gantt">
        <div class="gr h"><span></span>${[1, 2, 3, 4, 5, 6].map((w) => `<span>WEEK ${w}</span>`).join('')}</div>
        ${[['Interviews, 5 to 8 roommates', 1, 3], ['Short survey on chore habits', 1, 2], ['Chore-app audit', 1, 2], ['Diary study, 1 to 2 weeks', 2, 3], ['Paper-and-sticker usability tests', 4, 2], ['Synthesis and design changes', 5, 2]].map((r, i) => `<div class="gr"><span>${r[0]}</span><i class="gb" style="grid-column:${r[1] + 1}/span ${r[2]};--d:${.15 + i * .1}s;${i === 4 ? 'background:var(--pink)' : ''}"></i></div>`).join('')}</div>
        <p style="font-size:13.5px;margin-top:16px;color:var(--mute)">Pink marks the test where a physical sticker meets a real kitchen.</p></div>
</div>
      <div class="bc rv" style="grid-column:span 7"><div class="k">Four hypotheses the design rests on</div>
        ${[['H1', 'A tap beats opening an app.', 'Logging at the sticker will happen more often, and sooner, than logging in a checklist app.', 'Share of chores logged within 10 minutes of finishing'], ['H2', 'Seen is good. Scored is bad.', 'Neutral visibility motivates. A ranking makes people feel graded and defensive.', 'Reactions to the Balance screen next to a leaderboard version'], ['H3', 'Guests should not need an app.', 'A web page behind each sticker works on the first tap, with no install and no account.', 'First-try success in the paper-and-sticker test'], ['H4', 'The habit outlasts the novelty.', 'People keep tapping after the sticker stops being fun.', 'Taps per week in week 3 compared with week 1']].map((h) => `<div class="hy"><div class="id">${h[0]}</div><div><h4>${h[1]}</h4><p>${h[2]}</p><div class="sg"><span>SIGNAL</span>${h[3]}</div></div></div>`).join('')}</div>
<div class="col" style="grid-column:span 5">
      <div class="bc dk rv ig" style="flex:1;--d:.08s"><div class="k">Interview guide · 30 min</div><h3>Start with the last time.</h3><ul style="margin-top:22px">${['Walk me through the last time a chore went undone.', 'How do you find out who did what?', 'When have you felt noticed for something you did at home?', 'When did tracking feel like being watched?', 'What would you never want your housemates to see?'].map((x, i) => `<li><b>${i + 1}</b><span>${x}</span></li>`).join('')}</ul></div>
      <div class="bc rv" style="flex:1;background:#f7f6f3"><div class="k">Diary prompt · daily, 60 seconds</div><h3 style="font-size:24px">Did you do a chore today?</h3>
        <div style="display:flex;gap:7px;margin-top:16px"><span class="chip dk" style="padding:9px 16px;font-size:12.5px">Yes</span><span class="chip" style="background:#fff;padding:9px 16px;font-size:12.5px;border:1px solid var(--line)">No</span><span class="chip" style="background:#fff;padding:9px 16px;font-size:12.5px;border:1px solid var(--line)">Someone else did</span></div>
        <p style="font-weight:700;font-size:14px;margin-top:22px;color:var(--ink)">Did anyone notice? How did that feel?</p>
        <div style="display:flex;gap:6px;margin-top:10px">${['Awful', 'Meh', 'Fine', 'Good', 'Great'].map((f, i) => `<span style="flex:1;text-align:center;background:${i === 3 ? 'var(--ink)' : '#fff'};color:${i === 3 ? '#fff' : 'var(--ink)'};border:1px solid ${i === 3 ? 'var(--ink)' : 'var(--line)'};border-radius:12px;padding:10px 0;font-size:11px;font-weight:800">${f}</span>`).join('')}</div></div>
</div>
      <div class="bc fa rv" style="grid-column:span 12"><div class="k">Feature analysis · chore-app audit by category</div>
        <h3 class="fah">Where today’s chore apps stop, and where ChoreTap picks up.</h3>
        ${(() => {
          const cols = ['Checklist apps', 'Rotation apps', 'Game-style apps', 'ChoreTap'];
          const rows = [['Log where the chore happens', [0, 0, 0, 1]], ['Log in one step', [0, 0, 0, 1]], ['Shared feed of who did what', [1, 1, 1, 1]], ['Automatic rotation', [0, 1, 1, 1]], ['Gentle reminders', [1, 1, 1, 1]], ['Neutral view, no ranking', [1, 1, 0, 1]], ['Undo a wrong log', [0, 0, 0, 1]], ['Guests without an account', [0, 0, 0, 1]]];
          const gap = (r) => r[1][0] + r[1][1] + r[1][2] === 0;
          const n = rows.filter(gap).length;
          const labels = `<div class="fc lab"><div class="fh"></div>${rows.map((r) => `<div class="fr">${r[0]}${gap(r) ? '<i>Gap</i>' : ''}</div>`).join('')}</div>`;
          const cs = cols.map((c, ci) => `<div class="fc ${ci === 3 ? 'me' : ''}"><div class="fh">${c}</div>${rows.map((r) => `<div class="fr ${gap(r) && ci === 3 ? 'close' : ''}">${r[1][ci] ? '<b class="dot"></b>' : ''}</div>`).join('')}</div>`).join('');
          return `<div class="fgrid">${labels}${cs}</div><div class="fleg"><span><b class="dot"></b> Offers it</span><span><i>Gap</i> No category offers it</span><span class="fn"><strong>${n} of ${rows.length}</strong> rows are gaps in the group, and ChoreTap is built around all ${n}.</span></div>`;
        })()}
      </div>
      <div class="bc rv" style="grid-column:span 5"><div class="k">Who the design has to serve</div>
        <div class="stk"><i style="width:320px;height:320px;border:1.5px dashed #c9c6d1"></i><i style="width:210px;height:210px;border:1.5px solid #c9c6d1;background:#f7f6f3"></i><i style="width:104px;height:104px;background:var(--ink)"></i>
          <em style="left:50%;top:50%;transform:translate(-50%,-50%);color:#fff;font-size:13px;justify-content:center"><span style="display:none"></span>Roommates</em>
          <em style="left:34%;top:6%">Household organizer</em><em style="left:2%;top:46%">Guests</em><em style="right:0;top:60%">Landlords</em><em style="left:32%;bottom:0">NFC and platform limits</em></div></div>
      <div class="bc rv" style="grid-column:span 7;--d:.08s"><div class="k">Reading shelf · alongside the interviews</div><div class="shelf">${[['The Second Shift', 'Arlie Hochschild', 'var(--ink)', '#fff', 190], ['Fair Play', 'Eve Rodsky', 'var(--pink)', 'var(--ink)', 160], ['The Design of Everyday Things', 'Don Norman', 'var(--lav)', 'var(--ink)', 215], ['NN/g on diary studies and heuristics', 'Nielsen Norman Group', 'var(--yel)', 'var(--ink)', 140]].map((b) => `<div style="background:${b[2]};color:${b[3]};height:${b[4]}px">${b[0]}<small>${b[1]}</small></div>`).join('')}</div></div>
    </div>
  </div>
</section>

<!-- PEOPLE -->
<section class="ppl" data-label="People">
  <div class="w">
    <div class="sh"><div class="k"><b>04</b> People</div><h2 class="two">Who it is for, <em>and how it feels.</em></h2><p>Three proto-personas built from the four problems and the reading list, then one empathy map for the person the product has to win over first.</p></div>
    <div class="pers">
      ${[
        ['M', 'Maya', 'The household organizer', '21 · Lives with 3 roommates', 'linear-gradient(135deg,#ff7db8,#ffb36b)', 'Wants the house to run without having to ask.', ['Keeps the mental list of who did what', 'Reminds people, then resents being the reminder', 'Tries a new chore app every semester'], 'Logging that takes no effort from anyone, and a rotation she does not have to run.', 'Nagging became her role'],
        ['J', 'Jordan', 'The quiet doer', '23 · Lives with 2 roommates', 'linear-gradient(135deg,#a98bff,#7ac7ff)', 'Wants the work they do to be noticed, without announcing it.', ['Takes out the trash and restocks without saying so', 'Dislikes apps that feel like surveillance', 'Will not open an app for a two-second task'], 'A tap at the chore that credits them by name in a feed the whole house sees.', 'Invisible work'],
        ['S', 'Sam', 'The new housemate', '20 · Moved in this month', 'linear-gradient(135deg,#ffc94a,#ff9bc9)', 'Wants to fit in and not break the house rules.', ['Does not know the trash day or the Wi-Fi', 'Hesitates to ask in a group chat', 'Will not create an account for a stranger’s app'], 'A web page behind each sticker that answers the basics on the first tap.', 'Too much friction']
      ].map((p, i) => `<div class="pc rv" style="--d:${i * 0.08}s"><div class="pav" style="background:${p[4]}">${p[0]}</div><div class="pn">${p[1]}</div><div class="pr">${p[2]}</div><div class="pm">${p[3]}</div><p class="pg">${p[5]}</p><div class="k" style="margin-top:22px">What they do</div><ul>${p[6].map((x) => `<li>${x}</li>`).join('')}</ul><div class="pwin"><span>What ChoreTap gives them</span>${p[7]}</div><i class="ptag">${p[8]}</i></div>`).join('')}
    </div>
    <div class="emp rv">
      <div class="k" style="margin-bottom:6px">Empathy map · Jordan, the quiet doer</div>
      <div class="egrid">
        <div class="eq q1"><b>Says</b><ul><li>“I’ll just do it.”</li><li>“It’s fine, it only takes a second.”</li><li>“Did someone already take it out?”</li></ul></div>
        <div class="eq q2"><b>Thinks</b><ul><li>Nobody sees how often I do this.</li><li>If I say it out loud, I sound like I’m keeping score.</li><li>I will not open an app for this.</li></ul></div>
        <div class="ecore"><div class="ec"><span>Jordan</span><small>The quiet doer</small></div></div>
        <div class="eq q3"><b>Does</b><ul><li>Handles the chore at the moment it bothers them.</li><li>Skips any tracker that needs several steps.</li><li>Checks the group chat to see who else did something.</li></ul></div>
        <div class="eq q4"><b>Feels</b><ul><li>Overlooked when effort goes unseen.</li><li>Uneasy when tracking feels like being watched.</li><li>Relieved when thanks arrives without a speech.</li></ul></div>
      </div>
      <div class="egp">
        <div class="pain"><b>Pains</b><span>Invisible work. Apps that feel like surveillance. Logging that takes longer than the chore.</span></div>
        <div class="gain"><b>Gains</b><span>Credit by name. One tap at the sticker. A neutral view of the month that nobody can rank.</span></div>
      </div>
    </div>
  </div>
</section>

<!-- CONCEPT -->
<section data-label="Concept">
  <div class="w">
    <div class="sh"><div class="k"><b>05</b> Concept</div><h2 class="two">Where the <em>tags go.</em></h2><p>Each sticker sits where the chore happens, so the check-off costs nothing extra.</p></div>
    <div class="plan" data-in>
      ${[['Kitchen', 24, 24, 520, 300], ['Living room', 556, 24, 330, 300], ['Bathroom', 898, 24, 262, 170], ['Laundry', 898, 206, 262, 118], ['Entry', 24, 336, 330, 200], ['Hall', 366, 336, 794, 200]].map((r) => `<div class="room" style="left:${r[1]}px;top:${r[2]}px;width:${r[3]}px;height:${r[4]}px"><span>${r[0]}</span></div>`).join('')}
      ${[['trash', 'Trash lid', 'Logs “trash out” and rotates to the next person', 56, 92, 0], ['dish', 'Dishwasher door', 'Tap for loaded, long-press for emptied', 280, 196, .15], ['bath', 'Bathroom caddy', 'Logs a clean, advances the rotation', 920, 76, .3], ['wash', 'Washer or hamper', 'Starts a load, pings you at the end', 920, 240, .45], ['fridge', 'Fridge guest tag', 'Opens Wi-Fi, trash day and house rules with no app', 56, 430, .6]].map((p) => `<div class="pt" style="left:${p[3]}px;top:${p[4]}px;--d:${p[5]}s"><div class="dot">${ic(p[0])}</div><div><b>${p[1]}</b><span>${p[2]}</span></div></div>`).join('')}
      <div style="position:absolute;left:400px;top:392px;width:700px" class="rv"><div class="cap"><small>The five-sticker starter kit</small><b>Each one is named for the object it lives on.</b></div></div>
    </div>
    <div class="flow rv">${[['1. Tap', 'Phone meets sticker. No app to open first.'], ['2. Logged', 'The chore is credited to you by name.'], ['3. Rotates', 'The next person is up, automatically.'], ['4. Seen', 'The whole house is told, so nobody has to be.']].map((f) => `<div><h4>${f[0]}</h4><p>${f[1]}</p></div>`).join('')}</div>
    <div class="mvp">
      <div class="bc rv"><div class="k">In the MVP</div><ul style="margin-top:14px">${['Set up a home for 2 to 5 roommates', 'Starter kit of 5 to 6 named stickers', 'Tap to log with a shared feed', 'Automatic rotation', 'Gentle reminders', 'Web fallback for guests', 'Undo for accidental taps'].map((x) => `<li>${ic('check')}${x}</li>`).join('')}</ul></div>
      <div class="bc dk out rv" style="--d:.08s"><div class="k">Deliberately out</div><ul style="margin-top:14px">${[['Payments', 'Money turns a favor into a debt.'], ['Penalties', 'Nobody opens an app that fines them.'], ['Leaderboards', 'Rankings make people feel graded.']].map((x) => `<li>${ic('x')}${x[0]}<span>${x[1]}</span></li>`).join('')}</ul><p style="color:#a9a4b6;margin-top:22px;font-size:14.5px">Plenty of chore apps lead with these. Leaving them out is a design decision I expect to defend in testing.</p></div>
    </div>
  </div>
</section>

<!-- SCROLLY -->
<section data-label="Inside the app">
  <div class="w">
    <div class="sh" style="padding-bottom:20px"><div class="k"><b>06</b> Inside the app</div><h2 class="two">Every screen, and <em>why each part is there.</em></h2><p>Scroll through six moments. The numbers on the phone match the notes beside it.</p></div>
    <div class="scrolly">
      <div class="steps">${STEPS.map((s) => `<div class="st"><div class="n">${s.n}</div><h3>${s.t}</h3><p>${s.p}</p><ol>${s.notes.map((n, i) => `<li><i>${i + 1}</i><div><b>${n[0]}</b><span>${n[1]}</span></div></li>`).join('')}</ol></div>`).join('')}</div>
      <div class="stage"><div class="srail">${STEPS.map((x,i)=>`<i><u></u></i>`).join('')}<span class="srl"></span></div><div class="phone">${STEPS.map((s) => `<div class="layer">${raw(s.k)}${pins(s.pins)}</div>`).join('')}</div></div>
    </div>
  </div>
</section>

<!-- SYSTEM -->
<section data-label="Visual direction">
  <div class="w"><div class="sh"><div class="k"><b>07</b> Visual exploration</div><h2 class="two">Soft, friendly, <em>and a little playful.</em></h2><p>Chores are a sore subject, so the interface needed to lower the temperature. I collected references for warm color, rounded cards and friendly type, then wrote my own direction from what they had in common.</p></div></div>
  <div class="marq"><div class="row">${['ref-2', 'ref-1', 'ref-4', 'ref-3', 'ref-5', 'ref-2', 'ref-1'].map((n) => `<img src="${uri(n + '.webp')}">`).join('')}</div></div>
  <div class="w"><div class="cap" style="margin:14px 0 40px"><small>Reference board</small><b>Work by other designers, collected for inspiration only.</b></div>
    <div class="bento">
      <div class="bc rv" style="grid-column:span 7"><div class="k">Palette, drawn to how much of the app each color covers</div>
        <div class="pal">${[['Ink', '#14111C', 24, '#14111C', '#fff'], ['White', '#FFFFFF', 22, '#fff', 'var(--ink)'], ['Lilac', '#D9C9FF', 17, '#d9c9ff', 'var(--ink)'], ['Blush', '#FFD6E8', 13, '#ffd6e8', 'var(--ink)'], ['Pink', '#FF7DB8', 10, '#ff7db8', 'var(--ink)'], ['Butter', '#FFC94A', 8, '#ffc94a', 'var(--ink)'], ['Mint', '#C4EFDC', 6, '#c4efdc', 'var(--ink)']].map((c) => `<div style="flex:${c[2]};background:${c[3]};color:${c[4]};${c[0] === 'White' ? 'box-shadow:inset 0 0 0 1px var(--line)' : ''}"></div>`).join('')}</div>
        <div class="pl">${[['Ink', '#14111C', 24, 'Text, tab bar, primary button'], ['White', '#FFFFFF', 22, 'Cards'], ['Lilac', '#D9C9FF', 17, 'Your turn'], ['Blush', '#FFD6E8', 13, 'Feed'], ['Pink', '#FF7DB8', 10, 'Tap'], ['Butter', '#FFC94A', 8, 'Timers'], ['Mint', '#C4EFDC', 6, 'Done']].map((c) => `<div style="flex:${c[2]};min-width:0"><b>${c[0]}</b>${c[1]}${c[2] > 9 ? `<br>${c[3]}` : ''}</div>`).join('')}</div>
        <p style="font-size:14.5px;margin-top:20px">Color is a reward. Neutral surfaces carry the screen, and the saturated colors show up only where something just happened.</p></div>
      <div class="bc rv" style="grid-column:span 5;--d:.08s"><div class="k">Type</div><div style="display:flex;gap:22px;align-items:flex-end;margin-top:6px"><div style="font-size:150px;font-weight:800;letter-spacing:-.07em;line-height:.85">Aa</div><div class="cap" style="padding-bottom:8px"><small>Plus Jakarta Sans</small><b>Heavy and tight for headlines, regular for the quiet parts.</b></div></div>
        <div style="margin-top:22px;border-top:1px solid var(--line);padding-top:18px"><div style="font-size:40px;font-weight:800;letter-spacing:-.05em;line-height:1">Evening, Rosly.</div><div style="font-size:19px;font-weight:700;letter-spacing:-.02em;margin-top:10px">Trash out · Kitchen reset</div><div style="font-size:14.5px;font-weight:500;color:var(--ink2);margin-top:4px">Tap the sticker on the trash bin lid.</div></div></div>
      <div class="bc rv" style="grid-column:span 8"><div class="k">Components, as built</div>
        <div style="background:#f4f3f0;border-radius:22px;padding:28px;margin-top:16px;display:flex;flex-direction:column;gap:18px">
          <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><div class="btn" style="padding:0 26px">Get started ${ic('arrow')}</div><div class="btn pink" style="padding:0 20px;height:44px">${ic('tap')} Tap</div><span class="chip ok" style="font-size:13px;padding:7px 13px">Active</span><span class="chip warn" style="font-size:13px;padding:7px 13px">Place it</span></div>
          <div class="card row" style="gap:14px;padding:16px;border-radius:22px"><div class="ico m" style="width:46px;height:46px;font-size:22px">${ic('trash')}</div><div style="flex:1"><b style="font-size:17px;letter-spacing:-.02em">Trash out</b><div class="sub" style="font-size:13px">Tap the sticker on the trash bin lid</div></div><div class="btn pink" style="height:40px;padding:0 20px">${ic('tap')} Tap</div></div></div></div>
      <div class="bc dk rv" style="grid-column:span 4;--d:.08s;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center"><img src="${uri('icon.webp')}" style="width:140px;height:140px;border-radius:34px"><div style="display:flex;gap:14px;align-items:flex-end;margin-top:20px"><img src="${uri('icon.webp')}" style="width:56px;height:56px;border-radius:14px"><img src="${uri('icon.webp')}" style="width:34px;height:34px;border-radius:9px"><img src="${uri('icon.webp')}" style="width:22px;height:22px;border-radius:6px"></div><p style="color:#b5b0c2;font-size:14px;margin-top:18px">A checked star with a tap signal, readable at sticker size.</p></div>
    </div>
  </div>
</section>

<!-- DECISIONS -->
<section data-label="Decisions">
  <div class="w"><div class="sh"><div class="k"><b>08</b> Design decisions</div><h2 class="two">Three calls, <em>and what each one costs.</em></h2></div>
    ${[['Tap a sticker, don’t scan a code', 'A tap works one-handed with no camera, and it feels closer to touching the chore itself.', 'Some older phones and a few cases block NFC, so every sticker has a manual Tap button as backup.'], ['A first name, no account', 'Housemates only need to know who tapped. Asking for more makes the first tap the hardest one.', 'No account means no sync across devices at first. A guest’s history stays on their phone.'], ['No leaderboards, ever', 'A ranking turns a shared home into a contest and punishes the person doing the invisible work.', 'Less to play with. The bet is that being noticed is a better reward than a score.']].map((d, i) => `<div class="dec rv"><div class="nn">0${i + 1}</div><h3>${d[0]}</h3><div><span class="k">Why</span><p>${d[1]}</p></div><div><span class="k">The trade-off</span><p>${d[2]}</p></div></div>`).join('')}
    <div style="border-top:1px solid var(--ink)"></div>
  </div>
</section>

<!-- NEXT -->
<section data-label="Next steps">
  <div class="w"><div class="sh"><div class="k"><b>09</b> Next steps</div><h2 class="two">Where it <em>goes next.</em></h2></div>
    ${[['Interview', '5 to 8 roommates about how chores are split today.', 'Starts with the last time a chore went undone, then moves to what felt fair.'], ['Paper prototype', 'Real stickers in a mock kitchen.', 'People tap, miss, and recover from mistakes while I watch.'], ['Tap placement', 'Where a sticker is easy to reach and where it is awkward.', 'Tests the trash lid, dishwasher door, caddy and fridge.'], ['After the novelty', 'Whether tapping continues, and whether visibility motivates or shames.', 'The diary study and the week-3 check carry this one.']].map((n, i) => `<div class="nx rv"><span class="nn">0${i + 1}</span><h3>${n[0]}</h3><div><p style="color:var(--ink)">${n[1]}</p><p style="margin-top:4px">${n[2]}</p></div></div>`).join('')}
    <div class="brief rv"><div class="pdf">PDF</div><div style="flex:1"><b style="font-size:22px;letter-spacing:-.03em">ChoreTap project brief</b><div class="sub" style="margin-top:3px;font-size:14px;color:var(--mute);font-weight:600">5 pages</div></div><div class="btn" style="padding:0 26px;height:48px">Download ${ic('arrow')}</div></div>
  </div>
</section>
<!-- PROTOTYPE -->
<section class="proto" data-label="Prototype">
  <div class="w"><div class="g">
    <div><div class="k" style="margin-bottom:24px;color:#8d8899"><b style="color:#fff">10</b> &nbsp; Prototype</div><h2 class="rv">A working prototype on the web.</h2><p class="rv">Each sticker opens a lightweight page, so a guest or a new roommate can tap without installing anything. I built it to test the flow on real phones. Try it on the right.</p><a class="btnl rv" href="https://rosly.org/choretap-app/" target="_blank">Open the live prototype ${ic('arrow')}</a></div>
    <div class="phone rv" style="background:#fff"><img class="full" src="${uri('landing.webp')}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"><iframe src="https://rosly.org/choretap-app/" style="opacity:0;transition:opacity .4s" onload="this.style.opacity=1" loading="lazy" title="ChoreTap prototype"></iframe></div>
  </div></div>
</section>

<footer class="pf-foot"><div class="pf-card"><span class="pf-blobs" aria-hidden="true"><b></b><b></b><b></b></span><div class="pf-glass"><p>Big ideas, made useful.</p><a class="pf-mail" href="mailto:roslytav@gmail.com">roslytav@gmail.com</a></div></div><nav class="pf-fnav"><a href="/">Home</a><a href="/play/">Play</a><a href="/about/">About me</a><a href="/files/RoslyTavarez_Resume.pdf">Resume</a><a href="mailto:roslytav@gmail.com">Contact</a></nav><div class="pf-base"><span>© 2026 Rosly Tavarez</span><a href="#top" onclick="window.scrollTo({top:0,behavior:'smooth'});return false">Back to top ↑</a></div></footer>
`;

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ChoreTap · Rosly Tavarez</title><meta name="description" content="Tap a sticker where the chore happens and everyone in the house sees it. A UX case study on a shared-household system that pairs NFC tags with a companion app."><meta property="og:title" content="ChoreTap · Rosly Tavarez"><meta property="og:image" content="../../assets/img/choretap/full/cover.png"><meta name="theme-color" content="#F3F5F7"><link rel="icon" href="../../assets/favicon.svg" type="image/svg+xml"><link rel="icon" href="../../assets/favicon.png" sizes="64x64" type="image/png"><style>${fontFace}\n${pageCss}\n${phoneCss}</style></head><body>${sprite}${body}<script>${client}</script></body></html>`;
fs.writeFileSync(process.env.DEPLOY ? '/tmp/ct/deploy.html' : '/tmp/ct/chore.html', html);
console.log('ok', (html.length / 1024).toFixed(0) + 'KB');
