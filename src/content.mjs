// All of the site's words and projects live here. Edit this file, then run `npm run build`.

export const PERSON = {
  name: 'An Bui',
  role: 'Creative Designer',
  degree: 'Bachelor of Design (Digital Media)',
  school: 'Royal Melbourne Institute of Technology (RMIT)',
  period: 'Feb 2020 - Apr 2024',
  email: 'thienan.buivu@gmail.com',
  phone: '+84 707 818 618',
  place: 'District 7, HCMC, Viet Nam',
  behance: 'https://www.behance.net/thienanbuivu',
  linkedin: 'https://www.linkedin.com/in/an-bui-932877198/',
  motto: 'Any challenge, from race track to moon. I change on the way.', // the race track is Red Bull's store, the moon is A Butterfly for the Moon
  bio: 'Mockups, 2D, 3D and video, in whatever skin the idea needs.',
  closing: "Bring me a role, a team or a tricky brief. I'll bring the chameleon.",
  // An looks for a full-time job. The pages and the chat both say it from here.
  open: 'Open to a full-time role',
  goal: 'An is looking for a full-time job in an advertising agency, as a designer who also comes up with the concept (art-based advertising ideas).',
};

export const AWARD = { text: 'Bronze winner, Vietnam Young Lions 2023, Student league', project: 'close-up' };

// The CV section on the About page.
export const CV = {
  // The award opens the section, in its own panel with the plaque. Its title is AWARD.text, split after the first comma.
  award: { role: 'Art Director', when: 'Mar - Apr 2023', pic: 'closeup-bronze-card', alt: 'The bronze plaque from Vietnam Young Lions 2023',
    text: ['One idea, 60 seconds of film, one Bronze.', 'Pitched to about 400 people and 9 creative directors, from agencies like Ogilvy and Publicis.'] },
  // Skills, each one backed by a project here or by An's CV
  skills: [
    ['Ideas', ['Campaign concepts', 'Storyboards']],
    ['Design craft', ['Graphic design', 'Film editing', '3D modelling', 'Live visuals']],
    ['Software', ['Photoshop, Illustrator', 'Premiere, After Effects', 'Blender, Substance Painter', 'Figma, Google Slides', 'Resolume']],
    ['AI tools', ['Claude', 'ChatGPT', 'Magnific']],
    ['Languages', ['Vietnamese (native)', 'English (professional working proficiency)']],
  ],
  // roles: [title, dates]. links: [label, project or https address]
  timeline: [
    ['Work', [
      { what: 'TPF Vietnam', roles: [['Junior Graphic Designer', 'Jun 2025 - Present'], ['Graphic Designer Intern', 'Mar - Jun 2025']],
        text: ['Adidas: storyboard, edit and music for the main showcase film.', 'Red Bull, Holden, WAU, Penrite and Motorsport Outlet Store: web banners, TV screens and signage.', 'mber+: presentations restyled for rugby and football clubs in the UK.'],
        links: [['See the Adidas film', 'adidas-custom'], ['See the banners', 'brand-screens']] },
      { what: 'Happiness Saigon', roles: [['Concept Provider Intern', 'May - Aug 2024']],
        text: ['Ideas for Dat Bike, Highland, Spotify and Tinder, pitched to the creative directors.', 'I did the research for the Phosphalugel recap video.'],
        links: [['See the Tinder idea', 'tinder-passport'], ['See the Phosphalugel post', 'https://www.linkedin.com/feed/update/urn:li:activity:7219196192449024001/']] },
      { what: 'JK Technologies', roles: [['3D Modeller Intern', 'Oct - Dec 2023']],
        text: ['A coffee shop you visit in a headset. I worked on the 3D, the UX and the ideas.'],
        links: [['See Central Perk', 'central-perk']] },
    ]],
    ['Education', [
      { what: 'VietnamMarcom Academy', roles: [['CMO Marketing Manager course', 'Sep - Nov 2024']] },
      { what: 'RMIT University Vietnam', roles: [['Bachelor of Design (Digital Media)', 'Feb 2020 - Apr 2024']] },
    ]],
  ],
};

// What a visitor may need. Picking one changes the site's skin (see "The three skins" in static/style.css) and marks three projects.
// ask: the button. title, text: the answer, under HOME.still, the small line that stays while the title changes. Women's Aid lies beside these titles: keep them calm. first: the prepared first line of a message. picks: the three projects to start with, in order.
export const NEEDS = {
  concept: { ask: 'New ideas', title: "Here's a hand.", text: 'Words got stuck, so a hand came out. A shoe became a skyline. A date went into orbit.', first: 'Hi An, our team needs ad ideas. The role is ', picks: ['close-up', 'creative-concepts', 'tinder-passport'] },
  visuals: { ask: 'New visuals', title: 'No two alike.', text: 'A film for Adidas, signs for Red Bull, a hand for Close-Up. Each in its own skin.', first: 'Hi An, our team needs ad visuals. The role is ', picks: ['adidas-custom', 'brand-screens', 'close-up'] },
  designer: { ask: 'A new designer', title: 'Idea included.', text: 'One person for the idea and the design. One less meeting.', first: "Hi An, we're looking for a full-time designer. The role is ", picks: ['brand-screens', 'adidas-custom', 'close-up'] },
};
export const HOME = {
  // The hero line is true to the letter: An's own print ad for The North Face, a school project. A press on the words shows it.
  offer: ['I turned a ', 'shoe into Saigon', '.'], plain: 'I make ads: idea and design.',
  peek: { pic: 'shoe-ad', alt: "An's print ad for The North Face: a shoe whose upper is the Saigon skyline, with one red tower", text: 'My print ad for The North Face. Idea and drawing, both mine. School project.', link: 'See the ad' },ask: 'What do you need?', still: 'Good timing.',
  names: 'Junior Graphic Designer, TPF Vietnam',
  start: 'Short on time? Start with the hand.', // the folder, before anything is picked
  stamps: ['Start here', 'Then this', 'And this'],
  clear: 'Start over', more: 'More about me',
};
// The facts a recruiter looks for first. short: also shown on phones in the folder.
// later: the work and education lists below say it, so the top of About leaves it out
export const GLANCE = [
  { k: 'Open to', v: 'A full-time role: concept and design', short: 'A full-time role' },
  { k: 'Now', v: 'Junior Graphic Designer, TPF Vietnam, Jun 2025 - Present', short: 'Junior Graphic Designer, TPF Vietnam' },
  { k: 'Before', later: true, v: 'Concept Provider Intern, Happiness Saigon, May - Aug 2024', short: 'Concept Provider Intern, Happiness Saigon' },
  { k: 'Award', v: 'Bronze winner, Vietnam Young Lions 2023, Student league' },
  { k: 'Degree', later: true, v: 'Bachelor of Design (Digital Media), RMIT', short: 'Bachelor of Design (Digital Media), RMIT' },
  { k: 'Languages', v: 'Vietnamese (native), English (professional working proficiency)' },
  { k: 'Based in', v: PERSON.place },
];

// The three rooms, in menu order. Each project belongs to one room only.
// hero: the picture at the top of the room's page, never the same as its first card
// title: the big title on the room's own page, when it is not the short name. tag: finishes that title. sell: the line under it. desc: for search engines
// skin: soft = blush | haze | sky | cream | lilac, loud = violet | cobalt | ink (see "skins" in static/style.css)
export const FIELDS = [
  {
    slug: 'advertising', short: 'Ads', title: 'Ad visuals', tag: 'that sell', line: 'Ad visuals that sell', skin: 'violet', pic: 'closeup-four', hero: 'adidas-look', top: 3, // the first 3 are shown larger, the first one largest
    sell: 'Toothpaste, team shirts, a date in space. What do you sell?',
    desc: 'Ad visuals that sell: campaign ideas, films, web banners and print ads by An Bui, from Close-Up and Adidas to Red Bull and Tinder.',
    projects: ['close-up', 'adidas-custom', 'brand-screens', 'tinder-passport', 'creative-concepts', 'womens-aid'],
  },
  {
    slug: '3d', short: '3D', tag: 'to walk around', line: 'Ideas you can walk around', skin: 'blush', pic: 'central-perk-cover', hero: 'rozy-cover', heroFocus: '53% 30%', top: 1,
    sell: 'Almost nothing in here is real. Come in anyway.',
    desc: 'Ideas you can walk around: a café in VR, a ruined world and a rose on the runway. 3D work by An Bui, Creative Designer.',
    projects: ['central-perk', 'post-apocalyptic', 'rozy-walks'],
  },
  {
    slug: 'experimental', short: 'VJ', title: 'Live', tag: 'and loud', line: 'Ideas that misbehave', skin: 'cobalt', pic: 'glitch-cover', hero: 'rabbit-cover',
    sell: 'There is no undo in a live show. I like that.',
    desc: 'Ideas that misbehave: live visuals and projection mapping by An Bui, with a glitch, a gummy mushroom, a rabbit and a butterfly.',
    projects: ['glitch-vj', 'mushroom-mapping', 'rabbit-vj', 'space-love-story'],
  },
];

// The walk through all projects: each page ends with the next one. A visitor's three picks come first (see NEEDS).
export const WALK = ['close-up', 'adidas-custom', 'brand-screens', 'tinder-passport', 'creative-concepts', 'womens-aid', 'central-perk', 'post-apocalyptic', 'rozy-walks', 'glitch-vj', 'mushroom-mapping', 'rabbit-vj', 'space-love-story'];

// made: what kind of work it is, said honestly on every card. go: the button on the room's page. cta: the main button, when it is not the first film or book
// camo: five colours from the work itself. The chameleon hides in it: they colour the lines, the stripes and the curtain of the project's page
// strip: the case in four lines: brief, idea, part (An's own), proof. Leave a line out when there is no fact for it. credits: the small row under it
// front: a phone banner that stands in front of the cover, on the card and on the project's page
// whole: show the whole cover on this colour, never cropped. pair: a second drawing beside the cover on the short, wide card on Home. alt: describes the cover at the top of the project's page.
// focus: which part of the cover stays in view when it is cropped, as 'x y'
// blocks: ['h', heading, sentence] ['p', text] ['film', file, phone file, poster] ['video', url, poster, label] ['site', url, name, pictures] ['link', label, url]
//   ['row', [[file, alt]]] pictures of one height   ['banner', file, alt] a web banner with its phone version   ['phones', [[file, alt]], name] phone banners
// kind: a short line under the role, only when it adds something. full: the whole story, for search engines and the chat
//   ['grid', [files], label]   ['lead', { media, h, p, flip }] a picture, film or book with words beside it; media is ['img', file, alt], ['video', ...] or ['book', url, poster, label]
//   ['fit', {...}] one banner on a wide screen and on a phone, with numbers on its parts   ['reel', [[file, alt]], name] banners of every shape in one row to drag
//   ['walk', film, poster, button, heading, sentence] a silent recording with words beside it
//   ['notes', [[title, text]]]   ['moments', [[file, second, caption, alt]]] stills of the film above: a press plays it from there   ['proof', {...}] the award   ['jump', [[label, id]]]   ['ads', [[file, caption, alt, line]]]   ['jacket', url, title, label, skin, line] a book that waits closed   ['skin', skin] starts a new section
export const PROJECTS = {
  'adidas-custom': {
    hue: 0, camo: '#FF8A3D #FFB27A #4FD0C8 #F7D9B0 #FF6B6B',
    title: 'Adidas, Made to Order', role: 'Storyboard, editing, music', kind: 'Made at TPF Vietnam', made: 'Client work', go: 'Watch the Adidas film', skin: 'ink', cover: 'adidas-look', focus: '50% 45%',
    slogan: 'Your brand. Your colours. Your adidas.', desc: '',
    full: 'Made at TPF Vietnam for the Adidas Custom site, Australia. Your brand. Your colours. Your adidas. The player stays. The kit keeps changing. Storyboard, editing and music by me.',
    strip: { brief: 'The main showcase film for the Adidas Custom site in Australia.', part: 'Storyboard, editing and music.', proof: 'My film plays at the top of the Adidas Custom site.' },
    blocks: [
      ['film', 'adidas-film', 'adidas-film-phone', 'adidas-cover'],
      ['h', 'New kit, new skin', 'The player stays. The kit keeps changing.'],
      ['moments', [
        ['adidas-shot-1', 10.4, 'One shirt.', 'A player in a maroon Adidas shirt'],
        ['adidas-shot-2', 13.6, 'Pick a colour.', 'The colour picker, with orange sleeves on a grey shirt'],
        ['adidas-shot-3', 17.2, 'Pick a kit.', 'A wall of shirts, jackets and shorts'],
        ['adidas-shot-4', 19.8, 'New skin.', 'The player in a pink shirt with purple sleeves'],
      ]],
      ['h', 'Where it plays'],
      ['site', 'https://adidascustom.com.au/', 'Adidas Custom', { top: 'adidas-page-top', loop: 'adidas-loop', rest: 'adidas-page', note: 'Pictures of the page, December 2026. My film plays at the top.' }],
    ],
  },
  'brand-screens': {
    hue: 160, camo: '#FF4D5E #5FB0FF #FFC23D #8FE3F5 #FF8A3D',
    title: 'From Sports Fan to Cart', role: 'Web banners, TV screens, signage', kind: 'Made at TPF Vietnam', made: 'Client work', go: 'See the five brands', skin: 'cobalt', story: 'haze', cover: 'rb-store-1', focus: '70% 50%', front: 'rb-truefans-phone',
    alt: 'Fans walking past the Red Bull Ampol Racing store at the track',
    frontAlt: 'Phone banner: Only for the true fans',
    desc: 'Five sports brands, one job: get fans to grab the merch.',
    full: 'Made at TPF Vietnam for Red Bull, Holden, WAU, Penrite and Motorsport Outlet Store. Five sports brands, one job: get fans to grab the merch.',
    cta: ['See the banners', '#red-bull'],
    strip: { brief: 'Turn the fans of five sports brands into merch buyers.', idea: 'For Red Bull: one look, from web banner to signage at the track.', part: 'The whole layout: where the price and the clothes go, and which colours fit the brand. The words and product pictures came from others.', proof: 'See it at the track, in the Red Bull Ampol Racing store.' },
    blocks: [
      ['jump', [['Red Bull', 'red-bull'], ['Holden', 'holden'], ['WAU', 'wau'], ['Penrite', 'penrite'], ['Motorsport Outlet Store', 'mos']]],
      ['h', 'Red Bull', '', 'red-bull'],
      // where: the numbers on the two banners, as [across %, down %] on the wide one and on the phone one
      ['fit', { file: 'rb-truefans', alt: 'Red Bull Ampol Racing web banner: Only for the true fans, Whincup 7X champion tee, $65', h: 'Same parts, new places', parts: [
        ['The headline', 'Wide screen: on the left. Phone: on top.', [2.2, 56], [6, 33]],
        ['The clothes', 'In the middle, front and back, on both.', [62.5, 62], [91, 66]],
        ['The price', 'Next to the shirt, on both.', [33.4, 32], [6, 71]]] }],
      ['reel', [['rb-trackside', 'Web banner: Trackside style starts here'], ['rb-bathurst-phone', 'Phone banner: Gear up for Bathurst'], ['rb-polo-phone', 'Phone banner: Cap and polo set'], ['rb-flannel', "Web banner: Fresh flannel vibes, Dixxon's new arrivals"], ['rb-outfit-phone', 'Phone banner: Upgrade your outfit'], ['rb-legacy-phone', 'Phone banner: Legacy of excellence framed print'], ['rb-trackside-phone', 'Phone banner: Trackside style'], ['rb-eofy', 'Web banner: EOFY sale is on'], ['rb-eofy-phone', 'Phone banner: EOFY sale is on'], ['rb-flannel-phone', 'Phone banner: Fresh flannel vibes']], 'More Red Bull banners'],
      ['skin', 'cream'],
      ['h', 'Off the screen', 'Same look, full size: TV screens and signage at the track.'],
      ['row', [['rb-store-3', 'The Red Bull Ampol Racing store from above, with a TV screen showing the Legends range'], ['rb-store-2', 'The Red Bull Ampol Racing store at the track, with a TV screen showing watches']]],
      ['link', 'Open the Red Bull page', 'https://tpf.com.au/red-bull-ampol-racing-2/'],
      ['skin', 'blush'],
      ['h', 'Holden', '', 'holden'],
      ['banner', 'holden-watch', 'Holden Legends web banner: HSV Speed Master chronograph, a masterpiece of time'],
      ['row', [['holden-wallet', 'Web banner: Premium HSV wallet'], ['holden-tradie', 'Web banner: Elevate your summer wardrobe with Tradie underwear'], ['holden-range-phone', 'Phone banner: New range is here'], ['holden-wallet-phone', 'Phone banner: Premium HSV wallet'], ['holden-tradie-phone', 'Phone banner: Tradie underwear']], 'wide-only'],
      ['phones', [['holden-watch', 'HSV Speed Master chronograph'], ['holden-range', 'New range is here'], ['holden-wallet', 'Premium HSV wallet'], ['holden-tradie', 'Tradie underwear']], 'Holden'],
      ['link', 'Open the Holden page', 'https://tpf.com.au/holden-legends/'],
      ['skin', 'sky'],
      ['h', 'WAU', '', 'wau'],
      ['banner', 'wau-movement', 'Walkinshaw Andretti United web banner: Designed for movement, styled for expression'],
      ['row', [['wau-style', "Web banner: Elevate your style with Mostert's new arrivals"], ['wau-style-phone', "Phone banner: Mostert's new arrivals"]], 'wide-only'],
      ['phones', [['wau-movement', 'Designed for movement'], ['wau-style', "Mostert's new arrivals"]], 'WAU'],
      ['skin', 'cream'],
      ['h', 'Penrite', '', 'penrite'],
      ['banner', 'penrite-bundle', 'Penrite Racing web banner: Polo and cap bundle deal'],
      ['phones', [['penrite-bundle', 'Polo and cap bundle deal']], 'Penrite'],
      ['skin', 'lilac'],
      ['h', 'Motorsport Outlet Store', '', 'mos'],
      ['banner', 'mos-cooler', 'Motorsport Outlet Store web banner: Free Red Bull Ampol Racing can cooler with any order'],
      ['phones', [['mos-cooler', 'Free can cooler with any order']], 'Motorsport Outlet Store'],
      ['row', [['mos-new-products', 'Motorsport Outlet Store web banner: 60+ new products added to site, up to 70% off']], 'second'],
    ],
  },
  'tinder-passport': {
    hue: 320, camo: '#FF6B8B #8FC7FF #FFC4D6 #5FE0F0 #FFB27A',
    title: 'Tinder Passport in Space', role: 'My idea, my presentation', made: 'Personal idea', go: 'Match with an astronaut', skin: 'cobalt', cover: 'tinder-cover', focus: '50% 25%',
    desc: 'Long distance? Try 400 kilometres, straight up.',
    full: 'Pitched during my internship at Happiness Saigon. Long distance? Try 400 kilometres, straight up. Tinder Passport matches young Vietnamese adults with astronauts.',
    cta: ['See the idea', '#idea'],
    // The words and pictures come from An's concept book, February 2025
    strip: { brief: 'Show that with Tinder Passport, a connection knows no borders.', idea: "Find a match in the last place you'd look: space.", feedback: 'The creative director at Happiness Saigon gave feedback that helped shape it.' },
    credits: [['Pitched', 'During my internship at Happiness Saigon']],
    blocks: [
      ['h', 'Take it to the sky', 'Tinder Passport matches young Vietnamese adults with astronauts.', 'idea'],
      ['row', [['tinder-astronaut', 'An astronaut looking at a phone in a space station', 'Astronauts use Tinder Passport from space.'], ['tinder-cafe', 'An astronaut and a young woman in a café', 'A real connection crosses any border.']]],
      ['skin', 'violet'],
      ['h', 'One idea, six places'],
      ['steps', [
        ['tinder-filter', 'Space Match Filter', 'A profile filter that lets you match with astronauts.', 'Two phones: the Space Match Filter and the profile of Orion, 30, an astronaut'],
        ['tinder-live', 'A live swipe', 'Astronauts swipe from space in a live stream, and passers-by swipe back.', 'A live stream: an astronaut on a phone, next to a Tinder profile'],
        ['tinder-billboard', 'Billboard live stream', "The astronaut writes the match's name on a flag, live on a billboard.", 'A billboard at night: an astronaut plants a flag that says Linh and Ryan'],
        ['tinder-post', 'User-generated content', 'Couples post their dates. People start talking.', 'A post: in a relationship with Orion Chase'],
        ['tinder-series', 'YouTube Q&A series', 'The couples answer questions, and more people try the filter.', 'A couple on YouTube: a young woman and an astronaut'],
        ['tinder-reward', 'Matching reward', 'After a year of dating, the couple wins a trip to a space centre.', 'The couple in astronaut suits, laughing'],
      ]],
      ['p', 'The people in these pictures are made with AI.'],
    ],
  },
  'close-up': {
    hue: 80, camo: '#FF7A4D #FF5FA8 #7EE2A0 #FFC23D #FFB4C8',
    title: 'Let Close-Up Be Your Second Chance', role: 'Art Director, Video Creator', badge: 'Bronze winner, Vietnam Young Lions 2023, Student league', award: 'closeup-bronze-card', frames: ['closeup-peace', 'closeup-wave', 'closeup-flowers'], kind: 'Bronze winner, Vietnam Young Lions 2023, Student league', made: 'Competition', go: 'See the Bronze winner', skin: 'violet', cover: 'closeup-cover', focus: '50% 0%', heroPic: 'bloom-close-up',
    alt: 'A scene from the film: a hand comes out of a mouth and makes a peace sign',
    desc: "Gen Z had the words. They just couldn't get them out. So we sent a hand.",
    full: "Vietnam Young Lions 2023 - RAY team - Bronze winners. Gen Z had the words. They just couldn't get them out. So we sent a hand.",
    strip: { brief: 'Help Gen Z get closer to the one they love, with Close-Up.', idea: 'The words get stuck. So a hand comes out of the mouth instead.', part: 'Art Director and Video Creator, with Vu Phuong Nhung, Copywriter and Illustrator.', proof: 'Bronze winner, Vietnam Young Lions 2023, Student league' },
    credits: [['Category', 'Film & Integrated'], ['Team', ['RAY team', 'Bui Vu Thien An (Design - Digital Media major) - Art Director, Video Creator', 'Vu Phuong Nhung (Professional Communication major) - Copywriter, Illustrator']]],
    blocks: [
      ['video', 'https://player.vimeo.com/video/864795318', 'closeup-cover', 'Play the film', '50% 100%'],
      ['h', 'The insight', 'Gen Z fears rejection. Worse, they fear it gets awkward, and the person slowly drifts away.'],
      ['lead', { media: ['book', 'https://online.fliphtml5.com/adgbw/rrzi/', 'closeup-summary', 'Open the campaign book'], h: 'The campaign book', p: 'One film, social posts, Instagram bumper ads and a TikTok filter.', flip: true }],
      ['proof', { h: 'The award', plaque: ['closeup-bronze', 'The bronze plaque from Vietnam Young Lions 2023'],
        pull: ['The preliminary jury called the hand coming out of the mouth ', 'interesting and unique.'], p: 'Pitched to about 400 people and 9 creative directors, from agencies like Ogilvy and Publicis.',
        pics: [['closeup-jury-1', 'The preliminary jury', 'Preliminary round juries', '50% 13%', 1.6], ['closeup-jury-2', 'The final round jury', 'Final round juries', '50% 13%', 1.6], ['closeup-award', 'Announced by RMIT', 'The announcement of the Bronze by RMIT University Vietnam', '0 50%', 1]],
        link: ['View this project on the RMIT Student Online Showcase', 'https://www.rmitvn-showcase.com/scd/student-award/en/let-close-up-be-your-second-chance'] }],
    ],
  },
  'creative-concepts': {
    hue: 320, camo: '#FF5FA8 #FFB4D2 #FF6B6B #DDB6FF #8FC7FF',
    title: 'Creative Concepts for Advertising', role: 'Both ideas are mine', made: 'School project', go: 'See both print ads', skin: 'haze', story: 'cream', cover: 'haven', pair: 'north-face-drawing', whole: '#FFDDEB', alt: "Print ad for Women's Aid: one shoe on an empty chair, one on the floor. Home is not always haven.",
    desc: "Two print ads. In one, a shoe becomes a skyline. The other speaks up for Women's Aid.",
    full: "Individual school project. Two print ads. In one, a shoe becomes a skyline. The other speaks up for Women's Aid.",
    cta: ['See both print ads', '#ads'],
    credits: [['Project', 'Individual school project']],
    strip: { idea: [['The North Face', 'The shoe becomes the skyline.'], ["Women's Aid", 'Home is not always haven.']], part: 'Both ideas are mine, drawn in Illustrator.' },
    blocks: [ // Women's Aid is about abuse: calm colours, no lines
      ['h', 'The final outcome', '', 'ads'],
      ['ads', [['concept-north-face', 'The North Face, print ad.', 'The North Face print ad: a shoe drawn as the Saigon skyline', "Don't just wear the shoes. Wear the view."], ['concept-womens-aid', "Women's Aid, print ad.", "Women's Aid print ad: Home is not always haven"]]],
      ['jacket', 'https://online.fliphtml5.com/cfbdi/deyf/', 'The execution', 'Open the concept book', 'haze', 'Two brands, two print ads.'],
    ],
  },
  'womens-aid': {
    quiet: true, // its idea stays small and calm
    title: "Women's Aid Campaign", role: 'Designer', made: 'School project', go: 'See the campaign', skin: 'sky', story: 'cream', cover: 'womens-aid-1', focus: '50% 62%', heroFocus: '50% 0%',
    alt: "The first carousel ad of the Women's Aid campaign",
    desc: 'Children copy what they see. This campaign asks people to act before violence starts to look normal.',
    full: 'Creative Advertising (school project) - Digital Postcard Campaign - The Ocean Team. Children copy what they see. This campaign asks people to act before violence starts to look normal.',
    cta: ['See the campaign', '#ads'],
    strip: { brief: "A digital postcard campaign for Women's Aid.", idea: "Don't let children normalise domestic violence.", part: 'Designer: 6 carousel ads for Facebook and 1 bumper ad for YouTube.' },
    credits: [['Course', 'Creative Advertising'], ['Team', ['The Ocean Team', 'Hua Huynh Thy', 'Bui Vu Thien An', 'Le Vo Huong Huyen', 'Vu Phuong Nhung']], ['Lecturer', 'Soumik Parida']],
    blocks: [
      ['h', 'Carousel ads', '', 'ads'],
      ['grid', ['womens-aid-1', 'womens-aid-2', 'womens-aid-3', 'womens-aid-4', 'womens-aid-5', 'womens-aid-6'], 'Carousel ad'],
      ['lead', { media: ['img', 'womens-aid-facebook', 'The carousel on Facebook'], h: 'In the feed', p: 'The carousel on Facebook.', button: ['Open the campaign book', 'https://online.fliphtml5.com/cfbdi/rzsu/'] }],
      ['lead', { media: ['video', 'https://www.youtube-nocookie.com/embed/x1vMnsjf9ew', 'womens-aid-3', 'Play the bumper ad'], h: 'Bumper ad', p: 'One short film for YouTube.', flip: true }],
    ],
  },
  'post-apocalyptic': {
    hue: 160, camo: '#8FC7FF #BFD7FF #DDB6FF #9FE8E0 #F7D9B0',
    title: 'Post-Apocalyptic World', role: '3D Modeller, VFX Artist', made: 'School project', go: 'Enter the ruins', skin: 'sky', cover: 'apocalypse-cover', close: [1.35, '62% 12%'],
    desc: 'The end of the world, modelled by hand.',
    full: 'Digital Media Studio 5 (school project) - A VFX scene - The Powerpuff Girls team. The end of the world, modelled by hand. I worked on the 3D and the VFX.',
    credits: [['Project', 'One VFX scene for Digital Media Studio 5']],
    strip: { idea: 'Wide shots for the scale. One ruined house to hold your eye.', part: '3D Modeller and VFX Artist, in The Powerpuff Girls team.' },
    blocks: [
      ['video', 'https://www.youtube-nocookie.com/embed/cWa69Viu-vE', 'apocalypse-cover', 'Play the scene'],
      ['lead', { media: ['video', 'https://www.youtube-nocookie.com/embed/78Nmq3ADzuY', 'apocalypse-model', 'Play the breakdown'], h: 'The VFX breakdown', p: 'The end of the world, layer by layer.' }],
      ['lead', { media: ['book', 'https://online.fliphtml5.com/cfbdi/yary/', 'apocalypse-compositing', 'Open the process document'], h: 'The process document', p: 'How to build a ruin, page by page.', flip: true }],
    ],
  },
  'space-love-story': {
    hue: 320, camo: '#FF4FB8 #C77DFF #5FE0F0 #FF9AD5 #8F9BFF',
    title: 'A Butterfly for the Moon', role: 'VJ visuals, Blender and Resolume', made: 'School project', go: 'Fly to the moon', skin: 'ink', cover: 'space-cover', close: [1.7, '50% 10%'],
    desc: 'Cuội misses his wife, who lives on the moon.',
    full: 'Realtime Events (individual school project). Cuội misses his wife, who lives on the moon. I retold their story with a butterfly.',
    strip: { idea: 'Cuội becomes a butterfly and flies to where he belongs.', part: 'VJ visuals, made on my own in Blender and Resolume.' },
    credits: [['Project', 'Individual school project, Realtime Events course'], ['Music', '"LoveSigns" by Makaih Beats']],
    blocks: [
      ['h', 'The love story', 'In the Vietnamese folk tale, Cuội longs for Hằng Nga on the moon. Here he is a butterfly, a symbol of lasting love. He flies over the full moon, then lands on it, alone.'],
      ['video', 'https://www.youtube-nocookie.com/embed/huzheLuI8W4', 'space-cover', 'Play the visuals'],
      ['h', 'The making'],
      ['row', [['space-modifiers', 'Blender geometry setup', 'Many objects, one setup: geometry modifiers in Blender.'], ['space-shading', 'Blender shading nodes', 'Shading, node by node.', 1.2, '50% 0%']]],
    ],
  },
  'rozy-walks': {
    hue: 320, camo: '#FF7FA8 #FFB4C8 #DDB6FF #C77DFF #FFC4A8',
    title: 'Rozy Walks', role: '3D character design and animation', made: 'School project', go: 'Watch her walk', skin: 'blush', cover: 'rozy-cover', close: [1.8, '52% 30%'],
    desc: 'Half rose, half runway. I taught her to walk.',
    full: 'Digital Media Studio 3 (individual school project) - 3D Character Design. Half rose, half runway. I designed her, built her and taught her to walk.',
    strip: { idea: 'A rose for a head, and a walk made for the runway.', part: 'Everything: character design, 3D model and animation.' },
    credits: [['Project', 'Individual school project, Digital Media Studio 3'], ['Tools', 'Blender, Illustrator, Substance Painter']],
    blocks: [
      ['video', 'https://www.youtube-nocookie.com/embed/-Ax4t2Oh_8I', 'rozy-cover', 'Play the walk'],
      ['lead', { media: ['book', 'https://online.fliphtml5.com/cfbdi/hfxt/', 'rozy-rig', 'Open the process book'], h: 'The process', p: 'From rose to runway, page by page.' }],
    ],
  },
  'central-perk': {
    hue: 0, camo: '#FF8A3D #FFD166 #7EE2A0 #FF6F61 #F7B7A3',
    title: 'Central Perk\u00a0- The Experience', role: '3D, UX, Ideation', kind: 'JK Technologies', made: 'Internship', go: 'Visit the café', skin: 'cream', cover: 'central-perk-cover',
    desc: 'The sofa is free. Put on a headset and sit down.',
    full: 'The PC/VR Experience - 3D Modeller Intern - JK Technologies. The sofa is free. Put on a headset and sit down.',
    strip: { brief: 'A coffee shop you can visit on PC or in VR.', idea: "You're the new waiter. Gunther left cryptic notes in a café full of secrets.", part: '3D, UX and ideation, in a team of four.', proof: 'Tested with real people.' },
    credits: [['Project', 'The PC/VR Experience'], ['Role', '3D Modeller Intern, JK Technologies'], ['Team', ['An Bui - 3D, UX, ideation', 'Nhi Tran - UI/UX, sound, 2D graphics', 'Quan Nguyen - UX, interaction, 2D graphics', 'An Phan - 3D, visuals, DX (digital experience)']]],
    blocks: [
      // Cut from the team's own recording. It has no sound.
      ['walk', 'central-perk-film', 'central-perk-film', 'Walk through the café', 'Your first shift', 'Follow a new waiter in: a note on the door, a note on the counter, and a scrapbook to flick through.'],
      ['row', [['central-perk-2', 'Central Perk project detail', 'In the café.'], ['central-perk-3', 'User testing during implementation', 'A player in the café, during user testing.']]],
      ['h', 'The whole project', '', 'page'],
      ['site', 'https://www.behance.net/gallery/187436979/Central-Perk-The-PCVR-Experience', 'Central Perk', { pages: ['perk-page-1', 'perk-page-2', 'perk-page-3', 'perk-page-4'], note: 'Pictures of our Behance page. Open page takes you to the live one.' }],
    ],
  },
  'glitch-vj': {
    hue: 80, camo: '#FF4FD0 #5CF08A #FFE14D #5FE0F0 #FF8A3D',
    title: 'Long Live the Glitch', role: 'VJ effects player', made: 'School project', go: 'Watch it break', skin: 'violet', cover: 'glitch-cover', close: [1.7, '45% 15%'],
    desc: '26 minutes of beautiful errors, live.',
    full: 'Live VJ performance, 26 min - Team Cá mòi ba con cú (school project). 26 minutes of beautiful errors, live. DJ Kiim broke the music. Linh, Quang and I broke the picture.',
    credits: [['Project', 'A live VJ performance, 26 minutes long'], ['Team', 'Cá mòi ba con cú']],
    strip: { idea: 'In mid-90s electronic music, the glitch became the point. We gave it a screen.', part: 'VJ effects player in Resolume, with Linh, Quang and DJ Kiim.' },
    blocks: [
      ['video', 'https://www.youtube-nocookie.com/embed/ybXWMWi5z6k', 'glitch-cover', 'Play the full performance'],
      ['lead', { media: ['img', 'glitch-showcase', 'The performance in the RMIT showcase'], h: 'On display', p: 'Picked by RMIT for its school showcase, 4 April 2023.' }],
    ],
  },
  'mushroom-mapping': {
    hue: 160, camo: '#FF4D6D #5F8BFF #5FE0F0 #FF8AD0 #C9A0FF',
    title: 'The Gummy Mushroom Show', role: '3D animation, VJ, model making', made: 'School project', go: 'See the mushroom glow', skin: 'violet', cover: 'mushroom-close', focus: '50% 0%',
    desc: 'A gummy brand, a handmade mushroom and a projector.',
    full: 'Projection mapping - School project - The Smurfs team. A gummy brand, a handmade mushroom and a projector. I built the mushroom, animated in 3D and played the visuals live.',
    strip: { brief: 'A projection mapping show for a gummy brand.', idea: 'Skip the flat screen. Project onto a handmade mushroom.', part: 'Built the mushroom, made 3D assets and played the visuals live, in a team of three.' },
    credits: [['Team', ['The Smurfs team', 'An Bui', 'Yen Linh', 'Hoai Nga']], ['Tools', 'Blender, After Effects and Resolume'], ['Music', 'PARADIGM - Finally Free (Linn Friberg)']],
    blocks: [
      ['video', 'https://player.vimeo.com/video/865267863', 'mushroom-close', 'Play the projection', '50% 0%'],
      ['h', 'The projection', 'A model you can touch, wearing light you cannot.'],
    ],
  },
  'rabbit-vj': {
    hue: 160, camo: '#5FB0FF #5FE0F0 #BFD7FF #8F9BFF #FF8AD0',
    title: 'The Great Rabbit Escape', role: 'VJ player', made: 'School project', go: 'Follow the rabbit', skin: 'cobalt', cover: 'rabbit-cover', close: [1.8, '50% 45%'],
    desc: 'One rabbit, one lab capsule, five minutes to get home.',
    full: 'Live VJ performance, 5 min - The Heli Team (school project). One rabbit, one lab capsule, five minutes to get home.',
    credits: [['Project', 'A live VJ performance, 5 minutes long'], ['Team', 'The Heli Team']],
    strip: { idea: 'A rabbit breaks out of a lab capsule and heads home.', part: 'VJ player in Resolume Arena, in a team of five.' },
    blocks: [
      ['video', 'https://www.youtube-nocookie.com/embed/DTBeRpahZco', 'rabbit-cover', 'Play the performance'],
      ['h', 'The set', 'Five of us picked the track, matched every asset to one look, then mixed the scenes live in Resolume Arena.'],
    ],
  },
};

export const BRAND = {
  slug: 'creative-assets', title: 'The Creative Assets', short: 'Personal branding', line: 'The chameleon behind it all', skin: 'lilac',
  // Headline, sentence, punchline. The sentence and the punchline break between their items.
  about: ['New brief, new skin.', ["I'm An.", 'I turn advertising ideas into art,', 'whether it is a poster, a video', 'or an experience you can see, hear and play.'], ['The style changes.', 'The idea leads.']],
  concept: 'New brief, new skin. Always the same two letters. Everything else can change.',
  why: "It never asks the forest to change. It changes. That's how I meet any challenge.", // About, under Why a chameleon?
  parts: [
    ['A', "A is for An, and the chameleon's head."],
    ['B', 'B is for Bui, and the body that follows.'],
  ],
  // The brand book. The slides are drawn by brand() in build.mjs; the colours are the ones in static/style.css.
  lead: 'Everything the chameleon wears.',
  book: {
    idea: ['New brief, new skin', 'Always the same two letters. Everything else can change.'],
    logo: ['A + B = chameleon', ['A is for An, and the head.', 'B is for Bui, and the body.', 'Both are drawn from circles.']],
    moods: ['Two moods', ['Soft whispers.', 'Loud shouts.']],
    skins: ['Pick a skin', 'One chameleon, eight skins.'],
    voices: ['Two voices', [['Anton', 'Anton shouts.'], ['Lexend', 'Lexend explains.']]],
    stripes: ['The stripes', "The chameleon's skin, unrolled."],
    wild: ['Out in the wild', 'Mockups'],
  },
  soft: [['Blush', '#FFDDEB'], ['Haze', '#DDE2FF'], ['Sky', '#D9ECF5'], ['Cream', '#FBE3CC'], ['Lilac', '#F0D3E8']],
  loud: [['Violet', '#4A1590'], ['Cobalt', '#2418A8'], ['Orange', '#FF8A3D'], ['Pink', '#FF5FA8'], ['Amber', '#FFC23D'], ['Cyan', '#5FE0F0']],
  // [background, turn of the head's hue, turn of the body's hue]. On soft skins only strong brand hues: red, cobalt, violet, magenta.
  // The light group comes first, then the dark one; each starts with the main skin.
  skins: [['cream', 0, 0], ['sky', -128, 128], ['haze', -40, 12], ['blush', -85, 75], ['violet', 0, 0], ['violet', 80, 80], ['violet', 160, 160], ['violet', 320, 320]],
  mockups: [
    ['mock-web', 'This website on a laptop and a phone, on a sunlit office desk'], ['mock-cards', 'Business cards, front and back, on an office desk in natural light'],
    ['mock-poster', 'A framed poster, New brief, new skin, on a sunlit wall above a wooden cabinet'], ['mock-stickers', "Stickers with the chameleon's colour sets, on an office desk in natural light"],
  ],
};

// The chat, bottom left on every page. Its rules are in api/chat/gemini.js and its fixed replies in api/chat/replies.js.
export const CHAT = {
  button: 'Ask about An', title: 'Ask me about An', placeholder: 'Type your question',
  hello: "Hi! I'm An's chameleon. Ask me about An's work, skills or career, in English or Vietnamese.",
  ideas: ['Who is An?', 'What job is An looking for?', 'Dự án nào nổi bật nhất?'],
  note: "Answers come from Google's Gemini AI and can be wrong. Questions are saved and shared with Google, so leave out private details.",
};

// The message form at the bottom of every page. {email} becomes the address above.
export const NOTE = {
  name: 'Your name', email: 'Your email', message: 'Your message', send: 'Send to An',
  why: PERSON.closing,
  open: 'Open to a full-time role.', again: 'Now show me your brief.', // again: the end of the walk through all the work
  help: 'Two lines will do: the role, the team and the city.', unfinished: 'Please finish the first line, then send it.',
  sent: 'Thank you! Your message is on its way to An.',
  busy: 'That is a lot of messages. Please try again later, or email {email}.',
  wrong: 'Please check your email address and try again.',
  failed: "Your message didn't go through. Please try again, or email {email}.",
};
