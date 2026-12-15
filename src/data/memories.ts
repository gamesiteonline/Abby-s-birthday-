export interface MemoryPhoto {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  caption: string;
  /** File inside /public/assets/aistudio/ */
  src: string;
  frameTint: string;
  accentColor: string;
}

export interface StoryChapter {
  id: string;
  chapterLabel: string;
  title: string;
  message: string;
  photos: {
    src: string;
    alt: string;
    label: string;
  }[];
  surfaceClass: string;
}

export interface FamilyWish {
  id: string;
  from: string;
  role: string;
  message: string;
  accentBg: string;
  isUserAdded?: boolean;
}

/**
 * Original birthday video featuring Abby at her birthday table.
 * Path: /public/assets/aistudio/Untitled-Project-20261215-025148_09c08e99.mp4
 */
export const BIRTHDAY_VIDEO_SRC =
  '/assets/aistudio/Untitled-Project-20261215-025148_09c08e99.mp4';

/**
 * Original birthday portrait of Abby in her white bow dress and pink polka-dot hat.
 * Path: /public/assets/aistudio/4552585088774f31947b5c38e14749fa_1__fc6fcf6e.jpg
 */
export const FINAL_PORTRAIT_SRC =
  '/assets/aistudio/4552585088774f31947b5c38e14749fa_1__fc6fcf6e.jpg';

/**
 * All 7 original family photographs preserved without cropping faces or subjects.
 */
export const MEMORY_PHOTOS: MemoryPhoto[] = [
  {
    id: 'sisterly-bond',
    number: '01',
    title: 'Sisterly Bond',
    subtitle: 'Together Under the Palms',
    caption:
      'Sitting side by side with her little brother and sister beneath tall palm trees, sharing sweet smiles and quiet closeness.',
    src: '/assets/aistudio/828ef33f9b4249099441e4f4529b4eb7_4714dd5f.jpg',
    frameTint: '#FEF3C7',
    accentColor: '#D97706',
  },
  {
    id: 'father-daughter',
    number: '02',
    title: 'Father & Daughter',
    subtitle: 'Safe & Loved',
    caption:
      'Resting her head softly on Dad’s shoulder—a tender, unhurried moment filled with peace and warmth.',
    src: '/assets/aistudio/c40f1ecd8d63408e99960284fcc3e2e9_6a567348.jpg',
    frameTint: '#FCE7F3',
    accentColor: '#DB2777',
  },
  {
    id: 'the-yellow-sweater',
    number: '03',
    title: 'The Yellow Sweater',
    subtitle: 'Sunshine on the Stairs',
    caption:
      'Bright as morning sunshine in her yellow knit sweater, surrounded by family laughter on the lodge steps.',
    src: '/assets/aistudio/727e7528be3c44b68045b2f9d4c154ce_9384dca4.jpg',
    frameTint: '#FEF9C3',
    accentColor: '#CA8A04',
  },
  {
    id: 'solo-portrait',
    number: '04',
    title: 'Solo Portrait',
    subtitle: 'A Quiet Moment of Grace',
    caption:
      'Paused along the sunlit railing beside tropical palms, looking out thoughtfully with poise beyond her years.',
    src: '/assets/aistudio/IMG-20261214-WA0354_9b4c7278.jpg',
    frameTint: '#ECFDF5',
    accentColor: '#059669',
  },
  {
    id: 'adventure-time',
    number: '05',
    title: 'Adventure Time',
    subtitle: 'The Waterfall Swing',
    caption:
      'Braving the wooden chain swing right in front of a rushing waterfall with her siblings—pure childhood wonder.',
    src: '/assets/aistudio/IMG-20261214-WA0361_115d8635.jpg',
    frameTint: '#E0F2FE',
    accentColor: '#0284C7',
  },
  {
    id: 'confidence',
    number: '06',
    title: 'Confidence',
    subtitle: 'Shining Bright at Nine',
    caption:
      'Hands on her hips with a joyful smile by the black car—stepping into nine with sparkle and confidence.',
    src: '/assets/aistudio/IMG-20261214-WA0359_e62d7b58.jpg',
    frameTint: '#FFEDD5',
    accentColor: '#EA580C',
  },
  {
    id: 'safari-spirit',
    number: '07',
    title: 'Safari Spirit',
    subtitle: 'Wide Open Horizons',
    caption:
      'Sharing peace signs and big smiles from the hood of the safari truck—ready to explore everything ahead.',
    src: '/assets/aistudio/IMG-20261214-WA0360_b00abf45.jpg',
    frameTint: '#F3EEFE',
    accentColor: '#7C3AED',
  },
];

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    id: 'little-moments',
    chapterLabel: 'Chapter I',
    title: 'Little Moments, Big Memories',
    message:
      'Some of the sweetest treasures are the everyday moments—sitting together on sunlit steps, wearing bright yellow, and sharing giggles with the people who know your heart best.',
    photos: [
      {
        src: '/assets/aistudio/727e7528be3c44b68045b2f9d4c154ce_9384dca4.jpg',
        alt: 'Abby in her bright yellow sweater smiling on the stairs with family',
        label: 'The Yellow Sweater',
      },
      {
        src: '/assets/aistudio/828ef33f9b4249099441e4f4529b4eb7_4714dd5f.jpg',
        alt: 'Abby sitting closely with her brother and little sister under palm trees',
        label: 'Sisterly Bond',
      },
    ],
    surfaceClass: 'bg-[#FFF7ED]',
  },
  {
    id: 'adventures',
    chapterLabel: 'Chapter II',
    title: 'Adventures Worth Remembering',
    message:
      'Whether swaying above cool water in front of a waterfall or riding out under open skies, Abby brings curiosity, courage, and an infectious smile to every journey.',
    photos: [
      {
        src: '/assets/aistudio/IMG-20261214-WA0361_115d8635.jpg',
        alt: 'Abby and her siblings on a wooden swing in front of a waterfall',
        label: 'Adventure Time',
      },
      {
        src: '/assets/aistudio/IMG-20261214-WA0360_b00abf45.jpg',
        alt: 'Abby giving a peace sign on the hood of a green safari truck with family',
        label: 'Safari Spirit',
      },
    ],
    surfaceClass: 'bg-[#F0F9FF]',
  },
  {
    id: 'surrounded-by-love',
    chapterLabel: 'Chapter III',
    title: 'Surrounded By Love',
    message:
      'Behind every brave step is a family cheering gently from beside you—warm shoulders to rest upon, hands to hold, and hearts forever proud of the girl you are.',
    photos: [
      {
        src: '/assets/aistudio/c40f1ecd8d63408e99960284fcc3e2e9_6a567348.jpg',
        alt: 'Abby resting her head peacefully on her father’s shoulder',
        label: 'Father & Daughter',
      },
    ],
    surfaceClass: 'bg-[#FFF0F6]',
  },
  {
    id: 'growing-beautiful',
    chapterLabel: 'Chapter IV',
    title: 'Growing Into Something Beautiful',
    message:
      'At nine years old, Abby already carries a rare mix of gentle grace and bright confidence. Keep dreaming big, staying thankful, and shining your own lovely light.',
    photos: [
      {
        src: '/assets/aistudio/IMG-20261214-WA0354_9b4c7278.jpg',
        alt: 'Abby standing thoughtfully along the staircase railing in her yellow sweater',
        label: 'Solo Portrait',
      },
      {
        src: '/assets/aistudio/IMG-20261214-WA0359_e62d7b58.jpg',
        alt: 'Abby smiling confidently beside a black car',
        label: 'Confidence',
      },
    ],
    surfaceClass: 'bg-[#F5F3FF]',
  },
];

export const FEATURED_FAMILY_MESSAGE =
  'To our dearest Abby, may your 9th year be as bright and beautiful as your smile. May you continue growing with happiness, kindness, courage and endless curiosity. You are loved more than words can express. Love always, your big cousin and the entire family.';

export const FAMILY_WISHES: FamilyWish[] = [
  {
    id: 'dad',
    from: 'Dad',
    role: 'With Endless Pride',
    message:
      'My sweet Abby, watching you turn nine fills my heart with gratitude. Always know how deeply you are loved, today and every single day ahead.',
    accentBg: 'bg-[#FFF0F6]',
  },
  {
    id: 'fahad-family',
    from: 'Fahad & Family',
    role: 'Big Cousin & Family',
    message:
      'Happy 9th Birthday, dear Abby! Watching you grow into such a joyful, bright, and kind-hearted girl fills us all with pride. May this ninth year bring you endless smiles, wonderful adventures, and every blessing.',
    accentBg: 'bg-[#FEF9C3]',
  },
  {
    id: 'uncle',
    from: 'Uncle',
    role: 'Warmest Blessings',
    message:
      'Wishing our wonderful Abby a year overflowing with laughter, new discoveries, and every good thing your kind heart deserves.',
    accentBg: 'bg-[#FFEDD5]',
  },
  {
    id: 'auntie',
    from: 'Auntie',
    role: 'Hugs & Smiles',
    message:
      'Happy 9th Birthday, sweetheart! Your gentle spirit and joyful laugh are such a gift to all of us. Shine bright this year!',
    accentBg: 'bg-[#F3EEFE]',
  },
  {
    id: 'siblings',
    from: 'Brothers and Sisters',
    role: 'Your Adventure Crew',
    message:
      'Thanks for being the best big sister and adventure buddy—from waterfall swings to silly photos, we love you so much!',
    accentBg: 'bg-[#ECFDF5]',
  },
  {
    id: 'entire-family',
    from: 'The Entire Family',
    role: 'All Together',
    message:
      'Nine candles, countless prayers of thanks, and a lifetime of love cheering for you. Happy Birthday, our dear Abby!',
    accentBg: 'bg-[#FFF8F0]',
  },
];
