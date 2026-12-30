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
  motto: 'A chameleon, since I can adapt to any new challenge!',
  bio: 'Mockups, 2D, 3D and video, in whatever skin the idea needs.',
  closing: "Bring me a brand, a brief or half an idea. I'll bring the picture.",
};

export const AWARD = { text: 'Bronze winner, Vietnam Young Lions 2023, Student league', project: 'close-up' };

// The CV section on the About page.
export const CV = {
  // The award opens the section, in its own panel with the plaque. Its title is AWARD.text, split after the first comma.
  award: { role: 'Art Director', when: 'Mar - Apr 2023', pic: 'closeup-bronze-card', alt: 'The bronze plaque from Vietnam Young Lions 2023',
    text: ['One idea, 60 seconds of film, one Bronze.', 'Pitched to about 400 people and 9 creative directors, from agencies like Ogilvy and Publicis.'] },
  // Skills, each one backed by a project here or by An's CV
  skills: [
    ['Ideas', ['Campaign concepts', 'Visual storytelling', 'Storyboards', 'Pitching ideas', 'Brand research']],
    ['Design craft', ['Graphic design', 'Film editing', '3D modelling', 'Live visuals']],
    ['Software', ['Photoshop, Illustrator', 'Premiere, After Effects', 'Blender, Substance Painter', 'Figma, Google Slides', 'Resolume']],
    ['AI tools', ['Claude', 'ChatGPT', 'Magnific']],
    ['Languages', ['Vietnamese (native)', 'English (professional working proficiency)']],
  ],
  // roles: [title, dates]. links: [label, project or https address]
  timeline: [
    ['Work', [
      { what: 'TPF Vietnam', roles: [['Junior Graphic Designer', 'Jun 2025 - Present'], ['Graphic Designer Intern', 'Mar - Jun 2025']],
        text: ['Adidas: storyboard, edit and music for the main showcase film.', 'Red Bull, Holden, WAU, Penrite and Motorsport Outlet Store: web banners, TV screens and signage.', 'mber+: presentations reskinned for rugby and football clubs in the UK.'],
        links: [['See the Adidas film', 'adidas-custom'], ['See the banners', 'brand-screens']] },
      { what: 'Happiness Saigon', roles: [['Concept Provider Intern', 'May - Aug 2024']],
        text: ['Ideas for Dat Bike, Highland, Spotify and Tinder, pitched to the creative directors.', 'Research for the Phosphalugel recap video.'],
        links: [['See the Tinder idea', 'tinder-passport'], ['See the Phosphalugel post', 'https://www.linkedin.com/feed/update/urn:li:activity:7219196192449024001/']] },
      { what: 'JK Technologies', roles: [['3D Modeller Intern']],
        text: ['3D, UX and ideas for a coffee shop you visit in a headset.'],
        links: [['See Central Perk', 'central-perk']] },
    ]],
    ['Education', [
      { what: 'VietnamMarcom Academy', roles: [['CMO Marketing Manager course', 'Sep - Nov 2024']] },
      { what: 'RMIT University Vietnam', roles: [['Bachelor of Design (Digital Media)', 'Feb 2020 - Apr 2024']] },
    ]],
  ],
};

// skin: soft = blush | haze | sky | cream | lilac, loud = violet | cobalt | ink (see "skins" in static/style.css)
// whole: show the whole cover on this colour, never cropped. wide: a second crop of the cover for the short, wide card on Home. alt: describes the cover at the top of the project's page.
// focus: which part of the cover stays in view when it is cropped, as 'x y'
// blocks: ['p', text] ['h', text] ['img', file, caption, alt] ['video', url, poster, label] ['book', url, poster, label] ['link', label, url]
//   ['film', file, phone file, poster] ['wall', [[file, alt]]] ['phones', [[file, alt]]] ['trio', [[file, alt]]] ['site', url, name] ['skin', skin] starts a new section
// The three rooms, in menu order. Each project belongs to one room only.
// title: the big title on the room's own page, when it is not the short name. tag: finishes that title
export const FIELDS = [
  {
    slug: 'advertising', short: 'Ads', title: 'Ad visuals', tag: 'that sell', line: 'Ad visuals that sell', skin: 'violet', pic: 'closeup-four', top: 3, // the first 3 are shown larger, the first one largest
    projects: ['close-up', 'adidas-custom', 'brand-screens', 'tinder-passport', 'creative-concepts', 'womens-aid'],
  },
  {
    slug: '3d', short: '3D', tag: 'to walk around', line: 'Ideas you can walk around', skin: 'blush', pic: 'central-perk-cover', top: 1,
    projects: ['central-perk', 'post-apocalyptic', 'rozy-walks'],
  },
  {
    slug: 'experimental', short: 'VJ', title: 'Live', tag: 'and loud', line: 'Ideas that misbehave', skin: 'cobalt', pic: 'glitch-cover',
    projects: ['glitch-vj', 'mushroom-mapping', 'rabbit-vj', 'space-love-story'],
  },
];

// Fills up "More projects" once a room has run out, in this order.
export const FEATURED = ['close-up', 'adidas-custom', 'brand-screens', 'tinder-passport', 'post-apocalyptic', 'central-perk', 'rozy-walks', 'creative-concepts', 'mushroom-mapping', 'rabbit-vj'];

export const PROJECTS = {
  'adidas-custom': {
    title: 'Adidas, Made to Order', role: 'Storyboard, editing, music', kind: 'Showcase film for the Adidas Custom site, Australia', skin: 'ink', cover: 'adidas-cover',
    slogan: 'Your brand. Your colours. Your adidas.', desc: 'Your brand. Your colours. Your adidas. I storyboarded and cut the main showcase film.',
    marquee: ['Customise', 'colourise'],
    blocks: [
      ['h', 'The film'],
      ['film', 'adidas-film', 'adidas-film-phone', 'adidas-cover'],
      ['site', 'https://adidascustom.com.au/', 'Adidas Custom', { top: 'adidas-page-top', loop: 'adidas-loop', rest: 'adidas-page', note: 'Pictures of the page, December 2026. My film plays at the top.' }],
    ],
  },
  'brand-screens': {
    title: 'From Sports Fan to Cart', role: 'Web banners, TV screens, signage', kind: 'Red Bull, Holden, WAU, Penrite, Motorsport Outlet Store', skin: 'cobalt', story: 'haze', cover: 'rb-store-1', focus: '70% 50%',
    desc: 'Five sports brands, one job: get fans to grab the merch.',
    cta: ['See the banners', '#banners'],
    marquee: ['Red Bull', 'Holden', 'WAU', 'Penrite', 'Motorsport Outlet Store'],
    blocks: [
      ['h', 'Red Bull'],
      ['wall', [['rb-eofy', 'Red Bull Ampol Racing web banner: EOFY sale is on'], ['rb-trackside', 'Web banner: Trackside style starts here'], ['rb-truefans', 'Web banner: Only for the true fans'], ['rb-flannel', "Web banner: Fresh flannel vibes, Dixxon's new arrivals"]]],
      ['phones', [['rb-eofy', 'EOFY sale'], ['rb-bathurst', 'Gear up for Bathurst'], ['rb-polo', 'Cap and polo set'], ['rb-outfit', 'Upgrade your outfit'], ['rb-legacy', 'Legacy of excellence framed print'], ['rb-flannel', 'Fresh flannel vibes'], ['rb-trackside', 'Trackside style'], ['rb-truefans', 'Only for the true fans']]],
      ['skin', 'cream'],
      ['h', 'Off the screen'],
      ['p', 'Same look, full size: TV screens and signage at the track.'],
      ['trio', [['rb-store-3', 'The Red Bull Ampol Racing store at the track, with a TV screen showing watches'], ['rb-store-1', 'Fans walking past the store signage'], ['rb-store-2', 'The store from above, with a TV screen showing the Legends range']]],
      ['site', 'https://tpf.com.au/red-bull-ampol-racing-2/', 'Red Bull Ampol Racing', { front: 'site-red-bull' }],
      ['skin', 'blush'],
      ['h', 'Holden'],
      ['wall', [['holden-watch', 'Holden Legends web banner: HSV Speed Master chronograph, a masterpiece of time'], ['holden-wallet', 'Web banner: Premium HSV wallet'], ['holden-tradie', 'Web banner: Elevate your summer wardrobe with Tradie underwear']]],
      ['phones', [['holden-watch', 'HSV Speed Master chronograph'], ['holden-range', 'New range is here'], ['holden-wallet', 'Premium HSV wallet'], ['holden-tradie', 'Tradie underwear']]],
      ['site', 'https://tpf.com.au/holden-legends/', 'Holden Legends', { front: 'site-holden' }],
      ['skin', 'sky'],
      ['h', 'WAU'],
      ['pair', 'wau-movement', 'Walkinshaw Andretti United web banner: Designed for movement, styled for expression'],
      ['pair', 'wau-style', "Web banner: Elevate your style with Mostert's new arrivals"],
      ['skin', 'cream'],
      ['h', 'Penrite'],
      ['pair', 'penrite-bundle', 'Penrite Racing web banner: Polo and cap bundle deal'],
      ['skin', 'lilac'],
      ['h', 'Motorsport Outlet Store'],
      ['pair', 'mos-cooler', 'Motorsport Outlet Store web banner: Free Red Bull Ampol Racing can cooler with any order'],
      ['wall', [['mos-new-products', 'Motorsport Outlet Store web banner: 60+ new products added to site, up to 70% off']]],
    ],
  },
  'tinder-passport': {
    title: 'Tinder Passport in Space', role: 'My idea, my presentation', kind: 'Personal project', skin: 'cobalt', cover: 'tinder-cover', focus: '50% 25%',
    desc: 'Long distance? Try 400 kilometres, straight up. Tinder Passport matches young Vietnamese adults with astronauts.',
    marquee: ['Tinder Passport', 'in space'],
    blocks: [
      ['h', 'The Creative Concept'],
      ['book', 'https://online.fliphtml5.com/cfbdi/ptsr/', 'tinder-cover', 'Open the concept book'],
    ],
  },
  'close-up': {
    title: 'Let Close-Up Be Your Second Chance', role: 'Art Director, Video Creator', badge: 'Bronze winner, Vietnam Young Lions 2023, Student league', award: 'closeup-bronze-card', frames: ['closeup-peace', 'closeup-wave', 'closeup-flowers'], kind: 'Vietnam Young Lions 2023 - RAY team - Bronze winners', skin: 'violet', cover: 'closeup-cover', focus: '50% 0%',
    desc: "Gen Z had the words. They just couldn't get them out. So we sent a hand.",
    facts: [['Competition', 'Vietnam Young Lions 2023'], ['Category', 'Film & Integrated'], ['Award', 'Bronze']],
    team: ['Bui Vu Thien An (Design - Digital Media major) - Art Director, Video Creator', 'Vu Phuong Nhung (Professional Communication major) - Copywriter, Illustrator'],
    marquee: ['Bronze winners', 'RAY team'],
    blocks: [
      ['h', 'The film'],
      ['video', 'https://player.vimeo.com/video/864795318', 'closeup-cover', 'Play the film'],
      ['h', 'The campaign book'],
      ['book', 'https://online.fliphtml5.com/adgbw/rrzi/', 'closeup-summary', 'Open the campaign book'],
      ['h', 'The award'],
      ['img', 'closeup-bronze', 'Student League, Film & Integrated.', 'The bronze plaque from Vietnam Young Lions 2023', 'small'],
      ['img', 'closeup-award', 'Bronze, as announced by RMIT University Vietnam.', 'Award announcement'],
      ['h', 'The juries'],
      ['img', 'closeup-jury-1', 'The preliminary jury called the hand coming out of the mouth interesting and unique. That sent us to the Grand Finale.', 'Preliminary round juries'],
      ['img', 'closeup-jury-2', 'The final round jury.', 'Final round juries'],
      ['link', 'View this project on the RMIT Student Online Showcase', 'https://www.rmitvn-showcase.com/scd/student-award/en/let-close-up-be-your-second-chance'],
    ],
  },
  'creative-concepts': {
    title: 'Creative Concepts for Advertising', role: 'Both ideas are mine', kind: 'School individual project', skin: 'haze', cover: 'haven', wide: 'haven-wide', whole: '#FFDDEB', alt: "Print ad for Women's Aid: one shoe on an empty chair, one on the floor. Home is not always haven.",
    desc: 'Two brands, two print ads, drawn in Illustrator.',
    facts: [['Design tool', 'Adobe Illustrator'], ['Brands', "The North Face, Women's Aid"]],
    marquee: ['The North Face', "Women's Aid"],
    blocks: [
      ['h', 'The execution'],
      ['book', 'https://online.fliphtml5.com/cfbdi/deyf/', 'concept-north-face', 'Open the concept book'],
      ['h', 'The final outcome'],
      ['img', 'concept-north-face', "The North Face, print ad. Don't just wear the shoes. Wear the view.", 'The North Face print ad: a shoe drawn as the Saigon skyline'],
      ['skin', 'cream'], // Women's Aid is about abuse: calm colours, no lines
      ['img', 'concept-womens-aid', 'Women\'s Aid, print ad.', "Women's Aid print ad: Home is not always haven"],
    ],
  },
  'womens-aid': {
    title: "Women's Aid Campaign", role: 'Designer', kind: 'Creative Advertising (school project) - Digital Postcard Campaign - The Ocean Team', skin: 'sky', story: 'cream', cover: 'womens-aid-1', focus: '50% 62%', heroFocus: '50% 0%',
    desc: 'Children copy what they see. This campaign asks people to act before violence starts to look normal.',
    facts: [['Big idea', "'Don't let children normalise domestic violence'"], ['My design tasks', '6 carousel ads for Facebook and 1 bumper ad for YouTube'], ['Lecturer', 'Soumik Parida']],
    team: ['Hua Huynh Thy', 'Bui Vu Thien An', 'Le Vo Huong Huyen', 'Vu Phuong Nhung'],
    marquee: ["Don't let children", 'normalise it'],
    blocks: [
      ['h', 'Creative concept execution'],
      ['book', 'https://online.fliphtml5.com/cfbdi/rzsu/', 'womens-aid-1', 'Open the campaign book'],
      ['h', 'Carousel ads'],
      ['strip', ['womens-aid-1', 'womens-aid-2', 'womens-aid-3', 'womens-aid-4', 'womens-aid-5', 'womens-aid-6'], 'Carousel ad'],
      ['img', 'womens-aid-facebook', 'In the feed.', 'The carousel on Facebook'],
      ['h', 'Bumper ad'],
      ['video', 'https://www.youtube-nocookie.com/embed/x1vMnsjf9ew', 'womens-aid-3', 'Play the bumper ad'],
    ],
  },
  'post-apocalyptic': {
    title: 'Post-Apocalyptic World', role: '3D Modeller, VFX Artist', kind: 'Digital Media Studio 5 (school project) - A VFX scene - The Powerpuff Girls team', skin: 'sky', cover: 'apocalypse-cover',
    desc: 'The end of the world, modelled by hand. I worked on the 3D and the VFX.',
    marquee: ['VFX scene', 'The Powerpuff Girls'],
    blocks: [
      ['h', 'The scene'],
      ['p', 'Wide shots for the scale. One ruined house to hold your eye.'],
      ['video', 'https://www.youtube-nocookie.com/embed/cWa69Viu-vE', 'apocalypse-cover', 'Play the scene'],
      ['h', 'The VFX breakdown'],
      ['video', 'https://www.youtube-nocookie.com/embed/78Nmq3ADzuY', 'apocalypse-model', 'Play the breakdown'],
      ['h', 'The process document'],
      ['book', 'https://online.fliphtml5.com/cfbdi/yary/', 'apocalypse-compositing', 'Open the process document'],
    ],
  },
  'space-love-story': {
    title: 'A Butterfly for the Moon', role: 'VJ visuals, Blender and Resolume', kind: 'Realtime Events (school individual project)', skin: 'ink', cover: 'space-cover',
    desc: 'Cuội misses his wife, who lives on the moon. I retold their story with a butterfly.',
    facts: [['Tools', 'Blender and Resolume'], ['Music', '"LoveSigns" by Makaih Beats']],
    marquee: ['Chú Cuội', 'and Hằng Nga'],
    blocks: [
      ['h', 'The love story'],
      ['p', 'In the Vietnamese folk tale, Cuội longs for Hằng Nga on the moon. Here he is a butterfly, a symbol of lasting love, who leaves his companion to fly to the place he belongs.'],
      ['video', 'https://www.youtube-nocookie.com/embed/huzheLuI8W4', 'space-cover', 'Play the visuals'],
      ['h', 'The making'],
      ['img', 'space-modifiers', 'Many objects, one setup: geometry modifiers in Blender.', 'Blender geometry setup'],
      ['img', 'space-shading', 'Shading, node by node.', 'Blender shading nodes'],
    ],
  },
  'rozy-walks': {
    title: 'Rozy Walks', role: '3D character design and animation', kind: 'Digital Media Studio 3 (school individual project) - 3D Character Design', skin: 'blush', cover: 'rozy-cover',
    desc: 'Half rose, half runway. I designed her, built her and taught her to walk.',
    facts: [['Tools', 'Blender, Illustrator, 3D Substance Painter']],
    marquee: ['Rozy walks', 'and walks'],
    blocks: [
      ['h', 'Watch her walk'],
      ['video', 'https://www.youtube-nocookie.com/embed/-Ax4t2Oh_8I', 'rozy-cover', 'Play the walk'],
      ['h', 'The process'],
      ['book', 'https://online.fliphtml5.com/cfbdi/hfxt/', 'rozy-rig', 'Open the process book'],
    ],
  },
  'central-perk': {
    title: 'Central Perk\u00a0- The Experience', role: '3D, UX, Ideation', kind: 'The PC/VR Experience - 3D Modeller Intern - JK Technologies', skin: 'cream', cover: 'central-perk-cover',
    cta: ['Scroll the whole project', '#page'],
    desc: 'The sofa is free. Put on a headset and sit down.',
    team: ['An Bui - 3D, UX, Ideation', 'Nhi Tran - UI/ UX, sound, 2D graphic', 'Quan Nguyen - UX, Interaction, 2D graphic', 'An Phan - 3D, visual, DX (Digital experience)'],
    marquee: ['Central Perk', 'PC/VR'],
    blocks: [
      ['h', 'The experience'],
      ['p', "You're the new waiter. Gunther left cryptic notes, and the café is full of secrets. Play on PC or in VR."],
      ['site', 'https://www.behance.net/gallery/187436979/Central-Perk-The-PCVR-Experience', 'Central Perk', { pages: ['perk-page-1', 'perk-page-2', 'perk-page-3', 'perk-page-4'], note: 'Pictures of our Behance page. Open page takes you to the live one.' }],
      ['h', 'In the café'],
      ['img', 'central-perk-2', '', 'Central Perk project detail'],
      ['img', 'central-perk-3', 'Testing with real people.', 'User testing during implementation'],
    ],
  },
  'glitch-vj': {
    title: 'Long Live the Glitch', role: 'VJ effects player', kind: 'Live VJ performance, 26 min - Team Cá mòi ba con cú (school project)', skin: 'violet', cover: 'glitch-cover',
    desc: '26 minutes of beautiful errors, live. DJ Kiim broke the music. Linh, Quang and I broke the picture.',
    facts: [['My role', 'VJ effects player, using Resolume'], ['Length', '26 minutes']],
    marquee: ['Glitch art', 'live'],
    blocks: [
      ['h', 'Glitch as a medium'],
      ['p', 'In mid-90s electronic music, the glitch became the point. We gave it a screen.'],
      ['video', 'https://www.youtube-nocookie.com/embed/ybXWMWi5z6k', 'glitch-cover', 'Play the full performance'],
      ['h', 'On display'],
      ['img', 'glitch-showcase', 'Picked by RMIT for its school showcase, 4 April 2023.', 'The performance in the RMIT showcase'],
    ],
  },
  'mushroom-mapping': {
    title: 'The Gummy Mushroom Show', role: '3D animation, VJ, model making', kind: 'Projection mapping - School project - The Smurfs team', skin: 'violet', cover: 'mushroom-close', focus: '50% 0%',
    desc: 'A gummy brand, a handmade mushroom and a projector. I built it, animated it and played it live.',
    facts: [['My role', 'Building the mushroom, playing VJ and doing 3D assets'], ['Tools', 'Blender, After Effects and Resolume'], ['Music', 'PARADIGM - Finally Free (Linn Friberg)']],
    team: ['An Bui', 'Yen Linh', 'Hoai Nga'],
    marquee: ['Mushroom', 'gummy'],
    blocks: [
      ['h', 'The projection'],
      ['video', 'https://player.vimeo.com/video/865267863', 'mushroom-cover', 'Play the projection'],
    ],
  },
  'rabbit-vj': {
    title: 'The Great Rabbit Escape', role: 'VJ player', kind: 'Live VJ performance, 5 min - The Heli Team (school project)', skin: 'cobalt', cover: 'rabbit-cover',
    desc: 'One rabbit, one lab capsule, five minutes to get home.',
    facts: [['Tool', 'Resolume Arena'], ['Length', '5 minutes']],
    marquee: ['The rabbit', 'escapes'],
    blocks: [
      ['h', 'The story'],
      ['video', 'https://www.youtube-nocookie.com/embed/DTBeRpahZco', 'rabbit-cover', 'Play the performance'],
      ['h', 'The set'],
      ['p', 'Five of us picked the track, matched every asset to one look, then mixed the scenes live in Resolume Arena.'],
    ],
  },
};

export const BRAND = {
  slug: 'creative-assets', title: 'The Creative Assets', short: 'Personal branding', line: 'The chameleon behind it all', skin: 'lilac',
  // Headline, sentence, punchline. The sentence and the punchline break between their items.
  about: ['New brief, new skin.', ["I'm An.", 'I turn advertising ideas into art,', 'whether it is a poster, a video', 'or an experience you can see, hear and play.'], ['The style changes.', 'The idea leads.']],
  concept: 'New brief, new skin. A chameleon adapts to wherever it lands, and so do I.',
  parts: [
    ['A', "A is for An, and the chameleon's head."],
    ['B', 'B is for Bui, and the body that follows.'],
  ],
  // The brand book. The slides are drawn by brand() in build.mjs; the colours are the ones in static/style.css.
  lead: 'The identity behind this portfolio.',
  book: {
    idea: ['New brief, new skin', 'A chameleon adapts to wherever it lands, and so do I.'],
    logo: ['A + B = chameleon', ['A is for An, and the head.', 'B is for Bui, and the body.', 'Both are drawn from circles.']],
    moods: ['Two moods', ['Soft whispers.', 'Loud shouts.']],
    skins: ['Pick a skin', 'Same chameleon, different mood.'],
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
  ideas: ['Who is An?', 'What has An won?', 'Dự án nào nổi bật nhất?'],
  note: "Answers come from Google's Gemini AI and can be wrong. Questions are saved and shared with Google, so leave out private details.",
};

// The message form at the bottom of every page. {email} becomes the address above.
export const NOTE = {
  name: 'Your name', email: 'Your email', message: 'Your message', send: 'Send to An',
  sent: 'Thank you! Your message is on its way to An.',
  busy: 'That is a lot of messages. Please try again later, or email {email}.',
  wrong: 'Please check your email address and try again.',
  failed: "Your message didn't go through. Please try again, or email {email}.",
};
