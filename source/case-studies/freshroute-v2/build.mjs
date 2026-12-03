import fs from 'node:fs';
const DEPLOY = !!process.env.DEPLOY;
const R = DEPLOY ? '../../' : '/home/claude/repo/site/';
const META = JSON.parse(fs.readFileSync('/tmp/fr2/meta.json','utf8'));
const WH = (n) => { const m = META['freshroute/' + n]; return m ? `width="${m.w}" height="${m.h}"` : ''; };
const IMG = (n) => `${R}assets/img/freshroute/${n}.webp`;
const VID = `${R}assets/video/freshroute-walkthrough.mp4`;
const POSTER = `${R}assets/video/freshroute-walkthrough-poster.jpg`;
const HASVID = fs.existsSync('/home/claude/repo/site/assets/video/freshroute-walkthrough.mp4');
const AR = process.env.AR || '1.43';
const FONTS = `${R}assets/fonts/`;
const fontFace = `@font-face{font-family:"PJS";src:url(${FONTS}plus-jakarta-sans-latin-wght-normal.woff2) format("woff2");font-weight:200 800;font-display:swap}@font-face{font-family:Unbounded;src:url(${FONTS}unbounded-latin-400-normal.woff2) format("woff2");font-weight:400;font-display:swap}@font-face{font-family:"Schibsted Grotesk";src:url(${FONTS}schibsted-grotesk-latin-wght-normal.woff2) format("woff2");font-weight:400 900;font-display:swap}`;
const css = fs.readFileSync('/tmp/fr2/fr2.css', 'utf8');
const client = fs.readFileSync('/tmp/fr2/client.js', 'utf8');
const L = (p) => DEPLOY ? `../../${p}` : `/${p}`;
const head = (n, label, title, em, lead) => `<div class="sh"><div class="k rv"><b>${n}</b>${label}</div><h2 class="rv">${title} <em>${em}</em></h2>${lead ? `<p class="rv">${lead}</p>` : ''}</div>`;
const fig = (img, cap, cls = '') => `<figure><div class="fig ${cls} rv"><img src="${IMG(img)}" ${WH(img)} alt="${cap.replace(/<[^>]+>/g, '')}" loading="lazy"></div><figcaption>${cap}</figcaption></figure>`;
const D = (i) => `style="--d:${(i * 0.07).toFixed(2)}s"`;

/* competitor feature grid (deck slide 7) */
const COLS = ['Too Good To Go', 'HelloFresh', 'Plentiful', 'Misfits Market', 'FreshRoute'];
const ROWS = [
  ['Push or text notifications', [0, 1, 1, 1, 1]],
  ['Delivery tracking', [0, 1, 0, 1, 1]],
  ['Choose pickup or delivery time', [1, 1, 0, 1, 1]],
  ['Map of nearby locations', [0, 0, 1, 0, 1]],
  ['Digital check-in at pickup', [1, 0, 1, 0, 1]],
  ['Tools for partner organizations', [1, 0, 0, 0, 1]],
  ['Works without the app (SMS or link)', [0, 0, 0, 1, 1]],
];
const cnt = (ci) => ROWS.filter((r) => r[1][ci]).length;
const fa = `<div class="fgrid"><div class="fc lab"><div class="fh"></div>${ROWS.map((r) => `<div class="fr">${r[0]}</div>`).join('')}</div>${COLS.map((c, ci) => `<div class="fc ${ci === 4 ? 'me' : ''}"><div class="fh">${c}</div>${ROWS.map((r) => `<div class="fr">${r[1][ci] ? '<b class="dot"></b>' : ''}</div>`).join('')}</div>`).join('')}</div><div class="fleg"><span><b class="dot"></b> Offers it</span><span>Most any one app covers: <strong style="color:var(--ink)">${Math.max(...[0, 1, 2, 3].map(cnt))} of ${ROWS.length}</strong></span><span class="fn">Tracking exists, but only for a shopper waiting on a meal kit. <strong>No tool tracks food into a pantry.</strong></span></div>`;

/* journey map (deck slide 12): higher = better */
const J = [['Check supply', 'Portal only takes orders on certain days', 2, 'or'], ['Contact supplier', 'Listings don’t say what or how much', 3.3, 'em'], ['Schedule pickup', 'Finding a cleared driver who is free', 3.8, 'em'], ['Pick up and transport', 'No cooling, so food arrives damaged or warm', 1.5, 'bad'], ['Organize and log', 'Weighing and logging by hand, for hours', 0.8, 'bad'], ['Distribute', 'Hard to connect back to ordering', 2.4, 'or']];
const col = { or: '#ffb547', em: '#b4eb69', bad: '#ff8a73' };
const jw = 1200, jh = 230, px = (i) => 100 + i * 200, py = (v) => 200 - v * 44;
const jsvg = `<svg viewBox="0 0 ${jw} ${jh}" role="img" aria-label="Journey map line: highest at scheduling, lowest at transport and logging"><line x1="0" x2="${jw}" y1="${py(2.3)}" y2="${py(2.3)}" stroke="rgba(255,255,255,.08)" stroke-dasharray="4 6"/><polyline fill="none" stroke="rgba(255,255,255,.55)" stroke-width="2.5" points="${J.map((j, i) => `${px(i)},${py(j[2])}`).join(' ')}"/>${J.map((j, i) => `<circle cx="${px(i)}" cy="${py(j[2])}" r="13" fill="${col[j[3]]}"/>`).join('')}</svg>`;
const jm = `<div class="panel jm rv"><div class="k">Journey map · a pantry manager’s week</div><div class="jsteps" style="margin-top:22px">${J.map((j, i) => `<div>${i + 1}. ${j[0]}</div>`).join('')}</div>${jsvg}<div class="jpain">${J.map((j) => `<p>${j[1]}</p>`).join('')}</div><ul class="jmob">${J.map((j, i) => `<li><i style="background:${col[j[3]]}"></i><div><b>${i + 1}. ${j[0]}</b>${j[1]}</div></li>`).join('')}</ul><div class="jlow"><b>Lowest points:</b> transport and logging, where food is out of sight and staff time disappears. That is where FreshRoute focuses.</div></div>`;

/* hi-fi scrolly: wireframe inset + final screen */
const STEPS = [
  { img: 'd-after-1', wf: 'd-before-1', flow: 'Driver flow', n: '01 · Pickups and map', t: 'Every pickup, before the van leaves.', p: 'Poncho told us he can’t see a pickup until he gets there. Now each store lists what it usually donates and when it is open.', notes: [['Open windows up front', 'Each store shows its pickup window and whether it is open now.'], ['A key on the map', 'Store pins and their status share one legend, so nothing reads like an app logo.']] },
  { img: 'd-after-2', wf: 'd-before-2', flow: 'Driver flow', n: '02 · Store detail', t: 'What and how much, by storage type.', p: 'Listings that skip quantities were a pain point on the journey map. The store page lists items, weight and whether they need the fridge.', notes: [['Quantities and storage', 'Each line says how much and how it has to be stored.'], ['One tap to add', 'Adding a store to the run keeps the driver in one flow.']] },
  { img: 'd-after-3', wf: 'd-before-3', flow: 'Driver flow', n: '03 · Navigation', t: 'One leg at a time.', p: 'Gamification was cut in the design studio because it distracted drivers. The driving view shows the next turn, the ETA ring and nothing else.', notes: [['The next turn only', 'Navigation shows one leg, which the heuristic review counted as a strength.'], ['Recording on the road', 'The front camera records the run, so a solo pickup still leaves a record.']] },
  { img: 'd-after-4', wf: 'd-before-4', flow: 'Driver flow', n: '04 · Drive report', t: 'Proof the food stayed cold.', p: 'Cody can’t accept cold food without knowing how long it was out. The report shows time out of the fridge, stops and whether the truck stayed on schedule.', notes: [['Cold timer', 'Minutes out of the fridge are counted from pickup.'], ['Markers on the footage', 'Hard brakes, stops and gaps are marked on the drive video.']] },
  { img: 'p-after-1', wf: 'p-before-1', flow: 'Pantry flow', n: '05 · Incoming', t: 'The truck, against the delivery window.', p: 'Pantries wait out the whole standing window before a truck counts as late. Incoming shows each order live, with a heads-up 15 minutes out.', notes: [['Live ETA ring', 'On time, slipping or late, each with its own color and words.'], ['“Updated 8:16”', 'A timestamp says how fresh the location is.']] },
  { img: 'p-after-2', wf: 'p-before-2', flow: 'Pantry flow', n: '06 · Run, live', t: 'Watch a volunteer run as it happens.', p: 'For pickups from stores, the coordinator sees the driver, the stops and the recording without calling anyone.', notes: [['Stops and status', 'Each store on the run shows when it was picked up.'], ['Footage in context', 'The live feed sits next to the route.']] },
  { img: 'p-after-3', wf: 'p-before-3', flow: 'Pantry flow', n: '07 · Report review', t: 'What happened, in one sentence.', p: 'The schedule chart used to read “Promise vs forecast.” After review it asks “Did the truck stay on schedule?” and gives the cause in a sentence.', notes: [['Plain-language chart', 'Named in the heuristic review as what works for “match with the real world.”'], ['Counts that match', 'Items counted at pickup are checked against drop-off.']] },
];

const H = [
  ['Visibility of system status', 2, 'Live ETA, heads-up, “Updated 8:16”'],
  ['Match with the real world', 1, 'Plain-language schedule chart'],
  ['User control and freedom', 3, 'Remove order, switch person'],
  ['Consistency and standards', 1, 'One status vocabulary, one ring'],
  ['Error prevention', 2, 'Temperature and signer required'],
  ['Recognition over recall', 2, 'Map keys on every map'],
  ['Flexibility and efficiency', 1, 'One-tap call-ahead, defaults'],
  ['Aesthetic, minimalist design', 2, 'Navigation shows one leg only'],
  ['Recover from errors', 1, 'Location errors name the fix'],
  ['Help and documentation', 2, 'Helper text, map keys'],
];
const sevC = { 1: '#8e949e', 2: '#ffb547', 3: '#ff8a73' };

const body = `
<header class="pf-head"><a class="pf-mark" href="${L('')}">Rosly Tavarez</a><nav class="chapters" id="chapters" aria-label="Case study steps"></nav><nav class="pf-nav" aria-label="Primary"><a href="${L('#work')}" aria-current="page">Work</a><a href="${L('play/')}">Play</a><a href="${L('about/')}">About</a><a href="${L('files/RoslyTavarez_Resume.pdf')}">Résumé</a><a href="mailto:roslytav@gmail.com">Contact</a></nav></header>

<section class="hero2" data-label="Overview"><div class="ghost" data-px=".05">FreshRoute</div><div class="w" style="position:relative">
  <h1 class="rv">Know when the <em>food gets here.</em></h1>
  <p class="sub rv" style="--d:.1s">Live delivery tracking, receiving and cold-chain proof for food pantries. A working iPad web app, designed and reviewed by a team of four.</p>
  <div class="tabwrap rv" style="--d:.2s">
    <div class="tablet" data-px="-.03"><div class="tscreen" style="--ar:${AR}">
      <video id="hv" autoplay muted loop playsinline preload="auto" poster="${POSTER}"${HASVID ? ` src="${VID}"` : ""} aria-label="FreshRoute walkthrough on iPad"></video>
      ${HASVID ? "" : "<!--"}<div class="vctl"><button type="button" id="vplay" aria-label="Pause video">Pause</button><button type="button" id="vsnd" aria-label="Turn sound on">Sound on</button></div>${HASVID ? "" : "-->"}
    </div></div>
    <div class="toast2 t1" data-px=".09"><small>Heads-up · 15 min out</small>Bring the pallet blanket for the cold lines.</div>
    <div class="toast2 warn t2" data-px=".14"><small>Receiving · line 6</small>1 case of apples crushed. Credit request started.</div>
  </div>
  <div class="hmeta2 rv"><div><span>Project</span><b>FreshRoute, food redistribution</b></div><div><span>My role</span><b>Project coordinator, team of four</b></div><div><span>Team</span><b>Maroon Moose</b></div><div><span>Timeline</span><b>Fall 2026</b></div><div><span>Shipped</span><b>Working iPad web app</b></div></div>
</div></section>

<section class="state" data-label="Overview"><div class="w">
  <div class="k rv"><b>01</b>Overview</div>
  <h2 class="big wdwrap">One in five Texans faced hunger in 2026, the highest rate in the country. The food exists. It gets lost between a warehouse and a pantry door, where nobody can see the truck, the cold lines or what arrived.</h2>
  <div class="two">
    <div><p class="rv" style="font-size:20px;color:var(--ink);max-width:560px">FreshRoute gives a pantry coordinator a live arrival time for every delivery, a line-by-line check-in at the door, and a record of how long cold food was out of the fridge. It sits on top of the process pantries already follow: the food bank portal, the delivery window and the receiving steps all stay.</p>
    <p class="src rv">6.06 million Texans, a 19.4% food insecurity rate. In Dallas-Fort Worth, 1 in 4 children are food insecure. Tarrant Area Food Bank and North Texas Food Bank, July 2026 (Feeding America, Map the Meal Gap).</p></div>
    <div class="goals">
      <div class="goal rv"><i>1</i><div><b>Find where time, food and trust get lost</b><p>Follow food from a parent food bank and local stores into a pantry.</p></div></div>
      <div class="goal rv" ${D(1)}><i>2</i><div><b>Fit the existing workflow</b><p>No new process to learn. FreshRoute makes the current one visible.</p></div></div>
      <div class="goal rv" ${D(2)}><i>✓</i><div><b>Where it stands</b><p>Research, design and an expert heuristic review are done. User testing with pantry staff is next.</p></div></div>
    </div>
  </div>
</div></section>

<section data-label="Overview"><div class="w">
  ${head('02', 'Approach', 'Research, design,', 'then test.', 'We set the metrics before the methods: weekly visits, pounds ordered, delivery windows and time out of the fridge.')}
  <div class="rdu">
    <div class="bc rv"><div class="L">R</div><h3>Research</h3><ul><li>Interview and contextual inquiry</li><li>Competitive feature analysis</li><li>Heuristic audit of Careit</li><li>Desk research on food bank rules</li></ul></div>
    <div class="bc rv" ${D(1)}><div class="L">D</div><h3>Design</h3><ul><li>Need statements and big ideas</li><li>Design studio and prioritization</li><li>Wireframes to a working iPad prototype</li></ul></div>
    <div class="bc rv" ${D(2)}><div class="L">U</div><h3>Usability</h3><ul><li>Heuristic evaluation (Nielsen’s 10) of the live prototype</li><li>Fixes in the same review cycle</li><li>User testing with pantry staff, planned next</li></ul></div>
  </div>
</div></section>

<section data-label="Research"><div class="w">
  ${head('03', 'Research', 'We learned the workflow', 'where it happens.', 'Most of what we know came from two people who move the food: a pantry coordinator at UNT and a driver at the regional food bank.')}
  <div class="meth">
    <div class="rv"><b>Contextual inquiry and interview</b><span>Cody Kimpton, Diamond Eagle Basic Needs Hub at UNT, at the Hub</span></div>
    <div class="rv"><b>Food bank interview</b><span>Poncho, manager and driver at Tarrant Area Food Bank</span></div>
    <div class="rv"><b>Competitive feature analysis</b><span>Too Good To Go, HelloFresh, Plentiful, Misfits Market</span></div>
    <div class="rv"><b>Heuristic and perspective audits</b><span>Careit, the donation platform pantries use today: 40 findings</span></div>
    <div class="rv"><b>Desk research</b><span>How Tarrant Area and North Texas Food Banks supply their pantries</span></div>
  </div>
  <div class="figpair">${fig('storeroom', 'The Hub’s storeroom during the contextual inquiry.', 'dk')}${fig('portal', 'The food bank ordering portal Cody orders from every week.', 'dk')}</div>
  <div class="bento" style="margin-top:50px">
    <div class="bc stat rv" style="grid-column:span 4"><div class="n">73.9M</div><p>tons of surplus food in the US in 2023, worth $382 billion</p></div>
    <div class="bc stat rv" style="grid-column:span 4;--v:.02" ${D(1)}><div class="n">~2%</div><div><p>of surplus food gets donated. Most is wasted before it reaches a pantry.</p><div class="meter"><u></u></div></div></div>
    <div class="bc stat rv" style="grid-column:span 4" ${D(2)}><div class="n">560+</div><p>partner pantries and agencies supplied by Tarrant Area Food Bank across 13 counties, including Denton</p></div>
  </div>
  <p class="src rv">ReFED, U.S. Food Waste Report 2025. Tarrant Area Food Bank, tafb.org.</p>
  <div class="panel rv" style="margin-top:40px"><div class="k">How a pantry gets food from its parent food bank</div><h3 style="font-size:clamp(24px,2.6vw,36px);margin-top:12px;max-width:760px">Three rules shape every delivery. FreshRoute had to work inside all of them.</h3>
    <div class="rules"><div class="bc"><div class="n">3 days</div><p>Orders go in the online portal 3 business days ahead. Once released, nothing can change.</p></div><div class="bc"><div class="n">1 window</div><p>The truck arrives in a standing delivery window. The pantry waits out the whole window before it counts as late.</p></div><div class="bc"><div class="n">3 days</div><p>Volunteers check the invoice and sign before the driver leaves. Credits must be claimed within 3 business days.</p></div></div>
    <p class="src">North Texas Food Bank, Agency Partner Guidebook 2023.</p></div>
</div></section>

<section data-label="Research"><div class="w">
  ${head('04', 'Competitors', 'Tracking exists,', 'just not for pantries.', 'Each teammate inspected one app in October 2026. I took Too Good To Go. The FreshRoute column is our design, not a fifth audit.')}
  <div class="panel rv"><div class="k">Feature comparison · four products, seven capabilities</div>${fa}</div>
  <div class="heard" style="margin-top:16px">
    <div class="bc rv"><b>Check-in works when it is one tap</b><p>Too Good To Go and Plentiful both check people in with a single scan or tap. We kept receiving to one tap per line.</p></div>
    <div class="bc rv" ${D(1)}><b>Careit stops at delivery</b><p>Our audit of Careit, the tool pantries use today, found 40 issues. It lists no quantities or storage needs and has nothing after the drop-off.</p></div>
  </div>
</div></section>

<section data-label="People"><div class="w">
  ${head('05', 'Stakeholders', 'Who touches', 'a delivery.', 'Five groups handle the food before it reaches a family. We designed for the coordinator, and made sure the app was useful to everyone they depend on.')}
  <div class="stk rv">
    <div class="node" style="grid-column:1;grid-row:1">Tarrant Area Food Bank<small>Poncho: truck and deliveries</small></div>
    <div class="node" style="grid-column:3;grid-row:1">Volunteer drivers<small>Pickup runs to stores</small></div>
    <div class="node core" style="grid-column:2;grid-row:2">Pantry coordinator<small>Primary user</small></div>
    <div class="node" style="grid-column:1;grid-row:3">Households<small>About 600 visits a week</small></div>
    <div class="node" style="grid-column:3;grid-row:2">Grocery stores<small>Donate surplus</small></div>
    <div class="node anti" style="grid-column:3;grid-row:3">Anti-persona<small>Shrinkage risk</small></div>
  </div>
  <ul class="stknotes"><li class="rv">The coordinator decides whether a tool gets adopted, and gains the most from it.</li><li class="rv">Volunteer drivers are the ones being recorded, so the app has to help them too.</li><li class="rv">Stores only need an arrival time and a “ready” button, with no account.</li><li class="rv">The food bank’s partner services receive the receipts and credit requests.</li></ul>
</div></section>

<section data-label="People"><div class="w">
  ${head('06', 'Persona and anti-persona', 'One person to help,', 'one gap to close.')}
  <div class="pers two2">
    <div class="pc rv"><div class="pav" style="background:linear-gradient(135deg,#d9f5a8,#b4eb69)">M</div><div class="pn">Maya</div><div class="pr">Persona · food pantry coordinator</div><p>Runs a pantry with about 600 household visits a week, one other staff member and rotating volunteers. Orders 3,000 to 6,000 lb a week from the regional food bank portal.</p><div class="pq">“You could be sending an important email and then it’s like, oh, the truck’s here.”</div><ul class="drv"><li><b>Pain:</b> donations arrive with little warning, and she can’t accept perishables if nobody knows how long they were out.</li><li><b>Design drivers:</b> warn before the truck arrives, time cold food from pickup, show quantities and storage up front.</li></ul></div>
    <div class="pc anti rv" ${D(1)}><div class="pav">M</div><div class="pn">Max</div><div class="pr">Anti-persona · the food scammer</div><p>A trusted volunteer who takes poorly tracked food and resells it online. We designed against him to close the gaps that make shrinkage easy, without treating volunteers as suspects.</p><div class="pq">“They’ll be alright, they already have enough stock.”</div><ul class="drv"><li><b>Solo pickups:</b> the front camera records the driver, and counts at pickup must match drop-off.</li><li><b>Untracked handoffs:</b> every receipt records who signed and what was short or damaged.</li><li><b>No timeline:</b> hard-brake, stop and gap markers on the drive video show what happened when.</li></ul></div>
  </div>
  <div class="words">
    <div class="rv"><i>01</i><q>Every Thursday, we get a truck from Tarrant Area Food Bank … I kind of call them our big mama food bank.</q><div class="ww"><b>Wants</b>To plan the day around a delivery he can’t see coming</div></div>
    <div class="rv"><i>02</i><q>Unless they’re actively timing when they took it out of the fridge, we don’t know how long it’s been out … we can’t accept it.</q><div class="ww"><b>Wants</b>Proof that cold food stayed cold</div></div>
    <div class="rv"><i>03</i><q>It’s mostly just having the time for someone to go and pick up. Time slash staffing.</q><div class="ww"><b>Wants</b>Pickups that fit the staff he has</div></div>
    <div class="rv"><i>04</i><q>He can’t see a pickup before he gets there, and with blankets as his only cold storage, how far he can drive is limited.</q><div class="ww"><b>Wants</b>To see each pickup, and how long it can stay cold, before he leaves</div></div>
  </div>
  <p class="src rv">1 to 3: Cody Kimpton, Diamond Eagle Basic Needs Hub (UNT), lightly edited. 4: Poncho, Tarrant Area Food Bank, paraphrased from our interview notes.</p>
  <div style="margin-top:60px">${jm}</div>
</div></section>

<section data-label="Design"><div class="w">
  ${head('07', 'Needs and priorities', 'Two needs,', 'three things to build.')}
  <div class="heard">
    <div class="bc rv"><b>Need 1 · Monitor deliveries</b><p>Food bank managers need a way to monitor deliveries so they can predict turnaround time, prepare, and make sure donations arrive reliably.</p></div>
    <div class="bc rv" ${D(1)}><b>Need 2 · Simplify inventory</b><p>They need to always know what is on hand, sorted by category and expiration date, so it goes out before it spoils.</p></div>
  </div>
  <div class="figpair">${fig('needs', 'Big ideas for need 1: notifications and Handy Footage.')}${fig('prio', 'Our prioritization matrix: impact against feasibility.')}</div>
  <div class="rows">
    <div class="rv"><i>01</i><h3>Live arrival time for every delivery</h3><p>The no-brainer. Notifications won on both impact and feasibility.</p></div>
    <div class="rv"><i>02</i><h3>Check-in at the door, with credits</h3><p>Receive line by line, then claim anything short or damaged.</p></div>
    <div class="rv"><i>03</i><h3>Cold-chain and drive record</h3><p>Handy Footage became recording with motion markers and a cold timer.</p></div>
  </div>
</div></section>

<section data-label="Design"><div class="w">
  ${head('08', 'Design studio', 'Sketch, vote,', 'combine.', 'Everyone sketched alone, then we dot-voted, grouped the sketches into three main ideas and worked the winner.')}
  <div class="figpair">${fig('studio-1', 'Individual sketches and dot votes.')}${fig('studio-2', 'Grouping sketches into three main ideas.')}</div>
  <div class="votes rv"><span>Color creates urgency</span><span>User input feeds store descriptions</span><span>Multiple destinations</span><span>Useful metrics</span><span class="cut">Gamification</span></div>
  <p class="src rv">Top votes. Gamification was cut by vote because it distracted and stressed drivers.</p>
  <div class="cvp">
    <div class="bc rv"><h4>Who</h4><p>Food bank managers, and the drivers and store managers they depend on.</p></div>
    <div class="bc rv" ${D(1)}><h4>What</h4><p>Real-time transit with live feedback. Alert the store before the driver arrives. Keep food secure on rough roads.</p></div>
    <div class="bc rv" ${D(2)}><h4>Wow</h4><p>Food arrives in the same state it was picked up, and a bad actor gets caught by the record, not by suspicion.</p></div>
  </div>
  <p class="src rv">Our value proposition, “Safe Transport,” as a who, what, wow board.</p>
</div></section>

<section data-label="Design"><div class="w">
  ${head('09', 'Wireframes to app', 'Two flows,', 'gray first.', 'We wireframed the driver flow (14 screens, from finding food to the drive report) and the manager flow (7 screens, from knowing what is coming to checking what happened) in grayscale, then inspected them against the persona and heuristics before adding any visual style.')}
  ${fig('wireflows', 'Mid-fidelity flows, annotated. Driver flow on top, manager flow below.')}
  <div class="scrolly" style="margin-top:40px">
    <div class="steps">${STEPS.map((s) => `<div class="st"><div class="n">${s.n}<span class="flowtag">${s.flow}</span></div><h3>${s.t}</h3><p>${s.p}</p><ol>${s.notes.map((n, i) => `<li><i>${i + 1}</i><div><b>${n[0]}</b><span>${n[1]}</span></div></li>`).join('')}</ol></div>`).join('')}</div>
    <div class="stage ipad"><div class="glow"></div><div class="dev"><div class="bar"><i></i><i></i><i></i><span>freshroute.pages.dev</span></div><div class="scr">${STEPS.map((s) => `<div class="layer"><img src="${IMG(s.img)}" alt="${s.n.split('· ')[1]}, final screen"><div class="wf"><span>WIREFRAME</span><img src="${IMG(s.wf)}" alt=""></div></div>`).join('')}</div></div><div class="ctr"></div><div class="live"><i></i>LIVE PROTOTYPE</div><div class="sbar">${STEPS.map(() => "<b></b>").join("")}</div></div>
  </div>
</div></section>

<section data-label="Usability"><div class="w">
  ${head('10', 'Prototype', 'A Thursday delivery,', 'end to end.', 'We built FreshRoute as a working iPad web app that installs to the home screen, and walked one real scenario through it.')}
  <div class="scen">
    <ol class="tl rv">
      <li><i>1</i><b>Order</b>Cody adds this week’s Tarrant Area Food Bank order from his portal confirmation.</li>
      <li><i>2</i><b>In transit</b>The truck leaves the Fort Worth warehouse. Cody sees it live, against his delivery window.</li>
      <li><i>3</i><b>15 minutes out</b>The iPad gives a heads-up: bring the pallet blanket for the cold lines.</li>
      <li><i>4</i><b>At the door</b>A volunteer checks each line. One case of apples arrived crushed.</li>
      <li><i>5</i><b>Credit</b>FreshRoute turns it into a credit request, due within 3 business days.</li>
    </ol>
    ${fig('hero-incoming', 'The heads-up, 15 minutes before the truck arrives.', 'dk')}
  </div>
  <div class="demo">
    ${fig('demo', 'Sam’s first pickup run, a volunteer driver on FreshRoute.', 'dk')}
    <div class="bc rv"><div class="k">Try it</div><h3 style="font-size:26px;margin-top:10px">freshroute.pages.dev</h3><ul><li>Pantry adds an order</li><li>Food bank truck goes live</li><li>Heads-up 15 min out</li><li>Receive line by line</li><li>Credit request</li><li>Volunteer pickup run with recording</li></ul><a class="btnl" href="https://freshroute.pages.dev" target="_blank" rel="noopener">Open the prototype ↗</a><p class="src">Built for iPad. Works in any browser.</p></div>
  </div>
</div></section>

<section data-label="Usability"><div class="w">
  ${head('11', 'Heuristic evaluation', 'Scoring our own app', 'against Nielsen’s 10.', 'Before testing with real users, we ran an expert review of the live app on iPad across all three flows, rating the worst issue under each heuristic from 0 to 4.')}
  <div class="score">
    <div class="stbl rv"><div class="r h"><span>#</span><span>Heuristic</span><span>Worst</span><span>What works</span></div>${H.map((h, i) => `<div class="r"><span>${i + 1}</span><b>${h[0]}</b><span class="sev" data-s="${h[1]}">${h[1]}</span><em>${h[2]}</em></div>`).join('')}</div>
    <div class="sevk rv" ${D(1)}><div class="bc"><div class="k">Severity 0 to 4</div>${[[3, 'Major'], [2, 'Minor'], [1, 'Cosmetic']].map((s) => `<div class="row"><i style="background:${sevC[s[0]]}">${s[0]}</i>${s[1]}</div>`).join('')}<p>No catastrophes. One major issue, six minor, four cosmetic.</p><small>Expert review of the live app on iPad, all three flows.</small></div></div>
  </div>
</div></section>

<section data-label="Usability"><div class="w">
  ${head('12', 'Key findings', 'What to', 'fix first.')}
  <div class="find">
    <div class="bc rv"><img src="${IMG('f-receipt')}" ${WH('f-receipt')} alt="Receiving screen" loading="lazy"><div class="tx"><span class="sv"><i style="background:${sevC[3]}">3</i>Major</span><h3>A signed receipt is final</h3><p>Mark the wrong line and the credit request is wrong, with no way back.</p><div class="fx"><b>Fix:</b> editable until the credit is sent.</div></div></div>
    <div class="bc rv" ${D(1)}><img src="${IMG('f-arrive')}" ${WH('f-arrive')} alt="Driver navigation screen" loading="lazy"><div class="tx"><span class="sv"><i style="background:${sevC[2]}">2</i>Minor</span><h3>The truck can “finish” before the pantry signs</h3><p>“I’m at the pantry” shows from 39 miles away.</p><div class="fx"><b>Fix:</b> show it only on arrival, and wait for the signature.</div></div></div>
    <div class="bc rv" ${D(2)}><img src="${IMG('f-invoice')}" ${WH('f-invoice')} alt="Add a delivery screen" loading="lazy"><div class="tx"><span class="sv"><i style="background:${sevC[2]}">2</i>Minor</span><h3>Invoice entry depends on syntax</h3><p>Volunteers must remember to type “(frozen)”.</p><div class="fx"><b>Fix:</b> a storage picker per line, or import from the portal.</div></div></div>
  </div>
  <div class="sh" style="padding:90px 0 10px"><div class="k rv"><b>13</b>Before and after</div><h2 class="rv" style="font-size:clamp(32px,3.6vw,52px)">Fixed during <em>this review cycle.</em></h2></div>
  <div class="ba">
    <div class="bc rv"><h3>Maps explain themselves</h3><p>Before: pins with no key, and “FB” and “P” badges that read like app logos. After: a key on every map, with house and warehouse pins.</p><div class="bapair"><figure><img src="${IMG('map-before')}" ${WH('map-before')} alt="Map before" loading="lazy"><span>BEFORE</span></figure><b>→</b><figure class="af"><img src="${IMG('map-after')}" ${WH('map-after')} alt="Map after" loading="lazy"><span>AFTER</span></figure></div></div>
    <div class="bc rv" ${D(1)}><h3>The chart tells you why</h3><p>Before: “Promise vs forecast,” a line nobody could read. After: “Did the truck stay on schedule?” with the cause in a sentence.</p><div class="bapair"><figure><img src="${IMG('chart-before')}" ${WH('chart-before')} alt="Chart before" loading="lazy"><span>BEFORE</span></figure><b>→</b><figure class="af"><img src="${IMG('chart-after')}" ${WH('chart-after')} alt="Chart after" loading="lazy"><span>AFTER</span></figure></div></div>
  </div>
</div></section>

<section data-label="Next"><div class="w">
  ${head('14', 'Next steps', 'Where FreshRoute', 'goes from here.')}
  <div class="honest">
    <div class="bc rv"><h3>Testimonials come after testing</h3><p>We haven’t run user testing yet, so this page has no quotes about the app. When we test with Cody and his volunteers, this section will carry a direct quote and how many stakeholders would use FreshRoute.</p></div>
    <div class="bc rv" ${D(1)}><h3>Who we’ll test with</h3><ul><li>Pantry coordinator</li><li>Two volunteer drivers</li><li>Food bank partner services</li><li>A grocery store manager</li></ul></div>
  </div>
  <div class="nx" style="margin-top:16px">
    <div class="bc rv"><div class="n">01</div><h3>Test it</h3><p>User testing with Cody, his volunteers and a store manager.</p></div>
    <div class="bc rv" ${D(1)}><div class="n">02</div><h3>Connect it</h3><p>Read orders from the food bank’s portal, and track the truck through their fleet system.</p></div>
    <div class="bc rv" ${D(2)}><div class="n">03</div><h3>Make it real</h3><p>Accounts and permissions, so a pantry can run it day to day.</p></div>
  </div>
  <div class="panel rv" style="margin-top:16px"><div class="quote" style="font-size:clamp(22px,2.4vw,34px)">We will call it a success if pantries wait less at the dock, prep deliveries before the truck arrives, and lose less food in the handoff.</div></div>
  <div class="team rv"><div class="me">Rosly Tavarez<small>Project coordinator</small></div><div>Anaya Smith<small>Research</small></div><div>Stevie McLane<small>Design</small></div><div>Alyssa Cuarenta<small>Usability</small></div></div>
</div></section>

<footer class="pf-foot"><div class="pf-card"><span class="pf-blobs" aria-hidden="true"><b></b><b></b><b></b></span><div class="pf-glass"><p>Big ideas, made useful.</p><a class="pf-mail" href="mailto:roslytav@gmail.com">roslytav@gmail.com</a></div></div><nav class="pf-fnav"><a href="${L('')}">Home</a><a href="${L('play/')}">Play</a><a href="${L('about/')}">About me</a><a href="${L('files/RoslyTavarez_Resume.pdf')}">Resume</a><a href="mailto:roslytav@gmail.com">Contact</a></nav><div class="pf-base"><span>© 2026 Rosly Tavarez</span><a href="#top" onclick="window.scrollTo({top:0,behavior:'smooth'});return false">Back to top ↑</a></div></footer>`;

const desc = 'FreshRoute: live delivery tracking, receiving and cold-chain proof for food pantries. A team UX case study by Rosly Tavarez.';
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>FreshRoute · Rosly Tavarez</title><meta name="description" content="${desc}"><meta property="og:title" content="FreshRoute · Rosly Tavarez"><meta property="og:description" content="${desc}"><meta property="og:image" content="${DEPLOY ? '../../assets/img/freshroute/full/cover.jpg' : ''}"><meta name="theme-color" content="#0d0e11"><link rel="icon" href="${R}assets/favicon.svg" type="image/svg+xml"><style>${fontFace}\n${css}</style></head><body id="top">${body}<script>${client}</script></body></html>`;
const out = DEPLOY ? '/tmp/fr2/deploy.html' : '/tmp/fr2/freshroute.html';
fs.writeFileSync(out, html);
console.log('ok', out, (html.length / 1024).toFixed(0) + 'KB', 'emdash', (html.match(/[—–]/g) || []).length);
