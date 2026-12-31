import "server-only";
import { createHash } from "node:crypto";
import type { BiblePromise } from "./types";

// Server-only on purpose: the browser never receives a promise until a
// submission has been saved.
//
// English: World English Bible (public domain).
// Telugu: Indian Revised Version (IRV) Telugu 2019, (c) 2017 Bridge Connectivity
// Solutions, CC BY-SA 4.0. Wording is unchanged; unpaired quotation marks were
// tidied. Keep the credit line on the card if you keep this text.
const PROMISES: BiblePromise[] = [
  {
    reference: "Jeremiah 29:11",
    referenceTe: "యిర్మీయా 29:11",
    en: "“For I know the thoughts that I think toward you,” says the LORD, “thoughts of peace, and not of evil, to give you hope and a future.”",
    te: "‘ఎందుకంటే, మీ కోసం నేను ఉద్దేశించిన ప్రణాళికలు నాకే తెలుసు,’ ఇది యెహోవా వాక్కు. ‘అవి మీకు ఒక భవిష్యత్తునూ, నిరీక్షణనూ కలిగించే సమాధానకరమైన ప్రణాళికలే. అవి హానికరమైనవి కావు.’",
  },
  {
    reference: "Isaiah 43:19",
    referenceTe: "యెషయా 43:19",
    en: "Behold, I will do a new thing. It springs out now. Don’t you know it? I will even make a way in the wilderness, and rivers in the desert.",
    te: "ఇదిగో, నేనొక కొత్త కార్యం చేస్తున్నాను. అది ఇప్పటికే మొదలైంది. మీరు దాన్ని గమనించరా? నేను అరణ్యంలో దారి నిర్మిస్తాను. ఎడారిలో నదులు ప్రవహింపజేస్తాను.",
  },
  {
    reference: "Isaiah 43:2",
    referenceTe: "యెషయా 43:2",
    en: "When you pass through the waters, I will be with you, and through the rivers, they will not overflow you. When you walk through the fire, you will not be burned, and flame will not scorch you.",
    te: "నువ్వు ప్రవాహాలను దాటేటప్పుడు నేను నీకు తోడుగా ఉంటాను. నదులగుండా వెళ్ళేటప్పుడు అవి నిన్ను ముంచివేయవు. నువ్వు అగ్నిగుండా నడచినా కాలిపోవు, జ్వాలలు నీకు కీడు చేయవు",
  },
  {
    reference: "Psalm 32:8",
    referenceTe: "కీర్తనలు 32:8",
    en: "I will instruct you and teach you in the way which you shall go. I will counsel you with my eye on you.",
    te: "నీకు ఉపదేశం చేస్తాను. నువ్వు నడవాల్సిన మార్గం నీకు బోధిస్తాను. నీ మీద నా దృష్టి ఉంచి నీకు ఉపదేశం చేస్తాను.",
  },
  {
    reference: "Joshua 1:9",
    referenceTe: "యెహోషువ 1:9",
    en: "Haven’t I commanded you? Be strong and courageous. Don’t be afraid. Don’t be dismayed, for the LORD your God is with you wherever you go.",
    te: "నేను ఆజ్ఞ ఇచ్చాను గదా, నిబ్బరం కలిగి ధైర్యంగా ఉండు, దిగులు పడకు, భయపడకు. నీవు నడిచే మార్గమంతా నీ దేవుడైన యెహోవా నీకు తోడుగా ఉంటాడు.",
  },
  {
    reference: "Philippians 4:19",
    referenceTe: "ఫిలిప్పీయులకు 4:19",
    en: "My God will supply every need of yours according to his riches in glory in Christ Jesus.",
    te: "కాగా నా దేవుడు తన ఐశ్వర్యంతో క్రీస్తు యేసు మహిమలో మీ ప్రతి అవసరాన్నీ తీరుస్తాడు.",
  },
  {
    reference: "Isaiah 40:31",
    referenceTe: "యెషయా 40:31",
    en: "But those who wait for the LORD will renew their strength. They will mount up with wings like eagles. They will run, and not be weary. They will walk, and not faint.",
    te: "అయితే యెహోవా కోసం కనిపెట్టే వారు నూతన బలం పొందుతారు. వారు పక్షిరాజుల్లాగా రెక్కలు చాపి పైకి ఎగురుతారు. అలసిపోకుండా పరుగెత్తుతారు, సోలిపోకుండా నడిచిపోతారు.",
  },
  {
    reference: "Psalm 23:1",
    referenceTe: "కీర్తనలు 23:1",
    en: "The LORD is my shepherd; I shall lack nothing.",
    te: "యెహోవా నా కాపరి. నాకు ఏ లోటూ లేదు.",
  },
  {
    reference: "Psalm 121:7",
    referenceTe: "కీర్తనలు 121:7",
    en: "The LORD will keep you from all evil. He will keep your soul.",
    te: "ఎలాంటి ప్రమాదం జరగకుండా యెహోవా నిన్ను కాపాడతాడు. నీ ప్రాణాన్ని కాపాడేది ఆయనే.",
  },
  {
    reference: "Psalm 121:8",
    referenceTe: "కీర్తనలు 121:8",
    en: "The LORD will keep your going out and your coming in, from this time forward, and forever more.",
    te: "ఇకనుండి అన్ని వేళలా నువ్వు చేసే వాటన్నిటిలో యెహోవా నిన్ను కాపాడతాడు.",
  },
  {
    reference: "Proverbs 3:6",
    referenceTe: "సామెతలు 3:6",
    en: "In all your ways acknowledge him, and he will make your paths straight.",
    te: "ఆయన అధికారానికి నిన్ను నీవు అప్పగించుకో. అప్పుడు ఆయన నీ మార్గాలన్నీ సరళం చేస్తాడు.",
  },
  {
    reference: "Matthew 11:28",
    referenceTe: "మత్తయి 11:28",
    en: "“Come to me, all you who labor and are heavily burdened, and I will give you rest.”",
    te: "“మోయలేని బరువు మోస్తూ అలిసిపోయిన మీరంతా నా దగ్గరికి రండి. నేను మీకు విశ్రాంతి నిస్తాను.”",
  },
  {
    reference: "John 14:27",
    referenceTe: "యోహాను 14:27",
    en: "Peace I leave with you. My peace I give to you; not as the world gives, I give to you. Don’t let your heart be troubled, neither let it be fearful.",
    te: "శాంతి మీకిచ్చి వెళ్తున్నాను. నా శాంతి మీకు ఇస్తున్నాను. లోకం ఇచ్చినట్టుగా కాదు. మీ హృదయం కలవరం చెందనివ్వకండి, భయపడకండి.",
  },
  {
    reference: "Psalm 65:11",
    referenceTe: "కీర్తనలు 65:11",
    en: "You crown the year with your bounty. Your carts overflow with abundance.",
    te: "సంవత్సరమంతటికీ నీ మంచితనం ఒక కిరీటంగా ఉంది. నీ రథ చక్రాల జాడలు సారం ఒలికిస్తున్నాయి.",
  },
  {
    reference: "Philippians 4:13",
    referenceTe: "ఫిలిప్పీయులకు 4:13",
    en: "I can do all things through Christ who strengthens me.",
    te: "నన్ను బలపరచే వాడి ద్వారా నేను సమస్తాన్నీ చేయగలను.",
  },
  {
    reference: "2 Thessalonians 3:3",
    referenceTe: "2 థెస్సలొనీకయులకు 3:3",
    en: "But the Lord is faithful, who will establish you and guard you from the evil one.",
    te: "అయితే ప్రభువు నమ్మదగినవాడు. ఆయన మిమ్మల్ని స్థిరపరచి దుష్టుడి నుండి కాపాడతాడు.",
  },
  {
    reference: "Lamentations 3:23",
    referenceTe: "విలాపవాక్యములు 3:23",
    en: "They are new every morning. Great is your faithfulness.",
    te: "ప్రతి రోజూ మళ్ళీ కొత్తగా ఆయన దయగల చర్యలు చేస్తాడు. నీ నమ్మకత్వం ఎంతో గొప్పది!",
  },
  {
    reference: "Isaiah 58:11",
    referenceTe: "యెషయా 58:11",
    en: "And the LORD will guide you continually, satisfy your soul in dry places, and make your bones strong. You will be like a watered garden, and like a spring of water whose waters don’t fail.",
    te: "అప్పుడు యెహోవా ఎప్పటికీ నీకు దారి చూపుతూ ఉంటాడు. ఎండిపోయిన నీ ఆత్మను తృప్తిపరుస్తాడు. నీ ఎముకలను బలపరుస్తాడు. నువ్వు నీరు కట్టిన తోటలాగా ఉంటావు. ఎన్నడూ ఆగని నీటి ఊటలాగా ఉంటావు.",
  },
  {
    reference: "Psalm 91:11",
    referenceTe: "కీర్తనలు 91:11",
    en: "For he will put his angels in charge of you, to guard you in all your ways.",
    te: "నువ్వు చేసే వాటన్నిటిలో నిన్ను కాపాడడానికి ఆయన తన దూతలను పురమాయిస్తాడు.",
  },
  {
    reference: "Psalm 46:1",
    referenceTe: "కీర్తనలు 46:1",
    en: "God is our refuge and strength, a very present help in trouble.",
    te: "దేవుడు మన ఆశ్రయం. మన బలం. సమస్యల్లో మన తక్షణ సహాయం.",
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
