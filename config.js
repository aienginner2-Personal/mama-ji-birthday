/**
 * ============================================================================
 *  BIRTHDAY WISH WEBSITE — SINGLE CONFIGURATION FILE
 * ============================================================================
 *  Edit ONLY this file to customize names, age, message, photos, music & colors!
 *  Save the file and refresh your browser to see every change right away.
 * ============================================================================
 */

window.BIRTHDAY_CONFIG = {
  // 1. MAMA JI DETAILS
  mamaJi: {
    // Full name shown in the big birthday heading ("Happy Birthday, [NAME]! 🎂")
    name: "Mama Ji",

    // Short name used in visitor greetings ("Rohan ki taraf se Mama Ji ko...")
    shortName: "Mama Ji",

    // Optional age milestone (e.g., 35). Leave as null to hide the age pill.
    age: null,

    // Small festive tag above the hero headline
    badgeText: "Janmdin Special Celebration ✨",

    // Main portrait photo shown in the hero section
    heroPhoto: "photos/photo-04.webp",
    heroPhotoAlt: "Mama Ji smiling in front of golden Happy Birthday balloons",
    heroPhotoRibbon: "Duniya Ke Best Mama Ji 👑",
  },

  // 2. WELCOME SCREEN
  welcome: {
    eyebrow: "✨ Ek Khaas Surprise Aapke Liye ✨",
    subtitle: "Dil se banaya gaya ek chhota sa tohfa",
    tapText: "Tap to open 🎁",
  },

  // 3. WISH BANNER & HEARTFELT LETTER (HINGLISH)
  wish: {
    defaultGreeting: "Dil se Mama Ji ko Janmdin ki Hardik Shubhkamnayein 🎉",

    headingPrefix: "Happy Birthday,",
    letterTitle: "Dil Se Ek Pyara Sa Paigaam 💌",

    // Each item in this array is a paragraph typed by the typewriter effect.
    // Feel free to edit, add, or personalize these lines!
    messageParagraphs: [
      "Pyare Mama Ji, aaj ka din sirf ek birthday nahi, balki un sabhi khushiyon aur pyaar ka jashn hai jo aapne hamesha sabko diya hai.",
      "Aapka saath, aapki muskaan, aur har mushkil waqt mein aapka haske support karna — yeh sab hamare liye kisi anmol tohfe se kam nahi hai. Chahe family function ho ya koi trip, jahan aap hote hain wahan ronaq apne aap aa jaati hai!",
      "Dil se yahi dua hai ki aapka aane wala har saal nayi kamyabi, behtar sehat, aur behisaab khushiyon se bhara rahe. Hamesha aise hi haste, muskurate aur chamakte rahiye! 🌟",
    ],

    letterSignOff: "Aapke Sabhi Apnon Ki Taraf Se, Bahut Saara Pyaar ❤️",
    skipTypewriterLabel: "Pura message padhein →",
  },

  // 4. PHOTO GALLERY
  // Put your photos in the /photos folder and list them below.
  // Tip: Even if you only list 2 or 3 photos, the gallery automatically repeats
  // (loops) them so the slideshow and grid always look full and balanced!
  gallery: {
    title: "Khubsurat Yaadein 📸",
    subtitle: "Har tasveer mein chhupi hai ek pyaari si kahani — tap karke bada dekhein",
    minGridItems: 8, // Minimum cards shown in grid (auto-repeats photos if fewer)
    slideshowIntervalMs: 4200, // Time per slide in milliseconds
    photos: [
      {
        src: "photos/photo-04.webp",
        caption: "Celebration mode ON — hamesha aise hi shine karte rahiye! ✨",
        alt: "Mama Ji in maroon shirt in front of birthday balloons",
      },
      {
        src: "photos/photo-01.webp",
        caption: "Shahi andaaz aur khushiyon bhari muskaan 👑",
        alt: "Mama Ji in traditional wedding attire with family",
      },
      {
        src: "photos/photo-05.webp",
        caption: "Pahadon ki taazi hawa aur cool vibes 🏔️",
        alt: "Mama Ji smiling in the mountains",
      },
      {
        src: "photos/photo-02.webp",
        caption: "Ek khubsurat saath aur yaadgar pal 💛",
        alt: "Family celebration portrait",
      },
      {
        src: "photos/photo-08.webp",
        caption: "Full festive mood aur stylish look 🎉",
        alt: "Mama Ji at a festive party lounge",
      },
      {
        src: "photos/photo-06.webp",
        caption: "Safar chahe lamba ho, muskaan hamesha saath rehti hai 🚗",
        alt: "Mama Ji on a scenic mountain road trip",
      },
      {
        src: "photos/photo-03.webp",
        caption: "Khushi ke lamhe jab sab saath jhoom uthein 💃🕺",
        alt: "Joyful celebration dance moment",
      },
      {
        src: "photos/photo-09.webp",
        caption: "Golden glow aur ekdum royal personality ✨",
        alt: "Mama Ji standing against golden lit panels",
      },
      {
        src: "photos/photo-07.webp",
        caption: "Har jagah masti aur positive energy 😄",
        alt: "Mama Ji smiling outdoors in sunglasses",
      },
      {
        src: "photos/photo-10.webp",
        caption: "Hariyali, baadal aur befikr muskaan 🌿",
        alt: "Mama Ji overlooking lush green hills",
      },
    ],
  },

  // 5. BIRTHDAY CAKE & CANDLE BLOWING SECTION
  cake: {
    title: "Cake Time! 🎂",
    subtitle: "Chaliye ek pyara sa wish maang kar candles bujhate hain",
    candleCount: 5, // Number of candles on the cake (3 to 7 works best)
    wishPrompt: "Aankhein band karo, ek pyaari si wish mango... 🌟",
    wishButtonText: "Make a Wish 🌟",
    wishReadyText: "Wish lock ho gayi! Ab zor se phoonk maaro 💨",
    blowButtonText: "Phoonk Maro 💨",
    micButtonText: "Mic se Phoonk Maaro 🎤",
    celebrationHeading: "Happy Birthday",
    celebrationSubtext: "Aapki har dua aur har khwaish poori ho! 🎉✨",
    relightButtonText: "Dobara Candles Jalayein 🕯️",
  },

  // 6. ANIMATED 1:1 SCATTERED PHOTO FRAMES ACROSS THE PAGE
  // Mama Ji's photos float and cycle gently at separate spots around the site
  backgroundGallery: {
    enabled: true,
    cycleIntervalMs: 3800,
  },

  // 7. ENDING MESSAGE & REPLAY
  ending: {
    blessing: "Aap humesha khush rahein, swasth rahein 🙏",
    subtext:
      "Ishwar se yahi prarthana hai ki aapke chehre ki yeh muskaan hamesha barkarar rahe aur har din nayi khushiyan laaye.",
    replayButtonText: "Replay 🔁",
  },

  // 8. BACKGROUND MUSIC
  music: {
    enabled: true,
    src: "audio/Kya Baat Hai Thara Tama Jama (Official Video) Bintu Pabra _ Pranjal Dahiya _ New Haryanvi Song 2026.mp3",
    volume: 0.65,
  },

  // 9. THEME COLORS (Gold, Maroon & Cream — Safe for Light & Dark Modes)
  theme: {
    primaryMaroon: "#6e132b",
    deepMaroon: "#390715",
    gold: "#d4a038",
    goldLight: "#f4d483",
    cream: "#fdf7ee",
    creamCard: "#fffaf2",
    darkText: "#2c1118",
    respectSystemDarkMode: true,
  },
};
