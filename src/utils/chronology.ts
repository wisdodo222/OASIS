import { ZodiacSign, ChineseZodiac, MoonPhase, TimeMilestone, AgeResults } from "../types";

// Gregorian month days
export function getDaysInMonth(year: number, month: number): number {
  // month is 1-indexed (1 = Jan, 12 = Dec)
  return new Date(year, month, 0).getDate();
}

// Leap year validator
export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

// Calculate leap years lived
export function countLeapYearsLived(dob: Date, target: Date): number {
  let count = 0;
  const start = dob.getFullYear();
  const end = target.getFullYear();
  for (let y = start; y <= end; y++) {
    if (isLeapYear(y)) {
      // Confirm if the birthday fell before or after Feb 29 if at boundary
      if (y === start) {
        if (dob.getMonth() > 1) continue; // After Feb
      }
      if (y === end) {
        if (target.getMonth() < 1 || (target.getMonth() === 1 && target.getDate() < 29)) continue; // Before Feb 29
      }
      count++;
    }
  }
  return count;
}

// Western Zodiac Logic
export function getWesternZodiac(month: number, day: number): ZodiacSign {
  // month is 0-indexed (0 = Jan, 11 = Dec)
  const m = month + 1;
  
  if ((m === 3 && day >= 21) || (m === 4 && day <= 19)) {
    return {
      name: "Aries",
      symbol: "♈",
      element: "Fire",
      traits: ["Courageous", "Energetic", "Passionate", "Independent"]
    };
  }
  if ((m === 4 && day >= 20) || (m === 5 && day <= 20)) {
    return {
      name: "Taurus",
      symbol: "♉",
      element: "Earth",
      traits: ["Reliable", "Patient", "Practical", "Devoted"]
    };
  }
  if ((m === 5 && day >= 21) || (m === 6 && day <= 20)) {
    return {
      name: "Gemini",
      symbol: "♊",
      element: "Air",
      traits: ["Adaptable", "Outgoing", "Intellectual", "Witty"]
    };
  }
  if ((m === 6 && day >= 21) || (m === 7 && day <= 22)) {
    return {
      name: "Cancer",
      symbol: "♋",
      element: "Water",
      traits: ["Intuitive", "Compassionate", "Protective", "Sentimental"]
    };
  }
  if ((m === 7 && day >= 23) || (m === 8 && day <= 22)) {
    return {
      name: "Leo",
      symbol: "♌",
      element: "Fire",
      traits: ["Generous", "Confident", "Charismatic", "Loyal"]
    };
  }
  if ((m === 8 && day >= 23) || (m === 9 && day <= 22)) {
    return {
      name: "Virgo",
      symbol: "♍",
      element: "Earth",
      traits: ["Analytical", "Hardworking", "Kind", "Practical"]
    };
  }
  if ((m === 9 && day >= 23) || (m === 10 && day <= 22)) {
    return {
      name: "Libra",
      symbol: "♎",
      element: "Air",
      traits: ["Diplomatic", "Gracious", "Fair-minded", "Social"]
    };
  }
  if ((m === 10 && day >= 23) || (m === 11 && day <= 21)) {
    return {
      name: "Scorpio",
      symbol: "♏",
      element: "Water",
      traits: ["Resourceful", "Brave", "Passionate", "Stubborn"]
    };
  }
  if ((m === 11 && day >= 22) || (m === 12 && day <= 21)) {
    return {
      name: "Sagittarius",
      symbol: "♐",
      element: "Fire",
      traits: ["Optimistic", "Humorous", "Generous", "Philosophical"]
    };
  }
  if ((m === 12 && day >= 22) || (m === 1 && day <= 19)) {
    return {
      name: "Capricorn",
      symbol: "♑",
      element: "Earth",
      traits: ["Disciplined", "Responsible", "Ambitious", "Patient"]
    };
  }
  if ((m === 1 && day >= 20) || (m === 2 && day <= 18)) {
    return {
      name: "Aquarius",
      symbol: "♒",
      element: "Air",
      traits: ["Progressive", "Original", "Humane", "Independent"]
    };
  }
  return {
    name: "Pisces",
    symbol: "♓",
    element: "Water",
    traits: ["Empathetic", "Artistic", "Wise", "Intuitive"]
  };
}

// Lunar Chinese Zodiac with elemental attachments
export function getChineseZodiac(year: number): ChineseZodiac {
  const animals = [
    { animal: "Monkey", symbol: "🐒", traits: ["Clever", "Inquisitive", "Witty", "Mischievous"], compatibility: "Rat, Dragon" },
    { animal: "Rooster", symbol: "🐓", traits: ["Observant", "Hardworking", "Courageous", "Talented"], compatibility: "Ox, Snake" },
    { animal: "Dog", symbol: "🐕", traits: ["Loyal", "Honest", "Amiable", "Trustworthy"], compatibility: "Tiger, Horse" },
    { animal: "Pig", symbol: "🐖", traits: ["Compassionate", "Generous", "Diligent", "Gentle"], compatibility: "Rabbit, Goat" },
    { animal: "Rat", symbol: "🐀", traits: ["Quick-witted", "Resourceful", "Versatile", "Kind"], compatibility: "Dragon, Monkey" },
    { animal: "Ox", symbol: "🐂", traits: ["Diligent", "Dependable", "Strong", "Determined"], compatibility: "Rat, Snake, Rooster" },
    { animal: "Tiger", symbol: "🐅", traits: ["Brave", "Confident", "Competitive", "Unpredictable"], compatibility: "Horse, Dog" },
    { animal: "Rabbit", symbol: "🐇", traits: ["Gentle", "Quiet", "Elegant", "Alert"], compatibility: "Goat, Pig, Dog" },
    { animal: "Dragon", symbol: "🐉", traits: ["Confident", "Intellectual", "Enthusiastic", "Powerful"], compatibility: "Rat, Monkey, Rooster" },
    { animal: "Snake", symbol: "🐍", traits: ["Enigmatic", "Intelligent", "Wise", "Intuitive"], compatibility: "Dragon, Rooster" },
    { animal: "Horse", symbol: "🐎", traits: ["Animated", "Active", "Energetic", "Warm-hearted"], compatibility: "Tiger, Dog" },
    { animal: "Goat", symbol: "🐐", traits: ["Gentle", "Shy", "Sympathetic", "Amicable"], compatibility: "Rabbit, Horse, Pig" }
  ];

  // Element: based on last digit of Chinese Year
  const matchDigit = year % 10;
  let element: ChineseZodiac["element"] = "Earth";
  if (matchDigit === 0 || matchDigit === 1) element = "Metal";
  else if (matchDigit === 2 || matchDigit === 3) element = "Water";
  else if (matchDigit === 4 || matchDigit === 5) element = "Wood";
  else if (matchDigit === 6 || matchDigit === 7) element = "Fire";
  
  const animalProfile = animals[year % 12];

  return {
    ...animalProfile,
    element
  };
}

// Lunar moon phase approximation using synodic cycle calculation
export function getMoonPhase(birthDate: Date): MoonPhase {
  // Known reference New Moon coordinates: January 6, 2000
  const refNewMoon = new Date(Date.UTC(2000, 0, 6, 18, 14, 0));
  const synodicMonth = 29.530588853; 
  
  const diffTimeMs = birthDate.getTime() - refNewMoon.getTime();
  const diffDays = diffTimeMs / (1000 * 60 * 60 * 24);
  
  // Normalized decimal value inside cycle
  const currentAge = ((diffDays % synodicMonth) + synodicMonth) % synodicMonth;
  
  if (currentAge < 1.845) {
    return { name: "New Moon", symbol: "🌑", description: "Symbolizes quiet renewal, setting deep inner intentions, and blank slates." };
  } else if (currentAge < 5.535) {
    return { name: "Waxing Crescent", symbol: "🌒", description: "Represents early development, emerging ideas, and gentle progressive momentum." };
  } else if (currentAge < 9.225) {
    return { name: "First Quarter", symbol: "🌓", description: "Represents decision making, action taking, and conquering initial obstacles." };
  } else if (currentAge < 12.915) {
    return { name: "Waxing Gibbous", symbol: "🌔", description: "Symbolizes refinement, evaluation, and precise alignment before victory." };
  } else if (currentAge < 16.605) {
    return { name: "Full Moon", symbol: "🌕", description: "Represents peak fulfillment, full exposure, emotional maturity, and high power." };
  } else if (currentAge < 20.295) {
    return { name: "Waning Gibbous", symbol: "🌖", description: "Represents expressing gratitude, sharing harvested wisdom, and mutual support." };
  } else if (currentAge < 23.985) {
    return { name: "Third Quarter", symbol: "🌗", description: "Symbolizes release, letting go of unnecessary baggage, and analytical independence." };
  } else if (currentAge < 27.675) {
    return { name: "Waning Crescent", symbol: "🌘", description: "Represents rest, deep introspection, visual memory storage, and healing." };
  } else {
    return { name: "New Moon", symbol: "🌑", description: "Symbolizes quiet renewal, setting deep inner intentions, and blank slates." };
  }
}

// Birthstone database
const birthDetails = [
  { stone: "Garnet", flower: "Carnation", stoneDesc: "An ancient beacon of constant loyalty, protective grounding energy, and deep vitality." },
  { stone: "Amethyst", flower: "Violet", stoneDesc: "Sovereign stone of pristine clarity, inner equilibrium, intellectual peace, and high wisdom." },
  { stone: "Aquamarine", flower: "Daffodil", stoneDesc: "Evokes serene oceanic clarity, absolute truth, fearlessness, and emotional healing." },
  { stone: "Diamond", flower: "Daisy", stoneDesc: "The ultimate crystalline symbol of diamond-hard invincibility, eternal love, and pure spiritual light." },
  { stone: "Emerald", flower: "Lily of the Valley", stoneDesc: "An historic symbol of vibrant growth, luxury, mental renewal, and infinite abundance." },
  { stone: "Pearl & Moonstone", flower: "Rose", stoneDesc: "Incarnates deep lunar mystery, absolute biological integrity, feminine power, and pure wisdom." },
  { stone: "Ruby", flower: "Larkspur", stoneDesc: "A spark of intense royal passion, supreme self-confidence, dynamic vitality, and courageous action." },
  { stone: "Peridot", flower: "Gladiolus", stoneDesc: "A celestial gemstone representing absolute mental harmony, rich fortune, and radiant light." },
  { stone: "Sapphire", flower: "Aster", stoneDesc: "Ancient emblem of cosmic truth, mental focus, royal nobility, and spiritual wisdom." },
  { stone: "Opal & Tourmaline", flower: "Marigold", stoneDesc: "Fostered by intense physical spectrums of raw creativity, multi-dimensional expression, and deep hope." },
  { stone: "Citrine & Topaz", flower: "Chrysanthemum", stoneDesc: "Vibrant solar energy fields of infinite abundance, prosperity, joy, and physical warmth." },
  { stone: "Blue Topaz & Tanzanite", flower: "Holly", stoneDesc: "High-grade spiritual transformation, tranquil communication, success, and good fortune." }
];

export function getBirthstoneAndFlower(month: number) {
  // month is 0-indexed (0 = January)
  return birthDetails[month] || { stone: "Sovereign Stone", flower: "Aether Flower", stoneDesc: "Infinite stardust qualities." };
}

// Calculated Weekday Fun facts mapping
const weekdayFunFacts: Record<string, string> = {
  "Sunday": "Sundays represent pure solar energy—imbued with natural creativity, core vitality, and social warmth.",
  "Monday": "Mondays align with dynamic lunar currents—embodying intuition, empathetic leadership, and adaptability.",
  "Tuesday": "Tuesdays are fueled by intense martial sparks—exuding high stamina, courage, and focused execution.",
  "Wednesday": "Wednesdays thrive on fast-paced intellectual pathways—representing articulate speaking, analytical prowess, and travel.",
  "Thursday": "Thursdays are gifted with expansive, jovial waves—radiating massive good fortune, generosity, and academic success.",
  "Friday": "Fridays are blessed by beautiful arts and harmony—exuding natural magnetism, elegance, and aesthetic genius.",
  "Saturday": "Saturdays possess grounding energies—standing for structured authority, immense patience, and long-term legacy."
};

// Main Age computation function
export function calculateAgeTelemetry(dobString: string, targetString: string): AgeResults {
  const dob = new Date(dobString);
  const target = new Date(targetString);

  // Normalize midnight times for absolute Gregorian calculation
  const bDate = new Date(dob.getFullYear(), dob.getMonth(), dob.getDate());
  const tDate = new Date(target.getFullYear(), target.getMonth(), target.getDate());

  let years = tDate.getFullYear() - bDate.getFullYear();
  let months = tDate.getMonth() - bDate.getMonth();
  let days = tDate.getDate() - bDate.getDate();

  if (days < 0) {
    let prevMonth = tDate.getMonth(); // 0-indexed
    let prevYear = tDate.getFullYear();
    if (prevMonth === 0) {
      prevMonth = 12; // Roll over to Dec
      prevYear -= 1;
    }
    const daysInPrev = getDaysInMonth(prevYear, prevMonth);
    days += daysInPrev;
    months -= 1;
  }

  if (months < 0) {
    months += 12;
    years -= 1;
  }

  // Precise total elapsed calculations using millisecond subtraction
  const msDob = Date.UTC(bDate.getFullYear(), bDate.getMonth(), bDate.getDate());
  const msTarget = Date.UTC(tDate.getFullYear(), tDate.getMonth(), tDate.getDate());
  const differenceSec = (msTarget - msDob) / 1000;
  
  const totalDays = Math.floor(differenceSec / (3600 * 24));
  const totalWeeks = Math.floor(totalDays / 7);
  const totalMonths = (years * 12) + months;
  const totalHours = totalDays * 24;
  const totalMinutes = totalHours * 60;
  const totalSeconds = totalMinutes * 60;
  const totalMilliseconds = totalSeconds * 1000;

  // Leap Years
  const leapYearsLived = countLeapYearsLived(bDate, tDate);

  // Day born
  const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const dayOfWeekBorn = weekdays[dob.getDay()];

  // Next birthday calculation
  const tYear = tDate.getFullYear();
  let nextBday = new Date(tYear, dob.getMonth(), dob.getDate());
  if (nextBday < tDate) {
    nextBday.setFullYear(tYear + 1);
  }

  const diffTimeToBday = nextBday.getTime() - tDate.getTime();
  const bdayDaysLeft = Math.ceil(diffTimeToBday / (1000 * 60 * 60 * 24));
  const bdayWeekdayName = weekdays[nextBday.getDay()];
  const isToday = bdayDaysLeft === 365 || bdayDaysLeft === 366 || bdayDaysLeft === 0;

  // Astrological
  const western = getWesternZodiac(dob.getMonth(), dob.getDate());
  const chinese = getChineseZodiac(dob.getFullYear());
  const stones = getBirthstoneAndFlower(dob.getMonth());
  const moonPhase = getMoonPhase(dob);

  // Landmarks dynamic construction
  const rawLandmarks = [
    { units: 5000, multiplier: 24 * 60 * 60 * 1000, label: "5,000 Days Lived Luminous Marker" },
    { units: 10000, multiplier: 24 * 60 * 60 * 1000, label: "10,000 Days Lived Sovereign Marker" },
    { units: 15000, multiplier: 24 * 60 * 60 * 1000, label: "15,000 Days Lived Golden Milestone" },
    { units: 20000, multiplier: 24 * 60 * 60 * 1000, label: "20,000 Days Lived Diamond Landmark" },
    { units: 25000, multiplier: 24 * 60 * 60 * 1000, label: "25,000 Days Lived Cosmic Landmark" },
    { units: 30000, multiplier: 24 * 60 * 60 * 1000, label: "30,000 Days Lived Century Anchor" },
    { units: 500000000, multiplier: 1000, label: "500 Million Seconds Cosmic Beat" },
    { units: 1000000000, multiplier: 1000, label: "1 Billion Seconds Interstellar Mark" }
  ];

  const milestones: TimeMilestone[] = rawLandmarks.map(landmark => {
    const landmarkTime = dob.getTime() + (landmark.units * landmark.multiplier);
    const landmarkDate = new Date(landmarkTime);
    const passed = tDate >= landmarkDate;
    const diffDays = Math.ceil(Math.abs(landmarkDate.getTime() - tDate.getTime()) / (1000 * 60 * 60 * 24));
    
    return {
      label: landmark.label,
      date: landmarkDate,
      passed,
      daysRemainingOrAgo: diffDays
    };
  });

  return {
    years,
    months,
    days,
    totalMonths,
    totalWeeks,
    totalDays,
    totalHours,
    totalMinutes,
    totalSeconds,
    totalMilliseconds,
    dayOfWeekBorn,
    leapYearsLived,
    birthdayCountdown: {
      daysLeft: isToday ? 0 : bdayDaysLeft,
      weekday: bdayWeekdayName,
      nextBirthdayDate: nextBday,
      isToday,
      weekdayFunFact: weekdayFunFacts[bdayWeekdayName] || "A highly energetic, productive chronological transition coordinates."
    },
    astrology: {
      western,
      chinese,
      birthstone: stones.stone,
      birthFlower: stones.flower,
      birthstoneDescription: stones.stoneDesc
    },
    moonPhase,
    milestones,
    dobFormatted: bDate.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
    targetFormatted: tDate.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
  };
}
