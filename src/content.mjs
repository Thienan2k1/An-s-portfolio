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
  bio: 'An Idea Creator and Artist with 4 years of academic and practical experience. My interest is to work in the Advertising field. I believe that I can contribute proficiency to the company.',
};

export const AWARD = { text: 'Bronze winner, Vietnam Young Lions 2023', project: 'close-up' };

// The CV section on the About page.
export const CV = {
  specialization: ['Video Production', '2D/3D Design', 'Content Creation', 'Art Direction'],
  software: ['Illustrator', 'Photoshop', 'Premiere', 'After Effects', 'Blender', 'Substance Painter', 'Resolume'],
  soft: ['Research', 'Planning', 'Problem Solving', 'Communication'],
  languages: ['Vietnamese (native)', 'English (proficient)'],
  timeline: [
    { what: 'Bronze winner, Vietnam Young Lions 2023', role: 'Art Director', text: 'Developed an idea for the advertisement, and then did a 60-second commercial. Presented to sell the campaign.', project: 'close-up' },
    { what: 'JK Technologies', role: 'Team intern', text: '3D, UX and ideation for the PC/VR Experience: Central Perk.', project: 'central-perk' },
    { what: 'Film Clinic Post House', role: 'Trainee', when: 'February 2020 and June 2020', text: 'Edited the draft version as a demo of an advertisement (of a drinking product) to show to the customer, using Adobe After Effects.' },
    { what: 'Developer Club', role: 'Core member and Chief of Design', when: 'Semester 3 2020 - Semester 1 2021', text: "Designed posters for Club Day, took photos during the Linux workshop of ~20 members, and joined core members' meetings to develop the club." },
    { what: 'RMIT University Vietnam', role: 'Bachelor of Design (Digital Media)', when: 'Feb 2020 - Apr 2024', text: '' },
  ],
};

// skin: butter | coral | wine | rose | apricot | plum (see "skins" in static/style.css)
// cut: transparent cut-out in static/img. Without one, the cover photo fills the card.
// blocks: ['p', text] ['h', text] ['img', file, caption, alt] ['video', url, poster, label] ['book', url, poster, label] ['link', label, url]
export const FIELDS = [
  {
    slug: 'advertising', title: 'The Advertising Field', short: 'In Advertising Field', skin: 'coral', cut: 'cut-astronaut',
    projects: ['close-up', 'tinder-passport', 'creative-concepts', 'womens-aid'],
  },
  {
    slug: '3d', title: 'The 3D Field', short: 'In 3D Field', skin: 'butter', cut: 'cut-rozy',
    projects: ['post-apocalyptic', 'central-perk', 'space-love-story', 'rozy-walks', 'throne-room'],
  },
  {
    slug: 'experimental', title: 'The Experimental Field', short: 'In Experimental Field', skin: 'wine', cut: 'cut-bunny',
    projects: ['central-perk', 'glitch-vj', 'mushroom-mapping', 'rabbit-vj'],
  },
];

// The horizontal scroll on the home page, in this order.
export const FEATURED = ['close-up', 'tinder-passport', 'post-apocalyptic', 'central-perk', 'rozy-walks', 'creative-concepts', 'mushroom-mapping', 'rabbit-vj'];

export const PROJECTS = {
  'tinder-passport': {
    title: 'Tinder Passport in Space', role: 'Creative concept', kind: 'Personal project', skin: 'wine', cover: 'tinder-cover', cut: 'cut-astronaut',
    desc: 'This campaign connects young Vietnamese adults with astronauts using Tinder Passport, highlighting how real connections can bridge even the greatest distances.',
    marquee: ['Tinder Passport', 'in space'],
    blocks: [
      ['h', 'The Creative Concept'],
      ['p', 'Here is the Creative Concept of "TINDER PASSPORT IN SPACE":'],
      ['book', 'https://online.fliphtml5.com/cfbdi/ptsr/', 'tinder-cover', 'Open the concept book'],
    ],
  },
  'close-up': {
    title: 'Let Close-Up Be Your Second Chance', role: 'Art Director, Video Creator', badge: 'Bronze, Young Lions 2023', kind: 'Vietnam Young Lions 2023 - RAY team - Bronze winners', skin: 'butter', cover: 'closeup-cover',
    desc: 'The campaign, "Let Close-Up Be Your Second Chance," aims to encourage Generation Z to overcome their lack of confidence and seize their moment.',
    facts: [['Competition', 'Vietnam Young Lions 2023'], ['Category', 'Film & Integrated'], ['Award', 'Bronze']],
    team: ['Bui Vu Thien An (Design - Digital Media major) - Art Director, Video Creator', 'Vu Phuong Nhung (Professional Communication major) - Copywriter, Illustrator'],
    marquee: ['Bronze winners', 'RAY team'],
    blocks: [
      ['h', 'The film'],
      ['video', 'https://player.vimeo.com/video/864795318', 'closeup-cover', 'Play the film'],
      ['h', 'The campaign book'],
      ['book', 'https://online.fliphtml5.com/adgbw/rrzi/', 'closeup-summary', 'Open the campaign book'],
      ['h', 'The award'],
      ['img', 'closeup-award', 'The achievement announcement was uploaded to the RMIT University Vietnam Facebook page.', 'Award announcement'],
      ['h', 'The juries'],
      ['img', 'closeup-jury-1', 'Here is the list of the Preliminary Round Juries. Our team was selected to present at the Grand Finale because the hand coming out of the mouth metaphor was commented on as very interesting and unique.', 'Preliminary round juries'],
      ['img', 'closeup-jury-2', 'And here are the Final Round Juries.', 'Final round juries'],
      ['link', 'View this project on the RMIT Student Online Showcase', 'https://www.rmitvn-showcase.com/scd/student-award/en/let-close-up-be-your-second-chance'],
    ],
  },
  'creative-concepts': {
    title: 'Creative Concepts for Advertising', role: 'Print ads, Illustrator', kind: 'School individual project', skin: 'coral', cover: 'concept-north-face', cut: 'cut-shoe',
    desc: "Women's Aid highlights the issue of female suicides in the UK, and the rise of social media and women's voices. The North Face promotes Vietnamese culture through shoes, encouraging young people to explore Vietnam's stunning scenery.",
    facts: [['Design tool', 'Adobe Illustrator'], ['Brands', "The North Face, Women's Aid"]],
    marquee: ['The North Face', "Women's Aid"],
    blocks: [
      ['h', 'The execution'],
      ['p', "Here is the Creative Concepts execution of the following brands - The North Face and Women's Aid:"],
      ['book', 'https://online.fliphtml5.com/cfbdi/deyf/', 'concept-north-face', 'Open the concept book'],
      ['h', 'The final outcome'],
      ['img', 'concept-north-face', 'Concept 1: The North Face. The idea of using shoes to travel the world is twisted into exploring the scenery directly through The North Face shoes.', 'The North Face print ad: a shoe drawn as the Saigon skyline'],
      ['img', 'concept-womens-aid', "Concept 2: Women's Aid. This idea emphasizes how things can happen to the victims behind closed doors at home, even death.", "Women's Aid print ad: Home is not always haven"],
    ],
  },
  'womens-aid': {
    title: "Women's Aid Campaign", role: 'Carousel ads and bumper ad', kind: 'Creative Advertising (school project) - Digital Postcard Campaign - The Ocean Team', skin: 'plum', cover: 'womens-aid-1', cut: 'cut-lego',
    desc: "Women's Aid mentions the awareness of children towards domestic violence to emphasize the greatest risk of normalising this social issue, which emotionally compels individuals to donate that could change this situation.",
    facts: [['Big idea', "'Don't let children normalise domestic violence'"], ['My design tasks', 'Create 5 carousel ads on Facebook with 1 bumper ad on Youtube'], ['Lecturer', 'Soumik Parida']],
    team: ['Hua Huynh Thy', 'Bui Vu Thien An', 'Le Vo Huong Huyen', 'Vu Phuong Nhung'],
    marquee: ["Don't let children", 'normalise it'],
    blocks: [
      ['h', 'Creative concept execution'],
      ['book', 'https://online.fliphtml5.com/cfbdi/rzsu/', 'womens-aid-1', 'Open the campaign book'],
      ['h', 'Carousel ads'],
      ['strip', ['womens-aid-1', 'womens-aid-2', 'womens-aid-3', 'womens-aid-4', 'womens-aid-5', 'womens-aid-6'], 'Carousel ad'],
      ['img', 'womens-aid-facebook', 'How it appears on the Facebook platform.', 'The carousel on Facebook'],
      ['h', 'Bumper ad'],
      ['video', 'https://www.youtube-nocookie.com/embed/x1vMnsjf9ew', 'womens-aid-3', 'Play the bumper ad'],
    ],
  },
  'post-apocalyptic': {
    title: 'Post-Apocalyptic World', role: '3D Modeller, VFX Artist', kind: 'Digital Media Studio 5 (school project) - A VFX scene - The Powerpuff Girls team', skin: 'rose', cover: 'apocalypse-cover', cut: 'cut-bunker',
    desc: 'A 3D Modeller and VFX artist for The VFX project: The environment of the destruction landscape - Post-Apocalyptic World.',
    marquee: ['VFX scene', 'The Powerpuff Girls'],
    blocks: [
      ['h', 'The scene'],
      ['p', 'The wide camera perspectives create the scene and highlight the extent of the damage. The audience is drawn to the ruined house, which serves as the focal point, by the structures in the background.'],
      ['video', 'https://www.youtube-nocookie.com/embed/cWa69Viu-vE', 'apocalypse-cover', 'Play the scene'],
      ['h', 'The VFX breakdown'],
      ['video', 'https://www.youtube-nocookie.com/embed/78Nmq3ADzuY', 'apocalypse-model', 'Play the breakdown'],
      ['h', 'The process document'],
      ['book', 'https://online.fliphtml5.com/cfbdi/yary/', 'apocalypse-compositing', 'Open the process document'],
    ],
  },
  'space-love-story': {
    title: '3D Assets', role: 'VJ visuals, Blender and Resolume', kind: 'Realtime Events (school individual project) - VJ assets', skin: 'plum', cover: 'space-cover',
    desc: 'A story theme about Space. Inspiration taken from the character Cuội, who always misses his wife Hằng Nga who lives on the moon.',
    facts: [['Tools', 'Blender and Resolume'], ['Music', '"LoveSigns" by Makaih Beats']],
    marquee: ['Chú Cuội', 'and Hằng Nga'],
    blocks: [
      ['h', 'The love story'],
      ['p', 'I created VJ assets with a story theme about Space as given in the assignment brief. In this assignment, I chose to do a love story, inspiration taken from the Vietnamese story "Chú Cuội and Hằng Nga", which told about the character Cuội, who always misses his wife Hằng Nga who lives on the moon.'],
      ['p', 'Following this idea, I took the image of a butterfly. According to Chinese culture, the butterfly can be seen as the symbol of eternal love and marital bliss (Symbol Sage, 2020). The project is the story of the butterfly that separates from his fellow to reach the place where he belongs to - the moon.'],
      ['video', 'https://www.youtube-nocookie.com/embed/huzheLuI8W4', 'space-cover', 'Play the visuals'],
      ['h', 'The making'],
      ['img', 'space-modifiers', 'The tasks mainly used modifiers such as geometry and texture settings for multiple and repeated objects.', 'Blender geometry setup'],
      ['img', 'space-shading', "Here's the shading tab with textures node.", 'Blender shading nodes'],
    ],
  },
  'rozy-walks': {
    title: 'Rozy Walks', role: '3D character design and animation', kind: 'Digital Media Studio 3 (school individual project) - 3D Character Design', skin: 'butter', cover: 'rozy-cover', cut: 'cut-rozy',
    desc: 'I design a character and make it walk by using Blender, Illustrator and 3D Substance Painter.',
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
    title: '3D Room Design', role: '3D room design, Blender and Photoshop', kind: 'Digital Media Studio 1 (school individual project) - Room design', skin: 'apricot', cover: 'throne-cover', cut: 'cut-throne',
    desc: 'I came up with an idea of the throne room, drew it using Blender, then Photoshopped myself sitting on the chair.',
    facts: [['Tools', 'Blender, Photoshop']],
    marquee: ['The throne', 'room'],
    blocks: [
      ['h', 'The throne room'],
      ['img', 'throne-cover', '', 'The finished throne room'],
      ['h', 'The making'],
      ['img', 'throne-modeling', 'Modeling and texture making (including self-made painting on top of the room).', 'Modeling the room in Blender'],
      ['img', 'throne-photoshop', 'Photoshop layers.', 'Photoshop layers'],
    ],
  },
  'central-perk': {
    title: 'Central Perk - The Experience', role: '3D, UX, Ideation', kind: 'The PC/VR Experience - Team intern - JK Technologies', skin: 'apricot', cover: 'central-perk-cover', cut: 'cut-sofa',
    cta: ['View on Behance', 'https://www.behance.net/gallery/187436979/Central-Perk-The-PCVR-Experience'],
    desc: 'A 3D, UX, and Idea Creator for the PC/VR Experience: Central Perk.',
    team: ['An Bui - 3D, UX, Ideation', 'Nhi Tran - UI/ UX, sound, 2D graphic', 'Quan Nguyen - UX, Interaction, 2D graphic', 'An Phan - 3D, visual, DX (Digital experience)'],
    marquee: ['Central Perk', 'PC/VR'],
    blocks: [
      ['h', 'The experience'],
      ['p', "Forget your ordinary latte. Grab your VR headset or PC and dive into Central Perk, where Gunther's cryptic notes and hidden scrapbooks whisper secrets waiting to be unraveled."],
      ['p', "Become a new waiter, guided by Gunther's wit and wisdom. Decipher his clues, navigate hidden pathways, and unlock exclusive content tailored for the most dedicated Friends fanatics. This isn't just a virtual hangout; it's a community of fellow sleuths, debating theories, uncovering Easter eggs, and living the Friends dream."],
      ['img', 'central-perk-1', '', 'Central Perk project overview'],
      ['img', 'central-perk-2', '', 'Central Perk project detail'],
      ['img', 'central-perk-3', 'The project description & testing user experience during implementation.', 'User testing during implementation'],
      ['link', 'View the entire project on Behance', 'https://www.behance.net/gallery/187436979/Central-Perk-The-PCVR-Experience'],
    ],
  },
  'glitch-vj': {
    title: 'VJ Performance - Team CMCBC', role: 'VJ effects player', kind: 'Live VJ performance (school project - 26min) - Team Cá mòi ba con cú', skin: 'rose', cover: 'glitch-cover',
    desc: 'A VJ player from the collaboration between DJ Kiim (in charge of the music) and the VJ team Cá mòi ba con cú (in charge of the visuals) - including me, Linh, and Quang.',
    facts: [['My role', 'VJ effects player, using Resolume'], ['Length', '26 minutes']],
    marquee: ['Glitch art', 'live'],
    blocks: [
      ['h', 'Glitch as a medium'],
      ['p', 'Glitch art is a creative process that uses digital or analog errors to create beautiful artworks. It embraces the imperfection of digital art and its system failure, utilizing destruction as a medium.'],
      ['p', "The project's motivation is based on the history of music in the mid 90s, where glitch was used to describe experimental/noise/electronica genres."],
      ['video', 'https://www.youtube-nocookie.com/embed/ybXWMWi5z6k', 'glitch-cover', 'Play the full performance'],
      ['h', 'On display'],
      ['img', 'glitch-showcase', 'RMIT has selected this VJ performance for display in the school showcase (4 April 2023).', 'The performance in the RMIT showcase'],
    ],
  },
  'mushroom-mapping': {
    title: 'Projection Mapping', role: '3D animation, VJ, model making', kind: 'School project - The Smurfs team', skin: 'butter', cover: 'mushroom-cover', cut: 'cut-mushroom',
    desc: 'A 3D animator and VJ player of a marketing campaign for a mushroom gummy product - using VJ assets and projection mapping on a handmade model - a mushroom.',
    facts: [['My role', 'Building the mushroom, playing VJ and doing 3D assets'], ['Tools', 'Blender, After Effects and Resolume'], ['Music', 'PARADIGM - Finally Free (Linn Friberg)']],
    team: ['An Bui', 'Yen Linh', 'Hoai Nga'],
    marquee: ['Mushroom', 'gummy'],
    blocks: [
      ['h', 'The projection'],
      ['video', 'https://player.vimeo.com/video/865267863', 'mushroom-cover', 'Play the projection'],
    ],
  },
  'rabbit-vj': {
    title: 'VJ Performance - The Heli Team', role: 'VJ player', kind: 'Live VJ performance (school project - 5min)', skin: 'coral', cover: 'rabbit-cover', cut: 'cut-bunny',
    desc: 'A VJ player in a team of five to do the live VJ performance. The story revolves around a rabbit trapped in a capsule, who uses his superpowers to escape and return to his motherland.',
    facts: [['Tool', 'Resolume Arena'], ['Length', '5 minutes']],
    marquee: ['The rabbit', 'escapes'],
    blocks: [
      ['h', 'The story'],
      ['p', 'A rabbit is trapped by a capsule in the laboratory, then he uses his own superpowers to escape the capsule and return to his motherland.'],
      ['video', 'https://www.youtube-nocookie.com/embed/DTBeRpahZco', 'rabbit-cover', 'Play the performance'],
      ['h', 'The set'],
      ['p', 'For this assignment I worked in a team of 5. Our work was to choose a piece of music and make the scenes for it. After making the assets, we put it in the Resolume Arena, played the music, and switched the scenes/effects in a live performance.'],
      ['p', 'We were allowed to use online free assets, but we had to adjust them so that they could have the same color, concept and storyboard.'],
    ],
  },
};

export const BRAND = {
  slug: 'creative-assets', title: 'The Creative Assets', short: 'Personal branding', skin: 'apricot',
  about: "I am An Bui, a digital media designer who has experimented with many aesthetic styles, including psychedelic and y2k. I've also worked with a variety of design forms, including developing images, sound, and even concepts for promotional content.",
  concept: 'The chameleon was picked for becoming my logo since I have no limitations to my imaginative thought, which allows me to adapt to any creative notion and aesthetic style depending on the particular work scenario while learning and working.',
  parts: [
    ['A', 'A is the letter for "An," and it also represents the chameleon\'s head.'],
    ['B', 'The chameleon\'s body, reflected in the letter B, is "Bui."'],
  ],
  pattern: "Since this type of animal's lifestyle involves shifting skin color and patterns, I produce the trippy patterns for the Chameleon, which also demonstrates my adaptability.",
  note: 'The slides below show my personal branding from 2023, in its original colors.',
  slides: [
    ['brand-1', 'Personal branding'], ['brand-2', 'About me and concept'], ['brand-3', 'Color palette and font'],
    ['brand-4', 'Logo structure'], ['brand-5', 'Pattern assets'], ['brand-6', 'CV design, 2023 edition'],
    ['brand-8', 'Business card'], ['brand-9', 'CV and letterhead'], ['brand-11', 'Website'],
  ],
};
