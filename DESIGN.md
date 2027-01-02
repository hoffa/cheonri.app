# Cheonri (천리) — A life in Joseon Korea

Working notes for the next game. We’re still exploring. The playable **Lotus Court** prototype is on hold. Save the large group expedition and co-op ideas for a separate game.

## The feeling

You leave home with a cloth bundle and a little dog at your heels. Beyond the mountain pass, someone knows a skill you want to learn. You have enough money for the ferry or a bed at the inn. You decide to walk upriver to the crossing.

Weeks later, you’re back in the courtyard. It’s raining on the roof tiles. You’re drinking makgeolli with someone who wants to know where you got that knife.

**A place to come home to, a reason to go far away, and something to show for the trip.**

See [Art direction and visual roadmap](ART.md) for the visual style, current priority and review checklist.

## What we’re leaning toward

- A cozy, historically grounded Korean game without fantasy. Late Joseon around 1800 is a candidate. Explore life as a commoner and what opportunities that background would allow.
- A hanok courtyard, family or neighbors with lives of their own, market days, seasonal food, a 주막 (inn) and perhaps an animal companion. Quiet time at home should be enjoyable in itself.
- Long journeys on foot over mountains, down valleys, through forests and across rivers. Go somewhere specific to study, earn money, meet a craftsperson or find something you can’t get at home.
- Extensive customization for men and women. Let people see what they’ve collected on their character and around the house.
- Keep the prototype’s low-resolution 3D look and simple phone-friendly browser controls as a starting point.

## Opening and motivation

Introduce the parents and their humble circumstances in a few lines. A winter birth portrait leads to naming the baby and choosing a character. The player can grow up to be a man or a woman. A possible timeline runs from winter 1780 to spring 1798.

**At six**, sit at the pottery wheel with a parent. Shape a little bowl. Let it come out crooked. The family keeps it regardless of its quality. An optional short scene at twelve introduces a merchant from Hanyang and a first glimpse of what lies beyond the village.

**At eighteen**, wake up at home. On a shelf in the parents’ room sits the exact bowl the player shaped twelve years earlier. Let the player notice it on their own, pick it up and turn it over. Keep its profile and imperfections through the time jump, saving and reloading. The parents were proud long before the player earned a coin.

Going to Hanyang to study, work and make the family proud gives the player a distant ambition. Small decisions drive each session. Spend today's earnings on a beautiful garment, lessons, a roof repair or the journey? Parents wear the clothing you give them. Repairs visibly change the house. Home keeps a record of your choices.

## First craft experiment after walking

Start with pottery in isolation. Drag a finger or mouse against spinning clay. Too much pressure can ruin a pot quickly. Give clear feedback and a quick retry. Make the childhood lesson forgiving enough that every player leaves with a bowl.

Use the same pottery activity for the lesson and paid work. Test the emotional payoff early by jumping straight from the wheel to the adult home with that bowl on the shelf. Then add selling, buying a gift and coming home to see it in use.

A developer playground lets us open the wheel, inspect an object or load the family home directly. Include controls to reset, vary difficulty and replay the transition between ages. Build these tools alongside the scenes they help us test.

## Beyond the first village

- Give occupations distinct skills. Try rhythm for blacksmithing, narrow paths for embroidery, stroke control for calligraphy, tension for fishing, timing for cooking, wind and sway for archery, and regional prices for trading.
- Favor real geography with compressed distances and a fictional home village in a real county. Explore opening the roads from day one, with travel costs and work along the way shaping the journey. Build one compelling route first.
- Offer optional, sourced historical notes when inspecting possessions. Keep an object's personal history alongside what we know about its use in the period.

## A possible rhythm

Choose something you want to learn or own. Ask around about a teacher, a job or a market. Decide what to pack and which route to take. Stay away for a while, earn your keep and practice. Bring a skill, a gift or a new possession home.

For example, a traveler admires a knotted pendant at the five-day market. Its maker lives two valleys away. The traveler takes paid work along the river to afford the journey. On a second visit, they learn to tie the knot themselves and make a pendant for someone at home.

Other interests could include pottery, brewing, calligraphy, archery, Korean sword forms, fishing or falconry. Look for lesser-known practices that give each destination its own character. Combat is an open question.

## Things worth collecting

- **Hanbok** — 저고리, 치마, 바지, 두루마기, 갓 and 꽃신. Vary the fabric, silhouette, embroidery, colors and seasonal layers.
- **Personal belongings** — 노리개 pendants, 비녀 hairpins, 향낭 scent sachets, pouches, fans, lanterns, walking sticks and 장도 sheathed knives. Consider how each hangs, moves or sits on the body.
- **A long-term ambition** — earn a 환도 (hwando), a military saber. The appeal is finally being able to wear it visibly at your side. Explore what training, service or change in circumstances could plausibly come with it.
- **At home** — ceramics, furniture, paintings and folding screens. An object could remember who made it, where you found it or who gave it to you.

## What to figure out next

1. What makes a long walk enjoyable on a phone? Try describing one journey in detail, including what happens between destinations and where a short play session can end.
2. What can a beginner do for money, and how does learning a skill change the work they can take?
3. How much freedom should players have across occupations, gender and social status? Choose the place and decade before settling those details.

## Historical research leads

Read the [clothing and architecture sourcebook](HISTORY.md) for dated evidence, design decisions and open questions.

These are ideas to verify. Check period sources and museum objects for everyday clothing, knife ownership, civilian sword carrying, travel, lodgings and access to instruction. Distinguish military practice from everyday life. The 1790 무예도보통지 is a starting point for swordsmanship, including 본국검 and 왜검. Genre paintings by 김홍도 and 신윤복 are visual leads for work, clothing and leisure.

### Inspecting historical objects

The home jar terrace is the first example. Use the Jangdokdae playground stop to try it. Add bilingual notes in `content/history.ts` and associate a world object by its existing bounds. The same note can be used by multiple objects. Keep unverified text in draft status. Check the period and specific claims against a museum or heritage institution before marking a note reviewed and adding its source. Only use cleared local images with credit and alt text in both languages.
