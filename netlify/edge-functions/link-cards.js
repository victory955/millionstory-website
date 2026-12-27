// Link cards (rich share previews).
// When a feature or article link is shared (WhatsApp, iMessage, Facebook, LinkedIn, X, Slack...),
// the platform reads the page's <meta property="og:*"> tags to build the preview card. The site is a
// single-page app, so every URL would otherwise return the same generic tags. This edge function
// swaps in the title, description and card image of the specific feature or article being shared.
// It only touches og:*, twitter:* and canonical tags, never <title> or the page description.
// Card images live in /og (feature-<slug>.jpg, article-<slug>.jpg, default.jpg).

const SITE = "https://millionstory.com";

// slug -> [title, description]
const FEATURES = {
 "robert-r-heath-growing-up-army": [
  "He Was Told He Wasn’t “College Material.” Decades Later, He Uncovered His Father’s Silent WWII Past and Preserved a Nine-Sibling Army Odyssey",
  "For Robert R. Heath, known in his family as “Brat #3,” home was a suitcase, eight siblings, and a new continent every few years."
 ],
 "a-nobody-london-doesnt-believe-in-superheroes": [
  "Why an Anonymous London Author Refuses to Put His Name on His Book—And Why It Will Make You Rethink Every Stranger You Pass",
  "The author of London Doesn’t Believe in Superheroes hides behind the name A. Nobody to ask what happens when ordinary people do the right thing without wanting credit."
 ],
 "bill-yarborough-memories-of-mk-ultra": [
  "Why a Retired Financial Executive Wrote a CIA Thriller to Unlock His Own Buried Childhood—And Healed His Family in the Process",
  "Bill Yarborough spent decades haunted by fears he couldn’t explain. Writing a Cold War thriller unlocked the buried memories behind them."
 ],
 "jeannie-roberts-cherishing-him": [
  "What Happens When the ‘Strong One’ Finally Drops His Guard? A Story About a Guarded Protector, a Forensic Nurse, and a Christmas That Changes Everything",
  "What happens when the person who spent his entire life saving everyone else finally needs someone to save him?"
 ],
 "michelle-scoville-picturing-grief": [
  "When Words Fail After Loss: How One Widow Turned Unspeakable Grief Into a Visual Lifeline",
  "After losing her husband of forty years, a lifelong communicator found that words no longer fit—so she turned to images."
 ],
 "dewey-reynolds-stuart-duffelmeyer-and-the-masters-of-plagues": [
  "He Was Bullied So Relentlessly as a Child He Forgot His Own Name—Decades Later, He Wrote a Fantasy Novel to Settle the Score With Empathy",
  "Dewey B. Reynolds turned childhood cruelty into a fantasy novel about restraint, karma, and the quietest kid in the room."
 ],
 "monde-qhobosheane-spades": [
  "From the Boardroom to the Kitchen Table: What a Game of Spades Taught a CEO About Marriage, Leadership and Faith",
  "Teaching his wife to play Spades exposed a blind spot no boardroom ever had—and became a 68-page book about trust, listening, and leading with humility."
 ],
 "kelli-christina-in-good-faith": [
  "She Was Told to Lie to a Judge to Keep Her $100K. Instead, She Lost Everything and Wrote In Good Faith",
  "Kelli Christina refused to perjure herself, lost her income and her home, and turned an eight-year legal war into a book about integrity."
 ],
 "natasha-l-black": [
  "The Architecture of Surrender: How Natasha L. Black Reimagines Power in Dark Romance",
  "In contemporary romance fiction, few subgenres spark as much curiosity, or fierce devotion, as mafia romance."
 ],
 "hayley-fleming": [
  "Beyond the Pages: Hayley Fleming on Love, Intimacy, and the Courage to Feel Whole",
  "In her debut novel, Thighs Wide Shut, Hayley Fleming explores a side of romance rarely discussed in fiction."
 ],
 "katherine-garbera": [
  "Holiday Chaos, Fake Vows, and the Daily Ritual of Romance: Inside Katherine Garbera’s The Naughty List Agreement",
  "For most readers, holiday romance promises instant magic: twinkling lights, hot cocoa, and effortless cheer."
 ],
 "lyra-parish": [
  "Off the Script: How Lyra Parish Turns Fake Dating into Real Vulnerability",
  "In holiday romance, escapism often begins with a familiar fantasy: snow-dusted streets, glowing fireplaces, and effortless chemistry."
 ],
 "sam-taylor": [
  "The Weight of the Unsaid: How Sam Taylor Brought Hubert Mingarelli’s A Meal in Winter into English",
  "When literature confronts the Holocaust, it often reaches for monumental scale to match the enormity of history."
 ],
 "louise-mayberry": [
  "The Cost of Comfort: How Louise Mayberry Brings Conscience and Radical History to Romance",
  "Traditional Regency and historical romance often treats wealth as effortless glamour: grand estates and endless leisure floating comfortably above the machinery that funds them."
 ],
 "bill-byrnes": [
  "The Peril of Proof: How Bill Byrnes Turns Ancient Scripture into a Modern Thriller",
  "Religious thrillers often rely on secret societies and breathless chases, yet the strongest entries in the genre draw their real voltage from a quieter question: what happens when an…"
 ],
 "jean-fullerton": [
  "Candlelight in the Blackout: How Jean Fullerton Turns Wartime Endurance into Festive Grace",
  "By December 1943, the early adrenaline of the London Blitz had faded into grinding exhaustion. Four years of rationing, blackout curtains, and nightly air raids left little room for…"
 ],
 "fulton-j-sheen": [
  "The Cross at the Center of History: How Fulton J. Sheen’s Life of Christ Speaks to Modern Restlessness",
  "Biographies of Jesus often split into two camps: detached historical reconstructions that strip away mystery, or devotional retellings that float above history altogether."
 ],
 "catherine-cowles": [
  "The Architecture of Safety: How Catherine Cowles Turns Trauma and Fame into Small-Town Sanctuary",
  "Romantic suspense often derives its momentum from external danger: shadows in the dark, ticking clocks, and secrets threatening to detonate."
 ],
 "emily-gunnis": [
  "Unfinished Sentences: How Emily Gunnis Traces Motherhood and Silence Across Four Decades",
  "Dual-timeline fiction often treats the past as a picturesque backdrop, a nostalgic mirror held up to modern dilemmas."
 ],
 "jack-kearney-behind-the-walls": [
  "Behind the Walls: How Jack Kearney Explores Survival and Justice in INSIDE OUT",
  "In INSIDE OUT, author Jack Kearney explores how quickly life can change and how unexpected circumstances can reveal the strength of the human spirit."
 ],
 "jack-kearney-hollywood-dreams": [
  "From Hollywood Dreams to Literary Ambition: How Jack Kearney Found a New Voice Through Writing",
  "Before becoming the author of INSIDE OUT, Jack Kearney spent more than 25 years pursuing his dream of becoming an actor."
 ],
 "jack-kearney-beyond-the-labels": [
  "Beyond the Labels: How Jack Kearney Turns Real-Life Experiences Into Fiction in INSIDE OUT",
  "Some stories begin with imagination, while others grow from experiences that leave a lasting impression."
 ],
 "jack-kearney-beyond-incarceration": [
  "Beyond Incarceration: How Jack Kearney Explores Humanity, Justice, and Hope in INSIDE OUT",
  "While INSIDE OUT explores the harsh realities of prison life, author Jack Kearney places humanity at the heart of the story."
 ],
 "jack-kearney-never-giving-up": [
  "The Power of Never Giving Up: How Jack Kearney Keeps Dreaming and Creating Through the Years",
  "For Jack Kearney, INSIDE OUT is more than a novel; it is the result of decades of persistence, creativity, and belief in a story worth telling."
 ],
 "alex-finlay-the-anniversary": [
  "A single calendar date can hold a lifetime hostage.",
  "Writing under a pseudonym from Washington, D.C., bestselling thriller author Alex Finlay trades relentless hour-by-hour ticking clocks for a decade-long reckoning."
 ],
 "karin-slaughter-last-breath": [
  "Protecting someone always comes at a cost.",
  "Best known for sprawling, relentlessly paced crime novels, Karin Slaughter narrows her lens in Last Breath to explore the quiet devastation of a childhood shattered overnight."
 ],
 "karin-slaughter-the-secrets-we-hide": [
  "Nothing stays buried forever.",
  "Returning to the tight-knit town of North Falls, Karin Slaughter turns a quiet residential street into the epicenter of a town-wide reckoning."
 ],
 "alexandra-joel-the-paris-model": [
  "Glamour is only the surface of a secret.",
  "Before turning to fiction, Alexandra Joel spent decades decoding identity from two very different angles: as the editor of Harper’s Bazaar and as a practising psychotherapist."
 ],
 "jodi-picoult-salem-falls": [
  "A label can outlive the truth.",
  "Before courtroom drama became her signature canvas, Jodi Picoult reimagined The Crucible for a modern New England town where gossip moves faster than justice."
 ],
 "sarah-pekkanen-the-ever-after": [
  "Nine words can rewrite an entire decade.",
  "Before turning her gaze toward psychological thrillers, Sarah Pekkanen spent years dissecting the quiet fault lines inside ordinary marriages."
 ],
 "kristin-hannah-the-things-we-do-for-love": [
  "Motherhood is not measured by blood.",
  "Kristin Hannah practiced law before turning her focus to the emotional architecture of families under strain."
 ],
 "michael-connelly-the-hollow": [
  "Some debts cannot be paid in dollars.",
  "Before he became one of the defining voices of modern crime fiction, Michael Connelly worked the police beat as a newspaper reporter in Los Angeles."
 ],
 "john-sandford-lethal-prey": [
  "The crowd can find a clue, but it can also warn the hunter.",
  "Pulitzer Prize-winning journalist turned crime fiction titan John Sandford brings Lucas Davenport and Virgil Flowers back together for a cold case turned public spectacle."
 ],
 "michael-robotham-when-you-are-mine": [
  "The line between rescuer and prey is thinner than we think.",
  "Former investigative journalist turned internationally bestselling thriller writer Michael Robotham introduces a heroine walking a razor’s edge between two worlds."
 ],
 "sebastian-barry-old-gods-time": [
  "Memory is never truly finished with us.",
  "Twice winner of the Costa Book of the Year and former Laureate for Irish Fiction, Sebastian Barry returns to Irish shores with a haunting portrait of grief, endurance, and reckoning."
 ],
 "max-monroe-once-upon-a-lie": [
  "The truth always catches up to the cover story.",
  "Known for their signature blend of sharp banter and emotional warmth, the bestselling writing duo behind Max Monroe turns toward romantic suspense in Nashville."
 ],
 "mike-mclaughlin-the-war-youve-always-wanted": [
  "Mike McLaughlin",
  "Boston author Mike McLaughlin on his Vietnam novel The War You’ve Always Wanted, a combat correspondent, and a father’s box of war keepsakes."
 ],
 "mike-mclaughlin-the-war-youve-always-wanted-christmas": ["What Happens When the Men Who Survived War Won’t Open the Box? Inside Mike McLaughlin’s Gritty Vietnam Novel The War You’ve Always Wanted", "Boston writer Mike McLaughlin turns a locked box of family keepsakes into a gritty Vietnam novel about what veterans can’t say to their children."],
 "moshea-twenty-five": ["What Happens When You’re Forced to Grow Up Before You’re Ready? Inside the Raw Fantasy Novel Twenty Five", "Independent author Moshea turns the lone-alpha werewolf myth inside out to ask what traumatized children really need to survive."],
 "colin-edwards-custodian-integration-phase": ["When Will It Begin? Colin Edwards on AI, Greed and the Future We Are Already Living In", "Colin Edwards on Custodian: Integration Phase, a sci-fi thriller about autonomous AI, greed and why the warning signs about technology are already here."],
 "evgueniy-todorov-odins-baked-goods": ["Odin Baked the Universe: Evgueniy Todorov on Retelling Norse Myths Through the Art of Baking", "Evgueniy Todorov on Odin’s Baked Goods, the humorous four-book series that retells Norse myths and Viking sagas through the craft of baking."],
 "roger-a-woody-pentagon-9-11": ["The Scars That Never Made It Into the Official Report: Roger A. Woody on the Pentagon, Moral Injury and Coming Home", "Roger A. Woody on Pentagon 9/11: Scars You Can’t See, a memoir of moral injury, the Pentagon recovery effort after September 11 and what it means to come home."],
};
const ARTICLES = {
 "notes-from-a-reader": [
  "Notes from a Reader",
  "Some things about reading are hard to explain, like why one sentence stays with you for years while hundreds of others disappear."
 ],
 "care-for-slower-reading": [
  "Care for Slower Reading",
  "Somewhere along the way, reading became another thing to keep up with. Maybe we don't need to read more. Maybe we need to read slower."
 ],
 "the-rise-of-the-book-club": [
  "The Rise of the Book Club",
  "You come together to talk about a book. You often leave having talked about yourselves."
 ],
 "what-makes-a-story-last": [
  "What Makes a Story Last?",
  "Not how loudly a story announces itself, but how quietly it stays with us after we've finished reading."
 ]
};

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export default async (request, context) => {
  const res = await context.next();
  const type = res.headers.get("content-type") || "";
  if (!type.includes("text/html")) return res;

  let path;
  try { path = decodeURIComponent(new URL(request.url).pathname); } catch (_) { return res; }
  const m = path.replace(/\/+$/, "").match(/^\/(featured-author|articles|journal)\/([a-z0-9-]+)$/);
  if (!m) return res;

  const isFeature = m[1] === "featured-author";
  const entry = (isFeature ? FEATURES : ARTICLES)[m[2]];
  if (!entry) return res;

  const [title, desc] = entry;
  const url = SITE + "/" + (isFeature ? "featured-author" : "articles") + "/" + m[2];
  const image = SITE + "/og/" + (isFeature ? "feature-" : "article-") + m[2] + ".jpg";
  const alt = isFeature ? title + " | Featured on Million Story" : title + " | The Million Story Journal";

  const tags = [
    '<meta property="og:site_name" content="Million Story">',
    '<meta property="og:type" content="article">',
    '<meta property="og:title" content="' + esc(title) + '">',
    '<meta property="og:description" content="' + esc(desc) + '">',
    '<meta property="og:url" content="' + url + '">',
    '<meta property="og:image" content="' + image + '">',
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    '<meta property="og:image:alt" content="' + esc(alt) + '">',
    '<meta name="twitter:card" content="summary_large_image">',
    '<meta name="twitter:title" content="' + esc(title) + '">',
    '<meta name="twitter:description" content="' + esc(desc) + '">',
    '<meta name="twitter:image" content="' + image + '">',
    '<link rel="canonical" href="' + url + '">',
  ].join("\n");

  let html = await res.text();
  // drop the generic tags, then place the specific ones right after <meta charset> (top of <head>)
  html = html.replace(/<meta\s+(?:property="og:[^"]*"|name="twitter:[^"]*")[^>]*>\s*/g, "");
  html = html.replace(/<link\s+rel="canonical"[^>]*>\s*/g, "");
  html = html.replace(/<meta\s+charset="utf-8"\s*\/?>/i, (head) => head + "\n" + tags);

  const headers = new Headers(res.headers);
  headers.delete("content-length");
  headers.delete("content-encoding");
  headers.set("content-type", "text/html; charset=utf-8");
  return new Response(html, { status: res.status, headers });
};

export const config = { path: ["/featured-author/*", "/articles/*", "/journal/*"] };
