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
  motto: "I'm An Bui - a chameleon, since I can adapt to any new challenge!",
  bio: 'Art direction, 3D and video, in whatever skin the idea needs.',
  closing: "Bring me a brand, a brief or half an idea. I'll bring the picture.",
};

export const AWARD = { text: 'Bronze winner, Vietnam Young Lions 2023', project: 'close-up' };

// The CV section on the About page.
export const CV = {
  specialization: ['Video Production', '2D/3D Design', 'Content Creation', 'Art Direction'],
  software: ['Illustrator', 'Photoshop', 'Premiere', 'After Effects', 'Blender', 'Substance Painter', 'Resolume'],
  soft: ['Research', 'Planning', 'Problem Solving', 'Communication'],
  languages: ['Vietnamese (native)', 'English (proficient)'],
  timeline: [
    { what: 'Bronze winner, Vietnam Young Lions 2023', role: 'Art Director', text: 'One idea, 60 seconds of film, one Bronze.', project: 'close-up' },
    { what: 'JK Technologies', role: 'Team intern', text: '3D, UX and ideas for a coffee shop you visit in a headset.', project: 'central-perk' },
    { what: 'RMIT University Vietnam', role: 'Bachelor of Design (Digital Media)', when: 'Feb 2020 - Apr 2024', text: '' },
  ],
};

// skin: soft = blush | haze | sky | cream | lilac, loud = violet | cobalt | ink (see "skins" in static/style.css)
// cut: transparent cut-out in static/img. Without one, the cover photo fills the card.
// blocks: ['p', text] ['h', text] ['img', file, caption, alt] ['video', url, poster, label] ['book', url, poster, label] ['link', label, url]
export const FIELDS = [
  {
    slug: 'advertising', title: 'The Advertising Field', short: 'Advertising', line: 'Ideas that sell', skin: 'violet', cut: 'cut-astronaut',
    projects: ['close-up', 'tinder-passport', 'creative-concepts', 'womens-aid'],
  },
  {
    slug: '3d', title: 'The 3D Field', short: '3D', line: 'Ideas you can walk around', skin: 'blush', cut: 'cut-rozy',
    projects: ['post-apocalyptic', 'central-perk', 'space-love-story', 'rozy-walks', 'throne-room'],
  },
  {
    slug: 'experimental', title: 'The Experimental Field', short: 'Experimental', line: 'Ideas that misbehave', skin: 'cobalt', cut: 'cut-bunny',
    projects: ['central-perk', 'glitch-vj', 'mushroom-mapping', 'rabbit-vj'],
  },
];

// The horizontal scroll on the home page, in this order.
export const FEATURED = ['close-up', 'tinder-passport', 'post-apocalyptic', 'central-perk', 'rozy-walks', 'creative-concepts', 'mushroom-mapping', 'rabbit-vj'];

export const PROJECTS = {
  'tinder-passport': {
    title: 'Tinder Passport in Space', role: 'My idea, my presentation', kind: 'Personal project', skin: 'cobalt', cover: 'tinder-cover', cut: 'cut-astronaut',
    desc: 'Long distance? Try 400 kilometres, straight up. Tinder Passport matches young Vietnamese adults with astronauts.',
    marquee: ['Tinder Passport', 'in space'],
    blocks: [
      ['h', 'The Creative Concept'],
      ['book', 'https://online.fliphtml5.com/cfbdi/ptsr/', 'tinder-cover', 'Open the concept book'],
    ],
  },
  'close-up': {
    title: 'Let Close-Up Be Your Second Chance', role: 'Art Director, Video Creator', badge: 'Bronze, Young Lions 2023', kind: 'Vietnam Young Lions 2023 - RAY team - Bronze winners', skin: 'violet', cover: 'closeup-cover',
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
      ['img', 'closeup-award', 'Bronze, as announced by RMIT University Vietnam.', 'Award announcement'],
      ['h', 'The juries'],
      ['img', 'closeup-jury-1', 'The preliminary jury called the hand coming out of the mouth interesting and unique. That sent us to the Grand Finale.', 'Preliminary round juries'],
      ['img', 'closeup-jury-2', 'The final round jury.', 'Final round juries'],
      ['link', 'View this project on the RMIT Student Online Showcase', 'https://www.rmitvn-showcase.com/scd/student-award/en/let-close-up-be-your-second-chance'],
    ],
  },
  'creative-concepts': {
    title: 'Creative Concepts for Advertising', role: 'Both ideas are mine', kind: 'School individual project', skin: 'haze', cover: 'concept-north-face', cut: 'cut-shoe',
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
    title: "Women's Aid Campaign", role: 'Designer', kind: 'Creative Advertising (school project) - Digital Postcard Campaign - The Ocean Team', skin: 'sky', story: 'cream', cover: 'womens-aid-1', cut: 'cut-lego',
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
    title: 'Post-Apocalyptic World', role: '3D Modeller, VFX Artist', kind: 'Digital Media Studio 5 (school project) - A VFX scene - The Powerpuff Girls team', skin: 'sky', cover: 'apocalypse-cover', cut: 'cut-bunker',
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
    title: 'Rozy Walks', role: '3D character design and animation', kind: 'Digital Media Studio 3 (school individual project) - 3D Character Design', skin: 'blush', cover: 'rozy-cover', cut: 'cut-rozy',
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
  'throne-room': {
    title: 'Take a Seat', role: '3D room design, Blender and Photoshop', kind: 'Digital Media Studio 1 (school individual project)', skin: 'lilac', cover: 'throne-cover', cut: 'cut-throne',
    desc: 'I built a throne room in Blender, then put myself on the throne in Photoshop.',
    facts: [['Tools', 'Blender, Photoshop']],
    marquee: ['The throne', 'room'],
    blocks: [
      ['h', 'The throne room'],
      ['img', 'throne-cover', '', 'The finished throne room'],
      ['h', 'The making'],
      ['img', 'throne-modeling', 'Modelled, textured and hand-painted.', 'Modeling the room in Blender'],
      ['img', 'throne-photoshop', 'The coronation, layer by layer.', 'Photoshop layers'],
    ],
  },
  'central-perk': {
    title: 'Central Perk - The Experience', role: '3D, UX, Ideation', kind: 'The PC/VR Experience - Team intern - JK Technologies', skin: 'cream', cover: 'central-perk-cover', cut: 'cut-sofa',
    cta: ['View on Behance', 'https://www.behance.net/gallery/187436979/Central-Perk-The-PCVR-Experience'],
    desc: 'The sofa is free. Put on a headset and sit down.',
    team: ['An Bui - 3D, UX, Ideation', 'Nhi Tran - UI/ UX, sound, 2D graphic', 'Quan Nguyen - UX, Interaction, 2D graphic', 'An Phan - 3D, visual, DX (Digital experience)'],
    marquee: ['Central Perk', 'PC/VR'],
    blocks: [
      ['h', 'The experience'],
      ['p', "You're the new waiter. Gunther left cryptic notes, and the café is full of secrets. Play on PC or in VR."],
      ['img', 'central-perk-1', '', 'Central Perk project overview'],
      ['img', 'central-perk-2', '', 'Central Perk project detail'],
      ['img', 'central-perk-3', 'Testing with real people.', 'User testing during implementation'],
      ['link', 'View the entire project on Behance', 'https://www.behance.net/gallery/187436979/Central-Perk-The-PCVR-Experience'],
    ],
  },
  'glitch-vj': {
    title: 'Glitch, Please', role: 'VJ effects player', kind: 'Live VJ performance, 26 min - Team Cá mòi ba con cú (school project)', skin: 'violet', cover: 'glitch-cover',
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
    title: 'The Gummy Mushroom Show', role: '3D animation, VJ, model making', kind: 'Projection mapping - School project - The Smurfs team', skin: 'violet', cover: 'mushroom-cover', cut: 'cut-mushroom',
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
    title: 'The Great Rabbit Escape', role: 'VJ player', kind: 'Live VJ performance, 5 min - The Heli Team (school project)', skin: 'cobalt', cover: 'rabbit-cover', cut: 'cut-bunny',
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
  slug: 'creative-assets', title: 'The Creative Assets', short: 'Personal branding', line: 'The lizard behind it all', skin: 'lilac',
  about: "I'm An, a digital media designer who thinks in pictures. Psychedelic, Y2K, 3D, film: I change style to suit the idea, never the other way round.",
  concept: 'New brief, new skin. A chameleon adapts to wherever it lands, and so do I.',
  parts: [
    ['A', "A is for An, and the chameleon's head."],
    ['B', 'B is for Bui, and the body that follows.'],
  ],
  pattern: "Since this type of animal's lifestyle involves shifting skin color and patterns, I produce the trippy patterns for the Chameleon, which also demonstrates my adaptability.",
  note: 'The slides below show my personal branding from 2023, in its original colors.',
  slides: [
    ['brand-1', 'Personal branding'], ['brand-2', 'About me and concept'], ['brand-3', 'Color palette and font'],
    ['brand-4', 'Logo structure'], ['brand-5', 'Pattern assets'], 
    ['brand-8', 'Business card'], ['brand-11', 'Website'],
  ],
};
