/*
 * story_data.js — Pure structured lore, campaign chapters, dialogue scenes,
 * character profiles, faction cards, and bond links for The Sundered Crown.
 *
 * Standalone data module: attaches window.STORY_DATA.
 * Canon source: STORY.md (v0.1-v0.4) + config.js unit IDs & ability names.
 * Note: STORY.md itself stays strictly unpublished and is never loaded at runtime.
 */
(function () {
  'use strict';

  const PORTRAITS = {
    valkyrie_dia:      'assets/portraits/valkyrie_dia.png',
    valkyrie_ranger:   'assets/portraits/valkyrie_ranger.png',
    valkyrie_defender: 'assets/portraits/valkyrie_defender.png',
    deva_raven:        'assets/portraits/deva_raven.png',
    deva_ranger:       'assets/portraits/deva_ranger.png',
    deva_defender:     'assets/portraits/deva_defender.png',
    margentelle:       'assets/portraits/margentelle.png',
  };

  const FACTIONS = {
    valkyrie: {
      id: 'valkyrie',
      name: 'Valkyries',
      status: 'playable',
      badge: 'Playable Faction',
      colors: ['#ff4fa3', '#3d7bd9', '#e8e8f0'],
      crest: 'V',
      tagline: 'Mortal guardians sworn to the Crown of Dawn.',
      summary:
        'An old order of mortal warriors, founded as a sisterhood and still mostly women, who answer to no king or queen. Clad in chainmail, blue tabards, winged circlets, and winged shields, they swore to guard the Crown of Dawn so the dark beneath the world stays sealed. Even as the relic cracks, their commanders refuse to surrender it to angelic judgment.',
      ideology:
        'Faith in mortal resolve. They believe the world belongs to the people who live and bleed in it, and that abandoning the Crown to the Deva means surrendering humanity’s fate.',
    },
    deva: {
      id: 'deva',
      name: 'Deva',
      status: 'playable',
      badge: 'Playable Faction',
      colors: ['#b0182a', '#c0c0c8', '#1a1a1a'],
      crest: 'D',
      tagline: 'Angels who forged the Crown—and now judge its keepers.',
      summary:
        'Angels of the cloisters who crafted the Crown of Dawn long ago to hold back the abyss beneath the earth. Watching the relic fracture under mortal watch, many of the Deva hierarchy have concluded mortals no longer deserve it—and have marched to reclaim the Crown by force.',
      ideology:
        'Severe stewardship and judgment. To the Deva commanders, mortal pride and division doomed the Crown; only reclaiming it under angelic discipline can stop what stirs below.',
    },
    neutral: {
      id: 'neutral',
      name: 'Unaffiliated',
      status: 'playable',
      badge: 'Shared / Wildcard',
      colors: ['#f48fb1', '#fff59d', '#7e57c2'],
      crest: '★',
      tagline: 'Free agents who answer only to coin and impulse.',
      summary:
        'Not every blade on the bridge marches under a Valkyrie tabard or a Deva halo. Unaffiliated mercenaries sell their power to whoever meets their price, tipping skirmishes without swearing allegiance to either side.',
      ideology:
        'Self-interest and survival. Wars between zealots and guardians always pay well—until the ground itself starts to break.',
    },
    tideglass: {
      id: 'tideglass',
      name: 'Tideglass',
      status: 'upcoming',
      badge: 'Upcoming · Art Pending',
      colors: ['#4fc3f7', '#e0f7fa', '#1a237e'],
      crest: 'T',
      tagline: 'Coastal weavers of current, mist, and drifting shot.',
      summary:
        'A neighboring faction watching the Crown’s war from the tides beyond the frontier. Known for restorative water-craft and arching aerial fire.',
      rosterTeaser: [
        { name: 'Wynn', role: 'SR Support (Healer)', ability: 'Tide Mercy' },
        { name: 'Puck', role: 'SR Bomber (Archer)', ability: 'Drift Shot' },
      ],
    },
    cinder: {
      id: 'cinder',
      name: 'Cinder Choir',
      status: 'upcoming',
      badge: 'Upcoming · Art Pending',
      colors: ['#ff7043', '#3e2723', '#ffd180'],
      crest: 'C',
      tagline: 'Ash-hymn casters who brand armor and scorch the lane.',
      summary:
        'A neighboring order of ember-wielding chanters whose debuffs and falling fire turn prolonged sieges into cinders.',
      rosterTeaser: [
        { name: 'Bram', role: 'SR Support (Debuffer)', ability: 'Ash Mark' },
        { name: 'Sable', role: 'SR Bomber (Mage)', ability: 'Ember Drop' },
      ],
    },
    moonshard: {
      id: 'moonshard',
      name: 'Moonshard',
      status: 'upcoming',
      badge: 'Upcoming · Art Pending',
      colors: ['#b39ddb', '#eceff1', '#283593'],
      crest: 'M',
      tagline: 'Lunar lantern-bearers who cleanse curses and hush magic.',
      summary:
        'Watchers of the pale sky who mend fractured spirits and silence enemy casters with falling crescent shards.',
      rosterTeaser: [
        { name: 'Neris', role: 'SR Support (Healer)', ability: 'Shard Mend' },
        { name: 'Orin', role: 'SR Bomber (Mage)', ability: 'Crescent Fall' },
      ],
    },
    briarwake: {
      id: 'briarwake',
      name: 'Briarwake',
      status: 'upcoming',
      badge: 'Upcoming · Art Pending',
      colors: ['#7cb342', '#5d4037', '#c5e1a5'],
      crest: 'B',
      tagline: 'Thorn-bound wardens who fortify allies and burst the ground.',
      summary:
        'Wildwood defenders whose living roots bolster the front line while thorn-volleys rain from above.',
      rosterTeaser: [
        { name: 'Fern', role: 'SR Support (Buffer)', ability: 'Root Guard' },
        { name: 'Bramble', role: 'SR Bomber (Archer)', ability: 'Briar Burst' },
      ],
    },
  };

  const LORE_SECTIONS = [
    {
      id: 'crown_of_dawn',
      eyebrow: 'World Premise',
      title: 'The Cracking Crown of Dawn',
      body: [
        'For ages, the Crown of Dawn has held back a nameless dark sleeping beneath the world. Forged long ago by the angels known as the Deva and guarded in the mortal realm by the Valkyries, the relic was meant to endure forever.',
        'Now hairline fractures run across the Crown’s surface, and tremors stir beneath the stone lanes of the frontier. Neither side can ignore the warning—and neither trusts the other to answer it.',
      ],
    },
    {
      id: 'valkyries_vs_deva',
      eyebrow: 'The Core Conflict',
      title: 'Valkyries vs. Deva: Why Neither Side Backs Down',
      body: [
        'The Valkyries are an old mortal order—founded as a sisterhood and still mostly women—sworn to guard the Crown without kneeling to any throne. When young squad leader Dia speaks aloud about the cracks she sees at the shrine, the order mobilizes to hold the line against angelic seizure.',
        'The Deva descend from their cloisters convinced that mortals have failed their charge. To their commanders, taking the Crown back by force is mercy disguised as judgment. Between the two armies stand mirrored three-person squads—led on the field by Dia and her bitter foil, Raven—both taking orders from higher commanders while discovering the war is far more tangled than their banners admit.',
      ],
    },
    {
      id: 'margentelle_wildcard',
      eyebrow: 'Unaffiliated Power',
      title: 'Margentelle & the Price of a War',
      body: [
        'Sworn to neither shrine nor cloister, the floating SSR Bomber Margentelle drifts above the lane as a mercenary wildcard. Confident, theatrical, and unapologetically self-aware, she sells her lightning-laced strikes to whichever side pays first—marking every unpaid debt in Shock.',
        'Whether she will ever choose a side when the earth finally splits open remains an open wager.',
      ],
    },
    {
      id: 'ancient_schism',
      eyebrow: 'Older World Roots',
      title: 'Echoes of the Sundered Elves',
      body: [
        'This is not the first war the Crown of Dawn has sparked. Long before the Valkyries and Deva clashed on the bridge, the ancient elven kingdom split in two under twin queens: Aurelith kept the Crown in the sunlit forest of Sylvaran, while Morwyn led her exiles beneath the earth to crimson-crystal Nhal’Dur, swearing the Crown was already failing.',
        'Morwyn’s warning was dismissed as treason. Centuries later, the High Elves and Dark Elves remain their own distant powers—and the cracks beneath the world prove her warning was true all along.',
      ],
    },
  ];

  // All 7 playable named characters. Dia & Raven are explicitly squad leaders, never faction leaders.
  const CHARACTERS = [
    {
      id: 'valkyrie_dia',
      name: 'Dia',
      title: 'Youngest Sworn Blade',
      faction: 'valkyrie',
      rarity: 'SR',
      role: 'Striker',
      rank: 'Squad Leader · Valkyrie Trio',
      portrait: PORTRAITS.valkyrie_dia,
      ability: {
        name: 'Rallying Charge',
        summary: 'Shouts as light gathers around her, granting nearby allies a burst of movement speed.',
      },
      flavor: 'The youngest blade of the sisterhood. Too honest to stay quiet, too kind to stay out of the fight.',
      origin:
        'Raised within the Valkyrie sisterhood and far more at home tending the Crown of Dawn’s shrine than marching to war. She answers to the order’s commanders and leads only her own three-person squad alongside Hera and Grey.',
      personality:
        'Gentle, earnest, a little shy, and stubbornly kind to everyone she meets—yet too honest to bite her tongue when something is wrong. Seeing the Crown crack and speaking up about it was the quiet act of courage that pulled her onto the battlefield.',
      motive:
        'Protects the Crown out of genuine faith in people, not lust for glory. She wants to prove that mortals are worth trusting—and refuses to let hatred decide how this war ends.',
      bonds: [
        { targetId: 'deva_raven', label: 'Budding Rival', note: 'Her dark mirror across the lane; Dia’s refusal to hate her slowly cracks Raven’s armor.' },
        { targetId: 'valkyrie_ranger', label: 'Oldest Friend', note: 'Hera drags shy Dia into trouble—and right back out of it.' },
        { targetId: 'valkyrie_defender', label: 'Trusted Shield', note: 'Dia was the first to treat Grey as a true Valkyrie.' },
      ],
    },
    {
      id: 'valkyrie_ranger',
      name: 'Hera',
      title: 'One-Winged Marksman',
      faction: 'valkyrie',
      rarity: 'SR',
      role: 'Ranger',
      rank: 'Squad Member · Dia’s Trio',
      portrait: PORTRAITS.valkyrie_ranger,
      ability: {
        name: 'Nimble Shot',
        summary: 'Looses two crisp arrows one right after the other.',
      },
      flavor: 'One wing, two arrows, zero patience. She never learned to fly, so she learned never to miss.',
      origin:
        'Born of a mortal mother and a Deva father, Hera was never welcome among the angels and was taken in by the Valkyries as a girl. With only a single wing she could never fly, so she learned to climb, sprint, and shoot better than anyone in the keep.',
      personality:
        'A loud, grinning tomboy who loves scrapes, dares, and high perches. She would much rather climb a watchtower than stand still guarding its door.',
      motive:
        'Fiercely loyal to Dia and the sisterhood that gave her a home. Her Deva blood ties her to the very enemy marching down the lane, pushing her to prove where her heart truly belongs.',
      bonds: [
        { targetId: 'valkyrie_dia', label: 'Oldest Friend', note: 'Fiercely protective of Dia and always pushing her to stand tall.' },
        { targetId: 'valkyrie_defender', label: 'Squad Anchor', note: 'Grey’s dry calm balances Hera’s reckless dares.' },
        { targetId: 'deva_ranger', label: 'Mirrored Outsider', note: 'Half-angel raised by mortals facing an elf raised by angels.' },
      ],
    },
    {
      id: 'valkyrie_defender',
      name: 'Grey',
      title: 'Gateborn Bulwark',
      faction: 'valkyrie',
      rarity: 'SR',
      role: 'Defender',
      rank: 'Squad Member · Dia’s Trio',
      portrait: PORTRAITS.valkyrie_defender,
      ability: {
        name: 'Shield Bash',
        summary: 'Charges forward with his massive Valkyrie shield, shoving enemies back and breaking their stride.',
      },
      flavor: "He knocked on the Valkyries' gate every day for a year. Now nothing gets past him.",
      origin:
        'A blacksmith’s son and one of the very few men ever sworn into the Valkyrie order. He walked up to the keep’s gate day after day until the sisterhood finally let him lift a shield.',
      personality:
        'Steady, quiet, and dry-humored. He stands as the calm wall between Hera’s recklessness and Dia’s nerves, swinging his heavy axe with measured patience.',
      motive:
        'Repays the trust Dia showed him when she treated him as a real Valkyrie from day one. He fights so his squad—and the people behind the walls—never have to break.',
      bonds: [
        { targetId: 'valkyrie_dia', label: 'Squad Leader', note: 'Follows Dia because she was the first to treat him as an equal Valkyrie.' },
        { targetId: 'valkyrie_ranger', label: 'Squadmate', note: 'Keeps Hera from leaping headfirst into unwinnable odds.' },
        { targetId: 'deva_defender', label: 'Mirrored Wall', note: 'Both mortals who earned their place by refusing to fall down.' },
      ],
    },
    {
      id: 'deva_raven',
      name: 'Raven',
      title: 'Rebel of the Cloisters',
      faction: 'deva',
      rarity: 'SR',
      role: 'Striker',
      rank: 'Squad Leader · Deva Trio',
      portrait: PORTRAITS.deva_raven,
      ability: {
        name: 'Dark Cloud',
        summary: 'Shrouds foes in a draining curse while her sickle-blade strikes siphon vitality back to her.',
      },
      flavor: "A nun who stopped believing the sermons but kept the habit. She takes what she's owed, one drop at a time.",
      origin:
        'Raised in the Deva cloisters to enforce angelic judgment, dressed in a torn habit, tarnished halo, and rosary-wrapped glove. She answers to the Deva commanders and leads only her own three-person squad alongside Pela and Brawn.',
      personality:
        'Gloomy, blunt, and razor-sarcastic. She stopped believing in the cloister’s sermons long ago, yet still wears the veil like armor against a world she expects to disappoint her.',
      motive:
        'Hunts the Crown not out of pious devotion, but because she has watched it fail before and believes neither mortals nor angels can keep their promises. Yet Dia’s stubborn decency keeps testing the cynicism Raven hides behind.',
      bonds: [
        { targetId: 'valkyrie_dia', label: 'Budding Rival', note: 'Her earnest foil; each sees in the other what she might have been.' },
        { targetId: 'deva_ranger', label: 'Fierce Protector', note: 'The only angel in the cloister who never treated Pela as lesser.' },
        { targetId: 'deva_defender', label: 'Freed Ally', note: 'Broke the chains on Brawn’s fighting pen without a word; he walked out behind her.' },
      ],
    },
    {
      id: 'deva_ranger',
      name: 'Pela',
      title: 'Cloister Foundling',
      faction: 'deva',
      rarity: 'SR',
      role: 'Ranger',
      rank: 'Squad Member · Raven’s Trio',
      portrait: PORTRAITS.deva_ranger,
      ability: {
        name: 'Bubble Trap',
        summary: 'Looses enchanted water bubbles that burst over foes and slow their advance.',
      },
      flavor: 'Shy, sweet, fiercely loyal, and a little too delighted when things go pop.',
      origin:
        'An elf—not an angel—left as a foundling at a Deva cloister gate. Growing up as the odd one out among winged elders, she clung to the one person who never looked down on her: Raven.',
      personality:
        'Timid, soft-spoken, and gentle off the field. Once the arrows start flying, however, her eyes go wide and a slightly unhinged grin appears as her water bubbles pop across the lane.',
      motive:
        'Follows Raven anywhere out of fierce devotion to the only family she has ever known. She cares little for angelic sermons—she fights to keep her friends safe.',
      bonds: [
        { targetId: 'deva_raven', label: 'Squad Leader', note: 'Raven is the closest thing to family Pela has ever had.' },
        { targetId: 'deva_defender', label: 'Big Brother', note: 'Brawn makes sure Pela stays fed and out of the frontline crush.' },
        { targetId: 'valkyrie_ranger', label: 'Mirrored Outsider', note: 'An elf raised among angels facing a half-angel raised among mortals.' },
      ],
    },
    {
      id: 'deva_defender',
      name: 'Brawn',
      title: 'Unbroken Pit-Fighter',
      faction: 'deva',
      rarity: 'SR',
      role: 'Defender',
      rank: 'Squad Member · Raven’s Trio',
      portrait: PORTRAITS.deva_defender,
      ability: {
        name: 'Endure',
        summary: 'Plants his giant shield, bracing against incoming blows and shoving attackers back.',
      },
      flavor: "Every tattoo is a fight he walked away from. He's running out of room.",
      origin:
        'A mortal ex-pit fighter whose whole job was taking hits for a roaring city crowd—every pale tattoo on his bare arms marks a bout he survived. When Raven walked into the arena, shattered the chains on his pen, and left without a word, he followed her out.',
      personality:
        'Warm, easygoing, and deeply protective. He serves as the big brother of Raven’s squad, keeping Pela fed and quietly steering Raven away from fights she cannot win alone.',
      motive:
        'Owes his freedom to Raven and pays that debt by standing in front of every blow aimed at his squadmates.',
      bonds: [
        { targetId: 'deva_raven', label: 'Squad Leader', note: 'Followed Raven out of the pits and guards her blind spots.' },
        { targetId: 'deva_ranger', label: 'Protective Ally', note: 'Looks after Pela between marches and laughs off her battle grins.' },
        { targetId: 'valkyrie_defender', label: 'Mirrored Wall', note: 'Shares Grey’s quiet grit as a mortal shield-bearer in an angelic war.' },
      ],
    },
    {
      id: 'margentelle',
      name: 'Margentelle',
      title: 'Gilded Wildcard',
      faction: 'neutral',
      rarity: 'SSR',
      role: 'Bomber',
      rank: 'Unaffiliated Mercenary · Only SSR',
      portrait: PORTRAITS.margentelle,
      ability: {
        name: 'Infectious Love',
        summary: 'Drops a devastating heart bomb across the zone ahead; her floating attacks also mark foes with Shock.',
      },
      flavor: 'She marks her debts in lightning. Pay up, or freeze.',
      origin:
        'An unaffiliated aerial bomber sworn to neither Valkyrie shrine nor Deva cloister. She drifts into the conflict wherever gold and drama converge, lending her power to whichever bidder pays first.',
      personality:
        'Mature, confident, theatrical, and unapologetically alluring. She knows every eye on the battlefield turns upward when she floats into view—and uses that distraction to land her strikes.',
      motive:
        'Answers to coin, pride, and her own curiosity. Shock is how she marks an unpaid debt, though the tremors beneath the Crown have even her wondering how long neutrality will last.',
      bonds: [
        { targetId: 'valkyrie_dia', label: 'Amused Observer', note: 'Finds Dia’s earnest honesty refreshingly rare—and dangerously expensive to keep alive.' },
        { targetId: 'deva_raven', label: 'Cynical Counterpart', note: 'Respects Raven’s bluntness, even while teasing her for still wearing a cloister habit.' },
      ],
    },
  ];

  // 6-chapter Act I Story Mode campaign centered on Dia & Raven's budding rivalry
  // under the Crown of Dawn war lore (Option C).
  const CHAPTERS = [
    {
      id: 'ch1_fracture_at_dawn',
      number: 1,
      act: 'Act I · The Cracking Crown',
      title: 'The Fracture at Dawn',
      subtitle: 'Shrine Approach · Valkyrie Perspective',
      side: 'valkyrie',
      enemy: 'deva',
      mode: 'standard',
      location: 'Outer Shrine Approach',
      summary:
        'When Dia speaks aloud about a hairline crack in the Crown of Dawn, the Valkyrie commanders send her trio to hold the outer lane against an advancing Deva vanguard led by Raven.',
      rivalryBeat: 'First clash: Dia’s earnest faith meets Raven’s biting cynicism.',
      featured: ['valkyrie_dia', 'valkyrie_ranger', 'valkyrie_defender', 'deva_raven'],
      intro: [
        {
          speaker: 'valkyrie_dia',
          side: 'left',
          emotion: 'earnest',
          text: 'The crack wasn’t there last week, Hera. I swore an oath to tend the Crown—I couldn’t just stay quiet and pretend the light wasn’t dimming.',
        },
        {
          speaker: 'valkyrie_ranger',
          side: 'left',
          emotion: 'grin',
          text: 'Relax, squad leader. You told the commanders the truth, and now they’ve got us holding the outer bridge. Honestly? Beats polishing candlesticks.',
        },
        {
          speaker: 'valkyrie_defender',
          side: 'left',
          emotion: 'steady',
          text: 'Wings on the horizon. Dark feathers, silver steel. The Deva didn’t wait for our council to finish arguing.',
        },
        {
          speaker: 'deva_raven',
          side: 'right',
          emotion: 'sarcastic',
          text: 'Well, well. The sisterhood sends its youngest shrine-keeper to play soldier. Step aside, pink-hair—my commanders want the Crown back before you mortals break what’s left of it.',
        },
        {
          speaker: 'valkyrie_dia',
          side: 'left',
          emotion: 'determined',
          text: 'My name is Dia. And I don’t want to hate you—but if you try to tear the Crown from the people it protects, my squad will hold this lane!',
        },
      ],
      outro: [
        {
          speaker: 'deva_raven',
          side: 'right',
          emotion: 'guarded',
          text: 'Tch. Recall horn from the ridge. Lucky break for you, Dia. Next time don’t swing a sword like you’re apologizing for it.',
        },
        {
          speaker: 'valkyrie_dia',
          side: 'left',
          emotion: 'earnest',
          text: 'Wait—you saw the fracture too, didn’t you? Your eyes went straight to the spire. If the Crown is failing, fighting each other won’t mend it!',
        },
        {
          speaker: 'deva_raven',
          side: 'right',
          emotion: 'bitter',
          text: 'Save the sermon. I grew up in a cloister full of them. Keep your shield up, little Valkyrie—we’ll meet again.',
        },
        {
          speaker: 'valkyrie_defender',
          side: 'left',
          emotion: 'steady',
          text: 'She could have pressed the flank and didn’t. Whatever her commanders ordered, that angel isn’t fighting for their hymns.',
        },
      ],
    },
    {
      id: 'ch2_sermons_in_dust',
      number: 2,
      act: 'Act I · The Cracking Crown',
      title: 'Sermons in the Dust',
      subtitle: 'Cloister Ridge · Deva Perspective',
      side: 'deva',
      enemy: 'valkyrie',
      mode: 'standard',
      location: 'Cloister Patrol Road',
      summary:
        'Ordered by her unseen Deva commander to clear the ridge road, Raven marches with Brawn and Pela—only to run straight into Dia’s patrolling Valkyries.',
      rivalryBeat: 'Mirrored squads collide; Raven tests whether Dia’s kindness is weakness or real steel.',
      featured: ['deva_raven', 'deva_defender', 'deva_ranger', 'valkyrie_dia', 'valkyrie_ranger'],
      intro: [
        {
          speaker: 'deva_defender',
          side: 'left',
          emotion: 'warm',
          text: 'Here, Pela—half a flatbread before the lane gets noisy. And Raven, stop glaring at the dispatch seal. It doesn’t glare back.',
        },
        {
          speaker: 'deva_raven',
          side: 'left',
          emotion: 'sarcastic',
          text: 'The elders sit in marble cloisters lecturing us about mortal failure, then send a rebel nun, an elf foundling, and a pit-fighter to do their sweeping.',
        },
        {
          speaker: 'deva_ranger',
          side: 'left',
          emotion: 'shy',
          text: 'I don’t mind marching with you two, Raven. Really! …Oh! Blue tabards on the road ahead! Can I—can I pop them with the big bubbles?',
        },
        {
          speaker: 'valkyrie_ranger',
          side: 'right',
          emotion: 'grin',
          text: 'Hey, look who’s back—gloom-wings and company! And wait… an elf in Deva colors? Well, that makes two misfits on this ridge.',
        },
        {
          speaker: 'valkyrie_dia',
          side: 'right',
          emotion: 'earnest',
          text: 'Hera, focus! Raven—we’re under orders to keep this road open. Show me what you’re really fighting for!',
        },
      ],
      outro: [
        {
          speaker: 'deva_ranger',
          side: 'left',
          emotion: 'excited',
          text: 'Did you see that?! Pop, pop, pop! …Ah—sorry, I got carried away again. Are you okay, Brawn?',
        },
        {
          speaker: 'deva_defender',
          side: 'left',
          emotion: 'warm',
          text: 'Barely a scratch. That Valkyrie knight with the axe hits like a forge hammer, though. Good form.',
        },
        {
          speaker: 'deva_raven',
          side: 'left',
          emotion: 'quiet',
          text: 'Dia didn’t flinch when Dark Cloud hit. Annoying… she’s not just a sheltered shrine-girl after all.',
        },
      ],
    },
    {
      id: 'ch3_debts_in_lightning',
      number: 3,
      act: 'Act I · The Cracking Crown',
      title: 'Debts in Lightning',
      subtitle: 'Moonlit Bridge · Valkyrie Perspective',
      side: 'valkyrie',
      enemy: 'deva',
      mode: 'standard',
      location: 'The Moonlit Bridge',
      summary:
        'A third silhouette drifts above the lantern-lit bridge: Margentelle, an unaffiliated SSR Bomber hired to turn the tide—and happy to shock anyone who gets between her and a payday.',
      rivalryBeat: 'Margentelle’s wildcard entrance forces both Dia and Raven to realize the war is spiraling wider.',
      featured: ['margentelle', 'valkyrie_dia', 'deva_raven', 'valkyrie_ranger'],
      intro: [
        {
          speaker: 'margentelle',
          side: 'right',
          emotion: 'playful',
          text: 'My, my—such serious faces under such a lovely moon. Don’t mind little old me floating overhead, darlings. Someone paid handsomely for fireworks tonight.',
        },
        {
          speaker: 'valkyrie_ranger',
          side: 'left',
          emotion: 'alert',
          text: 'She’s airborne! Ground blades can’t reach her—keep your eyes up, Dia, I’ll handle the sky!',
        },
        {
          speaker: 'deva_raven',
          side: 'right',
          emotion: 'sarcastic',
          text: 'Great. Our commanders hired a mercenary diva in magenta. Don’t expect me to clap when you drop those heart-bombs, Margentelle.',
        },
        {
          speaker: 'margentelle',
          side: 'right',
          emotion: 'confident',
          text: 'Oh, you don’t have to clap, little nun—just stay out of the blast zone. Now let’s see who settles their debt first!',
        },
        {
          speaker: 'valkyrie_dia',
          side: 'left',
          emotion: 'determined',
          text: 'We can’t let hired lightning break the bridge! Hold formation, everyone—we push through together!',
        },
      ],
      outro: [
        {
          speaker: 'margentelle',
          side: 'right',
          emotion: 'amused',
          text: 'Contract clock’s up, and my coin purse is full. Bravo, little Valkyrie—you’ve got more spine than your commanders advertise.',
        },
        {
          speaker: 'valkyrie_dia',
          side: 'left',
          emotion: 'earnest',
          text: 'Wait—why fight for whoever pays when the Crown’s failure would swallow all of us?',
        },
        {
          speaker: 'margentelle',
          side: 'right',
          emotion: 'knowing',
          text: 'Because gold is honest, sweetheart. Still… did you feel that hum in the flagstones just now? Neither of your commanders is paying enough for whatever is waking underneath this bridge.',
        },
      ],
    },
    {
      id: 'ch4_outer_bulwarks',
      number: 4,
      act: 'Act I · The Cracking Crown',
      title: 'The Outer Bulwarks',
      subtitle: 'Twin Gatehouses · Valkyrie Siege',
      side: 'valkyrie',
      enemy: 'deva',
      mode: 'siege',
      location: 'Valkyrie Frontier Walls',
      summary:
        'Siege warfare begins. Both sides fortify two defensive wall layers before their final towers. Grey’s iron discipline meets Brawn’s unyielding shield as Dia pushes wall by wall.',
      rivalryBeat: 'Mid-siege, Dia pulls a wounded foe clear of falling masonry—shaking Raven’s belief that every soldier is rotten.',
      featured: ['valkyrie_dia', 'valkyrie_defender', 'deva_defender', 'deva_raven'],
      intro: [
        {
          speaker: 'valkyrie_defender',
          side: 'left',
          emotion: 'steady',
          text: 'Two outer walls between us and their keep, and two behind our own backs. Once a gatehouse crumbles, we decide fast: reclaim the line, fall back, or press on.',
        },
        {
          speaker: 'valkyrie_dia',
          side: 'left',
          emotion: 'determined',
          text: 'No one gets left behind in the rubble. If we break their outer bulwark, keep the momentum—and watch out for their shield-bearer.',
        },
        {
          speaker: 'deva_defender',
          side: 'right',
          emotion: 'warm',
          text: 'Haha—finally a proper wall fight! Plant your boots, knight. Let’s see whose shield cracks first!',
        },
        {
          speaker: 'deva_raven',
          side: 'right',
          emotion: 'sharp',
          text: 'Save the friendly banter, Brawn. Dia’s squad isn’t backing off—break their vanguard at the first gate!',
        },
      ],
      outro: [
        {
          speaker: 'deva_raven',
          side: 'right',
          emotion: 'shocked',
          text: '…Why did you shove one of our footmen clear of that falling lintel? You nearly caught the stone on your own shoulder!',
        },
        {
          speaker: 'valkyrie_dia',
          side: 'left',
          emotion: 'earnest',
          text: 'Because he was pinned, and the battle was already won! I’m a Valkyrie, Raven—I guard lives, not just relics.',
        },
        {
          speaker: 'deva_raven',
          side: 'right',
          emotion: 'quiet',
          text: '…Idiot. You’re going to get yourself killed thinking like that. Pull back, Brawn. We regroup at the inner bastion.',
        },
      ],
    },
    {
      id: 'ch5_judgment_at_gate',
      number: 5,
      act: 'Act I · The Cracking Crown',
      title: 'Judgment at the Gate',
      subtitle: 'Cloister Bastion · Deva Siege',
      side: 'deva',
      enemy: 'valkyrie',
      mode: 'siege',
      location: 'Cloister Bastion Approaches',
      summary:
        'From Raven’s side of the siege, the Deva hierarchy demands an answer to the frontier loss. Torn between orders she despises and a rival she can no longer dismiss, Raven leads the assault.',
      rivalryBeat: 'Raven admits why she lost faith in the Crown—and faces Dia as a true equal across the final wall.',
      featured: ['deva_raven', 'deva_ranger', 'deva_defender', 'valkyrie_dia'],
      intro: [
        {
          speaker: 'deva_raven',
          side: 'left',
          emotion: 'bitter',
          text: 'They called it a “mercy campaign” in the cloister. I watched the Crown fracture years ago—watched the elders whisper and hide it, just like the old elven courts did.',
        },
        {
          speaker: 'deva_defender',
          side: 'left',
          emotion: 'warm',
          text: 'You don’t have to believe their sermons to keep us breathing, Raven. Tell us where to hold, and we’ll hold.',
        },
        {
          speaker: 'deva_ranger',
          side: 'left',
          emotion: 'determined',
          text: 'We’ve got your back, Raven! Even if that pink-haired Valkyrie is… actually kind of nice.',
        },
        {
          speaker: 'valkyrie_dia',
          side: 'right',
          emotion: 'determined',
          text: 'Raven! If you’ve seen the Crown fail before, then you know our commanders are fighting the wrong war. Meet me at the gate—and tell me the truth!',
        },
        {
          speaker: 'deva_raven',
          side: 'left',
          emotion: 'sharp',
          text: 'You want the truth, Dia? Earn it past two walls of steel!',
        },
      ],
      outro: [
        {
          speaker: 'valkyrie_dia',
          side: 'right',
          emotion: 'breathless',
          text: 'Wait—feel that?! The bridge stones are splitting—cold air is pouring straight out of the fissure!',
        },
        {
          speaker: 'deva_raven',
          side: 'left',
          emotion: 'grim',
          text: 'There’s your truth, Dia. It isn’t Valkyrie steel or Deva judgment cracking the Crown. Something underneath both our keeps is waking up.',
        },
        {
          speaker: 'deva_ranger',
          side: 'left',
          emotion: 'shy',
          text: 'I don’t like that sound… it doesn’t sound like water or thunder at all.',
        },
      ],
    },
    {
      id: 'ch6_beneath_sundered_crown',
      number: 6,
      act: 'Act I Finale · The Cracking Crown',
      title: 'Beneath the Sundered Crown',
      subtitle: 'The Sundered Causeway · Final Siege',
      side: 'valkyrie',
      enemy: 'deva',
      mode: 'siege',
      location: 'The Sundered Causeway',
      summary:
        'Both unseen commanders order one decisive siege before the fissure widens. With Margentelle hovering over the fray, Dia and Raven clash at full strength—until the dark beneath the world answers.',
      rivalryBeat: 'Rivals to uneasy witnesses: neither drops her blade, yet both know the next fight lies below.',
      featured: ['valkyrie_dia', 'deva_raven', 'margentelle', 'valkyrie_ranger', 'valkyrie_defender', 'deva_ranger', 'deva_defender'],
      intro: [
        {
          speaker: 'valkyrie_dia',
          side: 'left',
          emotion: 'determined',
          text: 'The commanders won’t call off the siege—so we finish it cleanly, protect everyone we can, and reach the inner spire before the fissure spreads.',
        },
        {
          speaker: 'valkyrie_ranger',
          side: 'left',
          emotion: 'grin',
          text: 'Two walls, one final tower, and a sky full of trouble. Wouldn’t want to climb this mountain with anyone else, Dia.',
        },
        {
          speaker: 'deva_raven',
          side: 'right',
          emotion: 'intense',
          text: 'No holding back this time, Dia. Prove to me your faith isn’t just pretty words before the ground swallows us both.',
        },
        {
          speaker: 'margentelle',
          side: 'right',
          emotion: 'playful',
          text: 'Oh, I wouldn’t miss this finale for all the gold in Sylvaran! Try not to disappoint your audience, girls.',
        },
      ],
      outro: [
        {
          speaker: 'deva_raven',
          side: 'right',
          emotion: 'quiet',
          text: '…You held. Even with the walls shaking under your boots. Maybe mortals aren’t completely hopeless after all.',
        },
        {
          speaker: 'valkyrie_dia',
          side: 'left',
          emotion: 'earnest',
          text: 'And you kept your squad alive without letting the cloister turn you cruel. Look down into the fissure, Raven—that glow isn’t the Crown’s light.',
        },
        {
          speaker: 'margentelle',
          side: 'right',
          emotion: 'serious',
          text: 'Well, that’s my cue to renegotiate my rates. Whatever’s climbing out of the dark doesn’t care whether you wear wings or chainmail.',
        },
        {
          speaker: 'deva_raven',
          side: 'right',
          emotion: 'determined',
          text: 'Don’t get sentimental, Dia. We’re still rivals—and our commanders still want each other’s towers. Just… stay alive until the real fight starts.',
        },
        {
          speaker: 'valkyrie_dia',
          side: 'left',
          emotion: 'determined',
          text: 'Promise. And next time the dark rises, Raven—we meet it side by side.',
        },
      ],
    },
  ];

  // Lookup maps for quick access by story.js & gallery.js
  const CHARACTER_MAP = Object.create(null);
  for (const c of CHARACTERS) CHARACTER_MAP[c.id] = c;

  const CHAPTER_MAP = Object.create(null);
  for (const ch of CHAPTERS) CHAPTER_MAP[ch.id] = ch;

  window.STORY_DATA = {
    title: 'The Sundered Crown',
    subtitle: 'Act I · The Cracking Crown',
    portraits: PORTRAITS,
    factions: FACTIONS,
    loreSections: LORE_SECTIONS,
    characters: CHARACTERS,
    characterMap: CHARACTER_MAP,
    chapters: CHAPTERS,
    chapterMap: CHAPTER_MAP,
  };
})();
