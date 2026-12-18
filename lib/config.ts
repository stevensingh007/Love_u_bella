// ╔══════════════════════════════════════════════════════════════════════════════╗
// ║                                                                              ║
// ║   🌙  SITE CONFIGURATION — Edit everything here!                             ║
// ║                                                                              ║
// ║   This is the ONLY file you need to edit to customize the entire website.     ║
// ║   Change any text, color, name, date, or setting below.                      ║
// ║   The website will automatically reflect your changes.                       ║
// ║                                                                              ║
// ╚══════════════════════════════════════════════════════════════════════════════╝

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

export const siteConfig = {

  // ─────────────────────────────────────────────────────────────
  // 1. GENERAL WEBSITE SETTINGS
  // ─────────────────────────────────────────────────────────────

  meta: {
    siteTitle: "For You, Always",                      // Browser tab title
    siteDescription:                                    // SEO meta description
      "Even if we're thousands of miles apart, you're still my favorite place.",
    themeColor: "#090B1A",                              // Mobile browser bar color
    language: "en",                                     // HTML lang attribute
  },


  // ─────────────────────────────────────────────────────────────
  // 2. PEOPLE — Your names and locations
  // ─────────────────────────────────────────────────────────────

  people: {
    sender: {
      name: "Suryansh",
      city: "Svilengrad",
      country: "Bulgaria",
      coordinates: "41.7667° N, 26.2000° E",
      timezone: "Europe/Sofia",
    },
    receiver: {
      name: "Their Name",
      city: "Lucknow",
      country: "India",
      coordinates: "26.8467° N, 80.9462° E",
      timezone: "Asia/Kolkata",
    },
    distanceKm: 5476,                                   // Distance in km: Svilengrad → Lucknow
  },


  // ─────────────────────────────────────────────────────────────
  // 3. HERO SECTION
  // ─────────────────────────────────────────────────────────────

  hero: {
    badgeLabel: "Connected",                            // Status badge text between city names
    titleLine1: "Even if we're thousands",              // First line of the main heading
    titleLine2: "of miles apart,",                      // Second line (highlighted in accent color)
    subtitle:                                           // Paragraph below the title
      "you're still my favorite place, my safest harbor, and my constant home.",
    scrollLabel: "Scroll to enter",                     // Text above the scroll indicator
  },


  // ─────────────────────────────────────────────────────────────
  // 4. TIMELINE SECTION — "Our Story"
  // ─────────────────────────────────────────────────────────────

  timeline: {
    heading: "Our Journey",
    description:
      "A timeline of the moments that defined us, counting down the days until the distance is history.",
    events: [
      {
        year: "",
        title: "The First Hello",
        description: "Two completely different worlds collided. A simple message that started everything.",
        icon: "message",                                // Options: "message" | "calendar" | "heart" | "star"
        image: `${basePath}/media/photos/first-hello.jpg`,
      },
      {
        year: "",
        title: "Late Night Talks",
        description: "Falling asleep on chats, sharing freakness under the moonlight, and realizing this was special.",
        icon: "calendar",
      },
      {
        year: "",
        title: "The Distance",
        description: "Miles apart, but closer than ever. Learning to love across time zones and countdowns.",
        icon: "star",
      },
      {
        year: "",
        title: "Forever",
        description: "Every single day I choose you. Standing strong, excited for our future together.",
        icon: "heart",
      },
    ],
  },


  // ─────────────────────────────────────────────────────────────
  // 5. GALLERY SECTION — "Memory Gallery"
  // ─────────────────────────────────────────────────────────────

  gallery: {
    heading: "Love to Do",
    description:
      "Little rituals and favorite moments we share across the miles. Click to view details.",
    memories: [
      {
        title: "Late Night Stargazing",
        date: "",
        location: "Virtual FaceTime Session",
        caption:
          "Even through our screens, we watched the same stars fall, wishing for the day we wouldn't have to look at them alone.",
        image: `${basePath}/media/gallery/stargazing.jpg`,
      },
      {
        title: "The Sunset Countdowns",
        date: "",
        location: "Every Afternoon",
        caption:
          "We started sending photos of our sunsets. Same sun, different horizons, drawing us closer.",
        image: `${basePath}/media/gallery/sunset.jpg`,
      },
      {
        title: "Coffee & Commutes",
        date: "",
        location: "Early Morning Calls",
        caption:
          "Drinking our morning coffee together while navigating our separate daily commutes.",
        image: `${basePath}/media/gallery/coffee-commutes.jpg`,
      },
      {
        title: "Midnight Movie Nights",
        date: "",
        location: "Cozy Blankets & Call",
        caption:
          "Syncing our favorite anime and movies, laughing at the silly moments, and staying up way too late together.",
        image: `${basePath}/media/gallery/movie-nights.jpg`,
      },
    ],
  },


  // ─────────────────────────────────────────────────────────────
  // 5.5. MOMENTS & MEMORIES (Photos & Videos)
  // ─────────────────────────────────────────────────────────────

  moments: {
    badge: "PRECIOUS MOMENTS",
    heading: "Her World & Memories",
    description:
      "A collection of my favorite photos, candid videos, and unforgettable moments of you.",
    filterAll: "All",
    filterPhotos: "Photos",
    filterVideos: "Edits",
    items: [
      {
        id: "1",
        type: "photo",
        title: "That Radiant Smile",
        date: "Cherished Moment",
        src: `${basePath}/media/photos/photo1.jpg`,
        caption: "The smile that lights up my entire world across any distance.",
        tag: "Favorite",
      },
      {
        id: "2",
        type: "video",
        title: "",
        date: "Memories in motion",
        src: `${basePath}/media/videos/video1.mp4`,
        caption: "Hearing your voice and seeing your laugh never fails to make my day.",
        tag: "Edits",
      },
      {
        id: "3",
        type: "photo",
        title: "Unforgettable Gaze",
        date: "Always on my mind",
        src: `${basePath}/media/photos/photo2.jpg`,
        caption: "Every single photograph reminds me how lucky I am.",
        tag: "Moments",
      },
      {
        id: "4",
        type: "video",
        title: "",
        date: "Captured in time",
        src: `${basePath}/media/videos/video2.mp4`,
        caption: "Those spontaneous little seconds that mean the whole universe to me.",
        tag: "Edits",
      },
      {
        id: "5",
        type: "photo",
        title: "My Favorite Person",
        date: "Timeless",
        src: `${basePath}/media/photos/photo3.jpg`,
        caption: "The prettiest soul I know, inside and out.",
        tag: "Favorite",
      },
      {
        id: "6",
        type: "video",
        title: "",
        date: "Forever & always",
        src: `${basePath}/media/videos/video3.mp4`,
        caption: "Every frame with you is my absolute favorite.",
        tag: "Edits",
      },
      {
        id: "7",
        type: "photo",
        title: "Golden Hour Glow",
        date: "Special memory",
        src: `${basePath}/media/photos/photo4.jpg`,
        caption: "A constant reminder of how beautiful you are.",
        tag: "Moments",
      },
    ],
  },


  // ─────────────────────────────────────────────────────────────
  // 6. MY OBSESSION SECTION — Voice notes & videos
  // ─────────────────────────────────────────────────────────────

  obsession: {
    badge: "MY OBSESSION",
    heading: "My Obsession",
    description: "The sound of her voice. The way she moves. I could replay these forever.",
    voiceLabel: "Her Voice",
    videoLabel: "Little Videos",
    voices: [
      {
        id: "voice1",
        title: "Bella's Voice",
        caption: "I've replayed this more times than I can count.",
        src: `${basePath}/media/obsession/voices/bella-voice.m4a`,
        duration: 0,
      },
    ],
    videos: [
      {
        id: "obs-video1",
        title: "Just her",
        caption: "My favorite thing to watch, always.",
        src: `${basePath}/media/obsession/videos/obs-video1.mp4`,
      },
      {
        id: "obs-video2",
        title: "The way she moves",
        caption: "I could watch this on loop forever.",
        src: `${basePath}/media/obsession/videos/obs-video2.mp4`,
      },
    ],
  },


  // ─────────────────────────────────────────────────────────────
  // 7. LETTERS SECTION
  // ─────────────────────────────────────────────────────────────

  letters: {
    heading: "Letters to You",
    description:
      "A collection of letters written across time zones. Hover and tap the envelope to read.",
    envelopeLabel: "Click to open",
    letter: {
      headerLabel: "Private Correspondence",
      number: "No. 01",
      greeting: "My beautiful bella,",
      paragraphs: [
        "There are no words to perfectly describe how much you mean to me. Even with all these miles between us, I feel you right here beside me in everything I do.",
        "One day, the distance will be zero, and I'll finally be able to hold you instead of just missing you. Until then, remember that you are my favorite notification, my favorite thought, and my favorite person.",
      ],
      closing: "Yours always,",
      // Sender name is automatically pulled from people.sender.name
    },
  },


  // ─────────────────────────────────────────────────────────────
  // 7. REASONS SECTION — "Reasons I Love You"
  // ─────────────────────────────────────────────────────────────

  reasons: {
    heading: "Reasons I Love You",
    description: "Hover to read ♡",
    items: [
      "Your beautiful smile 😊✨",
      "How you understand me without words 🥺🤍",
      "Your laugh makes my day 😂💖",
      "You match my same freakness 😈💕",
      "The way you say how are you? 🌸🥹",
      "You are my fav person 👑🥰",
      "Your kindness to others 🌷💫",
      "We can talk for hours 🌙💬",
    ],
  },

  lilies: {
    badge: "IN YOUR LANGUAGE",
    heading: "Blooming Lilies",
    description: "Tap each glowing lily to watch it bloom and whisper a word in Bulgarian.",
    bloomAllLabel: "Bloom All",
    resetLabel: "Rest Lilies",
    items: [
      { bg: "Обичам те", en: "I love you" },
      { bg: "Липсваш ми", en: "I miss you" },
      { bg: "Завинаги", en: "Forever" },
      { bg: "Мое сърце", en: "My heart" },
      { bg: "Ти си моят свят", en: "You are my world" },
      { bg: "Най-красивите очи", en: "The most beautiful eyes" },
    ],
  },


  // ─────────────────────────────────────────────────────────────
  // 8. DISTANCE SECTION
  // ─────────────────────────────────────────────────────────────

  distance: {
    heading: "The Distance",
    description:
      "Connecting coordinates across Europe and Asia, making the space between us feel smaller.",
    routeLabel: "Calculated Route Distance",
    unit: "km",
    heartMessage: "But our hearts? Zero.",
    // City data is automatically pulled from people.sender and people.receiver
  },


  // ─────────────────────────────────────────────────────────────
  // 8.5. QUIZ / QUESTION SECTION — "One Important Question"
  // ─────────────────────────────────────────────────────────────

  quiz: {
    sectionBadge: "ONE IMPORTANT QUESTION",
    titleLine1: "Answer honestly.",
    titleLine2: "I'll wait.",
    description:
      "A completely unbiased, scientifically rigorous quiz. There is exactly one correct answer, and this page is not going to make it easy for you to pick the wrong one.",
    question: "Do you love your Vanitas— at least a little bit?",
    yesButtonText: "YES, OBVIOUSLY",
    noButtonText: "NO",
    noHints: [
      "Go on, try clicking \"No\". I'll wait.",
      "Are you sure? Think about this carefully...",
      "Nice try! But \"No\" is not an option.",
      "Are you really really sure?? 🥺",
      "You're making a mistake! Click YES!",
      "Okay, now you're just being mean! 😂",
      "I will keep shrinking this button forever!",
    ],
    successTitle: "I knew it! ❤️",
    successMessage: "You can't deny the science. I love you to infinity and beyond!",
  },


  // ─────────────────────────────────────────────────────────────
  // 9. PLAYLIST SECTION
  // ─────────────────────────────────────────────────────────────

  playlist: {
    heading: "Her's Favorite Song",
    description:
      "A shared soundtrack of the songs that remind me of you, wherever you are.",
    tracks: [
      {
        title: "we fell in love in october",
        artist: "girl in red",
        durationSeconds: 184,
        src: `${basePath}/audio/we-fell-in-love-in-october.mp3`,
        note: "This song feels like every late-night call where time completely stopped.",
      },
      {
        title: "Change (In the House of Flies)",
        artist: "Deftones",
        durationSeconds: 300,
        src: `${basePath}/audio/change-deftones.mp3`,
        note: "Moody, unforgettable, and effortlessly captivating—just like you.",
      },
      {
        title: "If I Am With You",
        artist: "Jujutsu Kaisen OST",
        durationSeconds: 180,
        src: `${basePath}/audio/if-i-am-with-you.mp3`,
        note: "Because no matter the distance, every quiet moment feels softer with you.",
      },
      {
        title: "Consume",
        artist: "Chase Atlantic (feat. Goon Des Garcons)",
        durationSeconds: 277,
        src: `${basePath}/audio/consume-chase-atlantic.mp3`,
        note: "For the way you stay on my mind from the moment I wake up to midnight.",
      },
    ],
  },


  // ─────────────────────────────────────────────────────────────
  // 10. BUCKET LIST SECTION
  // ─────────────────────────────────────────────────────────────

  bucketList: {
    heading: "Our Bucket List",
    description:
      "A list of simple dreams and big adventures we are writing together.",
    progressLabel: "Dream Progress",
    items: [
      {
        text: "Travel to Japan together during cherry blossom season",
        done: false,
        category: "Travel",                              // Shown as a badge
        icon: "compass",                                 // Options: "compass" | "sparkles" | "heart" | "map" | "camera"
      },
      {
        text: "Build an epic blanket fort and watch movie marathons",
        done: true,
        category: "Cozy",
        icon: "sparkles",
      },
      {
        text: "Adopt a mysterious little black cat together",
        done: false,
        category: "Life",
        icon: "heart",
      },
      {
        text: "Witness the Northern Lights dancing in the night sky",
        done: false,
        category: "Adventure",
        icon: "map",
      },
      {
        text: "Close the physical distance permanently and make a home",
        done: false,
        category: "Milestone",
        icon: "camera",
      },
    ],
  },


  // ─────────────────────────────────────────────────────────────
  // 11. FOOTER
  // ─────────────────────────────────────────────────────────────

  footer: {
    message: "Built with love, across the distance.",
    showCredit: true,
  },

} as const;

// ─────────────────────────────────────────────────────────────
// TYPE EXPORT — Allows TypeScript autocomplete when importing
// ─────────────────────────────────────────────────────────────
export type SiteConfig = typeof siteConfig;
