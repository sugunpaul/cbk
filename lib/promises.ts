import "server-only";
import { createHash } from "node:crypto";
import type { BiblePromise } from "./types";

// Server-only on purpose: the browser never receives a promise until a
// submission has been saved.
//
// English: World English Bible (public domain).
// Telugu: Indian Revised Version (IRV) Telugu 2019, (c) 2017 Bridge Connectivity
// Solutions, CC BY-SA 4.0. Keep the credit line on the card if you keep this text.
//
// Short on purpose, so each language fits on two lines. Some are part of a verse,
// but the words are exactly the translation's; only opening capitals and the
// punctuation at either end were tidied.
export const PROMISES: BiblePromise[] = [
  {
    reference: "Haggai 2:19",
    referenceTe: "హగ్గయి 2:19",
    en: "From today I will bless you.",
    te: "ఇది మొదలు నేను మిమ్మల్ని ఆశీర్వదిస్తాను.",
  },
  {
    reference: "Isaiah 43:19",
    referenceTe: "యెషయా 43:19",
    en: "Behold, I will do a new thing.",
    te: "ఇదిగో, నేనొక కొత్త కార్యం చేస్తున్నాను.",
  },
  {
    reference: "Revelation 21:5",
    referenceTe: "ప్రకటన 21:5",
    en: "“Behold, I am making all things new.”",
    te: "“చూడండి, అన్నిటినీ కొత్తవిగా చేస్తున్నాను.”",
  },
  {
    reference: "Isaiah 60:1",
    referenceTe: "యెషయా 60:1",
    en: "Arise, shine; for your light has come, and the LORD’s glory has risen on you!",
    te: "లే, ప్రకాశించు! నీకు వెలుగు వచ్చింది. యెహోవా మహిమ నీ మీద ఉదయించింది.",
  },
  {
    reference: "Joshua 1:9",
    referenceTe: "యెహోషువ 1:9",
    en: "The LORD your God is with you wherever you go.",
    te: "నీవు నడిచే మార్గమంతా నీ దేవుడైన యెహోవా నీకు తోడుగా ఉంటాడు.",
  },
  {
    reference: "Deuteronomy 31:8",
    referenceTe: "ద్వితీయోపదేశకాండము 31:8",
    en: "The LORD himself is who goes before you. He will be with you.",
    te: "నీకు ముందుగా వెళ్ళేవాడు యెహోవాయే. ఆయన నీతో ఉంటాడు.",
  },
  {
    reference: "Exodus 33:14",
    referenceTe: "నిర్గమకాండము 33:14",
    en: "“My presence will go with you, and I will give you rest.”",
    te: "“నా సన్నిధి నీకు తోడుగా వస్తుంది. నేను నీకు నెమ్మది కలుగజేస్తాను.”",
  },
  {
    reference: "Isaiah 41:10",
    referenceTe: "యెషయా 41:10",
    en: "I will strengthen you. Yes, I will help you.",
    te: "నేను నిన్ను బలపరుస్తాను. నీకు సహాయం చేస్తాను.",
  },
  {
    reference: "Isaiah 40:31",
    referenceTe: "యెషయా 40:31",
    en: "Those who wait for the LORD will renew their strength.",
    te: "యెహోవా కోసం కనిపెట్టే వారు నూతన బలం పొందుతారు.",
  },
  {
    reference: "Philippians 4:13",
    referenceTe: "ఫిలిప్పీయులకు 4:13",
    en: "I can do all things through Christ who strengthens me.",
    te: "నన్ను బలపరచే వాడి ద్వారా నేను సమస్తాన్నీ చేయగలను.",
  },
  {
    reference: "Matthew 19:26",
    referenceTe: "మత్తయి 19:26",
    en: "“With God all things are possible.”",
    te: "“దేవునికి సమస్తమూ సాధ్యమే.”",
  },
  {
    reference: "Romans 8:31",
    referenceTe: "రోమీయులకు 8:31",
    en: "If God is for us, who can be against us?",
    te: "దేవుడు మన పక్షాన ఉండగా మనకు విరోధి ఎవడు?",
  },
  {
    reference: "Psalm 23:1",
    referenceTe: "కీర్తనలు 23:1",
    en: "The LORD is my shepherd; I shall lack nothing.",
    te: "యెహోవా నా కాపరి. నాకు ఏ లోటూ లేదు.",
  },
  {
    reference: "Psalm 29:11",
    referenceTe: "కీర్తనలు 29:11",
    en: "The LORD will bless his people with peace.",
    te: "యెహోవా తన ప్రజలకు శాంతిని ఆశీర్వాదంగా ఇస్తాడు.",
  },
  {
    reference: "Psalm 37:4",
    referenceTe: "కీర్తనలు 37:4",
    en: "Delight yourself in the LORD, and he will give you the desires of your heart.",
    te: "యెహోవాలో ఆనందించు. నీ హృదయంలోని ఆశలన్నిటినీ ఆయన తీరుస్తాడు.",
  },
  {
    reference: "Psalm 46:1",
    referenceTe: "కీర్తనలు 46:1",
    en: "God is our refuge and strength, a very present help in trouble.",
    te: "దేవుడు మన ఆశ్రయం. మన బలం. సమస్యల్లో మన తక్షణ సహాయం.",
  },
  {
    reference: "Psalm 118:14",
    referenceTe: "కీర్తనలు 118:14",
    en: "The LORD is my strength and song. He has become my salvation.",
    te: "యెహోవా నా బలం, నా గానం. ఆయనే నా రక్షణాధారం.",
  },
  {
    reference: "Psalm 119:105",
    referenceTe: "కీర్తనలు 119:105",
    en: "Your word is a lamp to my feet, and a light for my path.",
    te: "నీ వాక్కు నా పాదాలకు దీపం, నా దారిలో వెలుగు.",
  },
  {
    reference: "Psalm 121:7",
    referenceTe: "కీర్తనలు 121:7",
    en: "The LORD will keep you from all evil.",
    te: "ఎలాంటి ప్రమాదం జరగకుండా యెహోవా నిన్ను కాపాడతాడు.",
  },
  {
    reference: "Proverbs 16:3",
    referenceTe: "సామెతలు 16:3",
    en: "Commit your deeds to the LORD, and your plans shall succeed.",
    te: "నీ పనుల భారమంతా యెహోవా మీద ఉంచు. అప్పుడు నీ ఆలోచనలు సఫలం అవుతాయి.",
  },
];

/**
 * Spreads people evenly across the promises, but always gives one person the same
 * promise, so nobody can submit again (or delete and retry) to pick another verse.
 */
export function promiseFor(personKey: string): BiblePromise {
  const hash = createHash("sha256").update(personKey).digest();
  return PROMISES[hash.readUInt32BE(0) % PROMISES.length];
}
