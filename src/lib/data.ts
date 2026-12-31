/**
 * Sample content for the frontend MVP. Every price, list, person and slot lives here so that
 * Phase 2 can replace this file with API calls without touching the pages.
 */
import { T, type Text } from "./i18n.ts";
import type { PhotoName } from "./photos.ts";

/* Samagri ---------------------------------------------------------------- */

export const categories = {
  altar: T("For the altar", "वेदीका लागि"),
  offering: T("To offer", "चढाउनका लागि"),
  flame: T("Lamp, incense and fire", "दियो, धूप र अग्नि"),
  cloth: T("Cloth and thread", "वस्त्र र धागो"),
};

/** Items with a model can be placed on the 3D thali. */
export type Model =
  | "kalash" | "coconut" | "diya" | "flowers" | "fruits" | "rice"
  | "betel" | "incense" | "ghee" | "panchamrit" | "tika" | "leaves";

export type Item = { name: Text; category: keyof typeof categories; cost: number; model?: Model };

export const items = {
  kalash: { name: T("Kalash (copper or brass)", "कलश (तामा वा पित्तल)"), category: "altar", cost: 950, model: "kalash" },
  coconut: { name: T("Coconut, with husk tuft", "नरिवल, टुप्पीसहित"), category: "altar", cost: 120, model: "coconut" },
  mango: { name: T("Mango leaves", "आँपको पात"), category: "altar", cost: 50 },
  rice: { name: T("Unbroken rice (akshata)", "अक्षता (नटुटेको चामल)"), category: "altar", cost: 180, model: "rice" },
  tika: { name: T("Sindoor and abir", "सिन्दूर र अबिर"), category: "altar", cost: 80, model: "tika" },
  betel: { name: T("Betel nuts (supari)", "सुपारी"), category: "offering", cost: 150, model: "betel" },
  flowers: { name: T("Marigolds and seasonal flowers", "सयपत्री र मौसमी फूल"), category: "offering", cost: 250, model: "flowers" },
  fruits: { name: T("Fruits, including bananas", "फलफूल, केरासहित"), category: "offering", cost: 450, model: "fruits" },
  panchamrit: { name: T("Panchamrit: milk, curd, ghee, honey, sugar", "पञ्चामृत: दूध, दही, घिउ, मह, चिनी"), category: "offering", cost: 350, model: "panchamrit" },
  sweets: { name: T("Sweets for prasad", "प्रसादका लागि मिठाई"), category: "offering", cost: 400 },
  bel: { name: T("Bel leaves", "बेलपत्र"), category: "offering", cost: 60, model: "leaves" },
  tulsi: { name: T("Tulsi leaves", "तुलसीपत्र"), category: "offering", cost: 30, model: "leaves" },
  dubo: { name: T("Dubo grass", "दुबो"), category: "offering", cost: 30, model: "leaves" },
  til: { name: T("Black sesame (til)", "कालो तिल"), category: "offering", cost: 90 },
  jau: { name: T("Barley (jau)", "जौ"), category: "offering", cost: 70 },
  kheer: { name: T("Rice, milk and sugar for kheer", "खीरका लागि चामल, दूध र चिनी"), category: "offering", cost: 320 },
  diya: { name: T("Diyo with cotton wicks", "दियो र कपासको बत्ती"), category: "flame", cost: 60, model: "diya" },
  ghee: { name: T("Cow ghee", "गाईको घिउ"), category: "flame", cost: 550, model: "ghee" },
  incense: { name: T("Incense sticks", "धूपबत्ती"), category: "flame", cost: 100, model: "incense" },
  camphor: { name: T("Camphor", "कपूर"), category: "flame", cost: 80 },
  wood: { name: T("Firewood and charu for hom", "होमका लागि दाउरा र चरु"), category: "flame", cost: 700 },
  janai: { name: T("Janai (sacred thread)", "जनै"), category: "cloth", cost: 50 },
  thread: { name: T("Raksha thread", "रक्षा धागो (डोरो)"), category: "cloth", cost: 30 },
  redcloth: { name: T("Red cloth", "रातो कपडा"), category: "cloth", cost: 200 },
  whitecloth: { name: T("White cloth or dhoti", "सेतो कपडा वा धोती"), category: "cloth", cost: 600 },
  yellowcloth: { name: T("Yellow cloth", "पहेँलो कपडा"), category: "cloth", cost: 220 },
  kush: { name: T("Kush grass", "कुश"), category: "altar", cost: 60 },
  tapari: { name: T("Leaf plates (tapari, duna)", "टपरी र दुना"), category: "altar", cost: 120 },
  silver: { name: T("Small spoon and bowl for first rice", "पहिलो भातका लागि चम्चा र कचौरा"), category: "altar", cost: 1500 },
  book: { name: T("Books, pen and ink", "पुस्तक, कलम र मसी"), category: "altar", cost: 300 },
  coins: { name: T("Coins and account books", "सिक्का र बहीखाता"), category: "altar", cost: 200 },
} satisfies Record<string, Item>;

export type ItemId = keyof typeof items;
export const item = (id: ItemId): Item => items[id];

/* Rituals ---------------------------------------------------------------- */

type Line = [id: ItemId, quantity: Text];

export type Ritual = {
  slug: string;
  name: Text;
  photo?: PhotoName;
  group: "life" | "home" | "deity";
  /** When in a life this samskara falls. Set only on group "life". */
  stage?: Text;
  summary: Text;
  meaning: Text;
  when: Text;
  hours: [number, number];
  priests: [number, number];
  cost: [number, number];
  online: boolean;
  steps: Text[];
  /** Requirements vary, so every list says whose practice it follows. */
  practice: Text;
  samagri: Line[];
};

const q = (count: string, unitEn: string, unitNe: string): Text =>
  T(`${count} ${unitEn}`, `${count.replace(/\d/g, (d) => "०१२३४५६७८९"[+d])} ${unitNe}`);
const pcs = (c: number) => q(String(c), c === 1 ? "piece" : "pieces", "वटा");
const g = (c: number) => q(String(c), "g", "ग्राम");
const pack = (c: number) => q(String(c), c === 1 ? "packet" : "packets", "प्याकेट");
const set = q("1", "set", "सेट");
const handful = T("A handful", "एक मुठी");

const hill = T("common hill (Parbatiya) practice", "प्रचलित पर्वतीय परम्परा");

const altar: Line[] = [
  ["kalash", pcs(1)], ["coconut", pcs(1)], ["rice", g(500)], ["tika", pack(1)],
  ["betel", pcs(11)], ["flowers", T("2 garlands and loose flowers", "२ माला र छुट्टा फूल")],
  ["diya", pcs(5)], ["ghee", g(250)], ["incense", pack(1)],
];
const clean = T("Clean the room and set a low table facing east.", "कोठा सफा गर्नुहोस् र पूर्वतर्फ फर्काएर चौकी राख्नुहोस्।");
const samagriStep = T("Lay out the samagri the evening before and check it against your priest’s list.", "अघिल्लो साँझ सामग्री मिलाउनुहोस् र पण्डितजीको सूचीसँग रुजु गर्नुहोस्।");
const fast = T("Those sitting for the puja usually bathe and fast until it is complete.", "पूजामा बस्नेले प्रायः स्नान गरी पूजा नसकिएसम्म व्रत बस्छन्।");

export const rituals: Ritual[] = [
  {
    slug: "nwaran", name: T("Nwaran", "न्वारन"), group: "life", stage: T("Day 11", "११ औँ दिन"),
    summary: T("A newborn receives a name and is welcomed into the family.", "नवजात शिशुको नामकरण र परिवारमा स्वागत।"),
    meaning: T("The priest works out the child’s name from the moment of birth and whispers it into the ear. The home, closed to ritual since the birth, is purified and opened again.", "पण्डितजीले जन्मसमयका आधारमा नाम निकाल्नुहुन्छ र शिशुको कानमा सुनाउनुहुन्छ। जन्मपछिको सूतक सकिएर घर शुद्ध हुन्छ।"),
    when: T("Usually on the eleventh day after birth. Some families follow a different day.", "प्रायः जन्मेको एघारौँ दिन। कतिपय परिवारमा फरक दिन हुन्छ।"),
    hours: [2, 3], priests: [1, 1], cost: [4000, 8000], online: true,
    steps: [T("Write down the exact time and place of birth.", "जन्मेको ठीक समय र स्थान टिपेर राख्नुहोस्।"), clean, samagriStep],
    practice: hill, samagri: [...altar, ["wood", set], ["thread", pcs(1)], ["yellowcloth", pcs(1)], ["til", g(100)]],
  },
  {
    slug: "pasni", name: T("Pasni", "पास्नी"), group: "life", stage: T("Month 5 to 8", "५ देखि ८ महिना"),
    summary: T("The first taste of rice, fed by each elder in turn.", "पहिलो पटक अन्न, पालैपालो मान्यजनको हातबाट।"),
    meaning: T("The child eats solid food for the first time. Relatives offer a little kheer from a small spoon, then tika and blessings.", "शिशुले पहिलो पटक ठोस अन्न खान्छ। आफन्तले सानो चम्चाले खीर खुवाई टीका र आशीर्वाद दिन्छन्।"),
    when: T("Commonly the sixth or eighth month for boys and the fifth or seventh for girls, on a day chosen by the priest.", "प्रायः छोराको छैटौँ वा आठौँ र छोरीको पाँचौँ वा सातौँ महिनामा, पण्डितजीले हेरेको साइतमा।"),
    hours: [2, 3], priests: [1, 1], cost: [5000, 10000], online: true,
    steps: [T("Ask your priest for a sait (auspicious time) a few weeks ahead.", "केही साताअघि नै पण्डितजीसँग साइत हेराउनुहोस्।"), T("Cook fresh kheer on the morning of the ceremony.", "त्यही बिहान ताजा खीर पकाउनुहोस्।"), clean, samagriStep],
    practice: hill, samagri: [...altar, ["kheer", set], ["silver", set], ["fruits", T("5 kinds", "५ थरी")], ["redcloth", pcs(1)]],
  },
  {
    slug: "annaprashan", name: T("Annaprashan", "अन्नप्राशन"), group: "life", stage: T("Month 5 to 8", "५ देखि ८ महिना"),
    summary: T("The first-rice samskara, in its Sanskrit-named form.", "अन्न खुवाउने संस्कार, शास्त्रीय विधिमा।"),
    meaning: T("Annaprashan is the same samskara that Nepali families call Pasni. Choose this if your family follows an Indian or other regional form, and tell the priest which one.", "अन्नप्राशन र पास्नी एउटै संस्कार हुन्। तपाईंको परिवारले भारतीय वा अन्य क्षेत्रीय विधि मान्छ भने यो रोज्नुहोस्।"),
    when: T("Between the fifth and eighth month, depending on family custom.", "कुलपरम्पराअनुसार पाँचौँदेखि आठौँ महिनाभित्र।"),
    hours: [2, 3], priests: [1, 1], cost: [5000, 10000], online: true,
    steps: [T("Tell the priest your family’s region and custom when booking.", "बुकिङ गर्दा आफ्नो क्षेत्र र कुलपरम्परा बताउनुहोस्।"), clean, samagriStep],
    practice: T("a general list, to be adjusted for your region", "सामान्य सूची, क्षेत्रअनुसार मिलाउनुपर्ने"),
    samagri: [...altar, ["kheer", set], ["silver", set], ["sweets", g(500)]],
  },
  {
    slug: "bratabandha", name: T("Bratabandha", "व्रतबन्ध"), group: "life", stage: T("Childhood", "बाल्यकाल"),
    summary: T("The sacred thread, the Gayatri mantra, and the start of study.", "जनै, गायत्री मन्त्र र अध्ययनको आरम्भ।"),
    meaning: T("The boy’s head is shaved, he receives the janai and the Gayatri mantra from his guru, and he asks his family for alms as a student once did.", "बटुकको मुण्डन हुन्छ, गुरुबाट जनै र गायत्री मन्त्र पाउँछ र विद्यार्थीले झैँ परिवारसँग भिक्षा माग्छ।"),
    when: T("In childhood or before marriage, on a sait in the months the patro allows.", "बाल्यकालमा वा विवाहअघि, पात्रोले दिएको साइतमा।"),
    hours: [6, 9], priests: [2, 4], cost: [18000, 45000], online: false,
    steps: [T("Book two to three months ahead. Good dates are few and shared by many families.", "दुई–तीन महिनाअघि बुक गर्नुहोस्। राम्रा साइत थोरै हुन्छन्।"), T("Arrange a space outdoors or with ventilation for the fire.", "अग्निका लागि खुला वा हावा खेल्ने ठाउँ मिलाउनुहोस्।"), samagriStep, fast],
    practice: hill, samagri: [...altar, ["janai", pcs(5)], ["wood", T("2 sets", "२ सेट")], ["yellowcloth", pcs(2)], ["kush", handful], ["tapari", pcs(25)], ["fruits", T("5 kinds", "५ थरी")], ["til", g(250)], ["jau", g(250)]],
  },
  {
    slug: "bibaha", photo: "wedding", name: T("Bibaha", "विवाह"), group: "life", stage: T("Marriage", "विवाह"),
    summary: T("Kanyadaan, sindoor, and seven steps around the fire.", "कन्यादान, सिन्दूर र अग्निसाक्षी सप्तपदी।"),
    meaning: T("Two families are joined with fire as the witness. Your priest leads the full sequence, from swayambar to kanyadaan, the seven steps and sindoor.", "अग्निलाई साक्षी राखी दुई परिवार जोडिन्छन्। स्वयंवरदेखि कन्यादान, सप्तपदी र सिन्दूरसम्म पण्डितजीले अगुवाइ गर्नुहुन्छ।"),
    when: T("On a lagan from the patro, after the couple’s kundalis are compared if the family wishes.", "पात्रोको लगनमा, परिवारले चाहेमा कुण्डली मिलान गरेपछि।"),
    hours: [6, 12], priests: [2, 3], cost: [25000, 75000], online: false,
    steps: [T("Fix the lagan first, then the venue.", "पहिले लगन, त्यसपछि मात्र स्थल तय गर्नुहोस्।"), T("Have the priests of both families agree on the order of rites.", "दुवै पक्षका पुरोहितबीच विधिको क्रम मिलाउनुहोस्।"), T("Check that the venue allows a havan fire.", "स्थलमा हवन गर्न मिल्छ कि मिल्दैन बुझ्नुहोस्।"), samagriStep],
    practice: hill, samagri: [...altar, ["wood", T("2 sets", "२ सेट")], ["redcloth", pcs(3)], ["yellowcloth", pcs(1)], ["tapari", pcs(50)], ["janai", pcs(5)], ["fruits", T("7 kinds", "७ थरी")], ["sweets", q("2", "kg", "किलो")], ["dubo", handful], ["panchamrit", set]],
  },
  {
    slug: "shraddha", name: T("Shraddha", "श्राद्ध"), group: "life", stage: T("In remembrance", "स्मृतिमा"),
    summary: T("Food, water and sesame offered to those who came before.", "पितृलाई अन्न, जल र तिल अर्पण।"),
    meaning: T("Descendants offer pinda and tarpan to their ancestors and give in their name. It is a quiet ceremony, and the priest guides each step.", "सन्तानले पितृलाई पिण्ड र तर्पण दिन्छन् र उनीहरूको नाममा दान गर्छन्।"),
    when: T("Each year on the lunar day of passing, and during Sora Shraddha, the ancestors’ fortnight.", "हरेक वर्ष मृत्यु भएको तिथिमा र सोह्र श्राद्धको पितृपक्षमा।"),
    hours: [2, 4], priests: [1, 1], cost: [4000, 9000], online: true,
    steps: [T("Know the lunar day (tithi) of passing. If unsure, give the priest the date and place.", "मृत्यु भएको तिथि पत्ता लगाउनुहोस्। थाहा नभए मिति र स्थान दिनुहोस्।"), T("List the names of three generations and your gotra.", "तीन पुस्ताको नाम र गोत्र टिप्नुहोस्।"), T("The person performing it eats one simple meal the day before.", "कर्ताले अघिल्लो दिन एक छाक मात्र खान्छन्।")],
    practice: hill, samagri: [["kush", handful], ["til", g(250)], ["jau", g(250)], ["rice", q("1", "kg", "किलो")], ["tapari", pcs(12)], ["whitecloth", pcs(1)], ["ghee", g(250)], ["diya", pcs(1)], ["incense", pack(1)], ["fruits", T("3 kinds", "३ थरी")], ["flowers", T("White flowers", "सेता फूल")], ["janai", pcs(3)], ["tulsi", handful]],
  },
  {
    slug: "satyanarayan-puja", photo: "kalash", name: T("Satyanarayan Puja", "सत्यनारायण पूजा"), group: "home",
    summary: T("A story in five chapters, told at home among family and neighbours.", "परिवार र छिमेकीबीच सुनिने पाँच अध्यायको कथा।"),
    meaning: T("A puja of thanks to Vishnu as the lord of truth. Families hold it after a wedding, a new job, a recovery, or simply because the year has been kind.", "सत्यका स्वामी विष्णुप्रति कृतज्ञताको पूजा। विवाह, नयाँ काम वा निको भएपछि परिवारले गर्ने गर्छन्।"),
    when: T("Any auspicious day. Purnima, Ekadashi and Sankranti are common choices.", "कुनै पनि शुभ दिन। पूर्णिमा, एकादशी र सङ्क्रान्ति प्रचलित छन्।"),
    hours: [2, 3], priests: [1, 1], cost: [3500, 7000], online: true,
    steps: [clean, samagriStep, T("Prepare the prasad and panchamrit just before the priest begins.", "पूजा सुरु हुनुअघि प्रसाद र पञ्चामृत तयार गर्नुहोस्।"), fast],
    practice: hill, samagri: [...altar, ["mango", pcs(7)], ["panchamrit", set], ["fruits", T("5 kinds", "५ थरी")], ["tulsi", handful], ["sweets", g(500)], ["yellowcloth", pcs(1)], ["camphor", pack(1)], ["janai", pcs(2)]],
  },
  {
    slug: "griha-pravesh", photo: "havan", name: T("Griha Pravesh", "गृहप्रवेश"), group: "home",
    summary: T("The first lamp lit in a new home.", "नयाँ घरमा बालिने पहिलो दियो।"),
    meaning: T("Before the family moves in, the priest honours the ground and the directions, and the household enters carrying a full kalash.", "परिवार सर्नुअघि भूमि र दिशाको पूजा हुन्छ र भरिएको कलश बोकेर घर प्रवेश गरिन्छ।"),
    when: T("Before moving in, on a muhurat chosen for the house and its owners.", "घर सर्नुअघि, घर र घरधनीका लागि जुराइएको मुहूर्तमा।"),
    hours: [3, 5], priests: [1, 3], cost: [8000, 20000], online: false,
    steps: [T("Finish the building work and clean the whole house.", "निर्माण सकेर पूरै घर सफा गर्नुहोस्।"), T("Leave the kitchen unused until the ceremony.", "पूजाअघि भान्सा प्रयोग नगर्नुहोस्।"), samagriStep, fast],
    practice: hill, samagri: [...altar, ["mango", pcs(15)], ["wood", set], ["redcloth", pcs(1)], ["panchamrit", set], ["fruits", T("5 kinds", "५ थरी")], ["dubo", handful], ["thread", pcs(1)], ["sweets", g(500)]],
  },
  {
    slug: "rudri-puja", name: T("Rudri Puja", "रुद्री पूजा"), group: "deity",
    summary: T("Vedic chanting to Shiva while the linga is bathed.", "शिवलिङ्गको अभिषेकसँगै वैदिक रुद्री पाठ।"),
    meaning: T("Priests recite the Rudri from the Shukla Yajurveda during abhishek with water, milk and panchamrit. It is asked for in illness, before a new start, or as regular devotion.", "शुक्ल यजुर्वेदको रुद्री पाठ गर्दै जल, दूध र पञ्चामृतले अभिषेक गरिन्छ।"),
    when: T("Mondays, the month of Shrawan and Maha Shivaratri are favoured.", "सोमबार, श्रावण महिना र महाशिवरात्रि विशेष मानिन्छ।"),
    hours: [2, 4], priests: [1, 5], cost: [5000, 15000], online: true,
    steps: [clean, T("Keep a tray and jug ready to catch the abhishek water.", "अभिषेकको जल थाप्ने भाँडो तयार राख्नुहोस्।"), samagriStep, fast],
    practice: hill, samagri: [...altar, ["bel", pcs(108)], ["panchamrit", T("2 sets", "२ सेट")], ["whitecloth", pcs(1)], ["janai", pcs(2)], ["fruits", T("3 kinds", "३ थरी")], ["camphor", pack(1)]],
  },
  {
    slug: "maha-mrityunjaya-jaap", name: T("Maha Mrityunjaya Jaap", "महामृत्युञ्जय जप"), group: "deity",
    summary: T("One mantra to Shiva, repeated thousands of times for health.", "आरोग्यका लागि हजारौँ पटक जपिने शिवमन्त्र।"),
    meaning: T("Priests share a vowed count of the mantra, often over several days, and close with a hom. Families ask for it in serious illness. It accompanies medical care and does not replace it.", "पण्डितहरूले सङ्कल्प गरिएको सङ्ख्यामा जप गर्छन् र अन्त्यमा होम हुन्छ। यो उपचारको साथमा गरिन्छ, उपचारको विकल्प होइन।"),
    when: T("When needed. The start is set by the priest.", "आवश्यक परेको बेला, पण्डितजीले हेरेको दिनमा।"),
    hours: [4, 40], priests: [1, 7], cost: [11000, 60000], online: true,
    steps: [T("Agree the count and the number of days with the priest first.", "पहिले जपसङ्ख्या र दिन पण्डितजीसँग तय गर्नुहोस्।"), T("Share the full name and gotra of the person it is for.", "जसका लागि हो, उहाँको पूरा नाम र गोत्र दिनुहोस्।"), samagriStep],
    practice: hill, samagri: [...altar, ["bel", pcs(108)], ["wood", set], ["til", g(500)], ["panchamrit", set], ["whitecloth", pcs(1)]],
  },
  {
    slug: "ganesh-puja", photo: "ganesh", name: T("Ganesh Puja", "गणेश पूजा"), group: "deity",
    summary: T("The puja that comes before any new beginning.", "हरेक शुभकार्यको सुरुमा गरिने पूजा।"),
    meaning: T("Ganesh is honoured first so that the work ahead meets no obstacle. It stands alone for a new business or exam, and opens most larger ceremonies.", "अगाडिको काममा विघ्न नआओस् भनी गणेशको पहिलो पूजा गरिन्छ।"),
    when: T("Before any undertaking, on Tuesdays, and on Ganesh Chaturthi in Bhadra.", "कुनै पनि काम थाल्नुअघि, मङ्गलबार र भाद्रको गणेश चतुर्थीमा।"),
    hours: [1, 2], priests: [1, 1], cost: [2500, 5000], online: true,
    steps: [clean, T("Pick fresh dubo grass and red flowers that morning.", "त्यही बिहान ताजा दुबो र रातो फूल टिप्नुहोस्।"), samagriStep],
    practice: hill, samagri: [...altar, ["dubo", T("21 blades", "२१ त्यान्द्रा")], ["sweets", T("Laddu, 21 pieces", "लड्डु, २१ वटा")], ["redcloth", pcs(1)], ["fruits", T("3 kinds", "३ थरी")]],
  },
  {
    slug: "lakshmi-puja", photo: "lamps", name: T("Lakshmi Puja", "लक्ष्मी पूजा"), group: "deity",
    summary: T("Lamps from the street to the altar on the darkest night of Tihar.", "तिहारको अँध्यारो रातमा बाटोदेखि पूजाकोठासम्म दियो।"),
    meaning: T("Every doorway is lit so that Lakshmi can find the house. Shops and offices hold the same puja over their account books.", "लक्ष्मी भित्र्याउन ढोकाढोकामा दियो बालिन्छ। पसल र कार्यालयमा बहीखाताको पूजा गरिन्छ।"),
    when: T("The evening of Kartik Krishna Aunsi, the new moon of Tihar.", "कार्तिक कृष्ण औँसीको साँझ।"),
    hours: [1, 2], priests: [1, 1], cost: [3000, 7000], online: true,
    steps: [T("Clean the house and entrance during the day.", "दिउँसै घर र सँघार सफा गर्नुहोस्।"), T("Draw footprints and lamps leading from the gate to the altar.", "मूलढोकादेखि पूजाकोठासम्म पाइला र दियो राख्नुहोस्।"), samagriStep],
    practice: hill, samagri: [...altar, ["coins", set], ["sweets", g(500)], ["fruits", T("5 kinds", "५ थरी")], ["redcloth", pcs(1)], ["camphor", pack(1)]],
  },
  {
    slug: "saraswati-puja", name: T("Saraswati Puja", "सरस्वती पूजा"), group: "deity",
    summary: T("Books and instruments rest on the altar for a day.", "एक दिन पुस्तक र बाजा पूजाकोठामा।"),
    meaning: T("Students and artists honour the goddess of learning. Many children write their first letters on this day.", "विद्यार्थी र कलाकारले विद्याकी देवीको पूजा गर्छन्। धेरै बालबालिकाले यसै दिन अक्षरारम्भ गर्छन्।"),
    when: T("Magh Shukla Panchami, also called Basanta Panchami.", "माघ शुक्ल पञ्चमी, अर्थात् वसन्त पञ्चमी।"),
    hours: [1, 2], priests: [1, 1], cost: [2500, 5000], online: true,
    steps: [clean, T("Place books, pens and instruments beside the image.", "मूर्तिको छेउमा पुस्तक, कलम र बाजा राख्नुहोस्।"), samagriStep],
    practice: hill, samagri: [...altar, ["book", set], ["yellowcloth", pcs(1)], ["fruits", T("3 kinds", "३ थरी")], ["sweets", g(250)]],
  },
  {
    slug: "ekadashi-puja", name: T("Ekadashi Puja", "एकादशी पूजा"), group: "deity",
    summary: T("A fast for Vishnu on the eleventh day of the moon.", "चन्द्रमासको एघारौँ दिन विष्णुको व्रत।"),
    meaning: T("The household avoids grain, offers tulsi to Vishnu and listens to that Ekadashi’s own story. The fast ends the next morning.", "अन्न त्यागी विष्णुलाई तुलसी चढाइन्छ र कथा सुनिन्छ। भोलिपल्ट बिहान पारण हुन्छ।"),
    when: T("The eleventh tithi of each lunar fortnight, usually twice a month.", "हरेक पक्षको एघारौँ तिथि, प्रायः महिनामा दुई पटक।"),
    hours: [1, 2], priests: [1, 1], cost: [2500, 4500], online: true,
    steps: [T("Avoid grains and beans for the day if you are fasting.", "व्रत बस्दा अन्न र गेडागुडी नखानुहोस्।"), clean, samagriStep],
    practice: hill, samagri: [["kalash", pcs(1)], ["tulsi", handful], ["flowers", T("1 garland", "१ माला")], ["fruits", T("5 kinds", "५ थरी")], ["panchamrit", set], ["diya", pcs(2)], ["ghee", g(100)], ["incense", pack(1)], ["yellowcloth", pcs(1)], ["tika", pack(1)]],
  },
];
export const ritualBySlug = (slug: string) => rituals.find((r) => r.slug === slug);

export const groups: Record<Ritual["group"], Text> = {
  life: T("Through a life", "जीवनका संस्कार"),
  home: T("For the home", "घरका लागि"),
  deity: T("For a deity", "देवताका लागि"),
};

/* People ----------------------------------------------------------------- */

export type Language = "ne" | "en" | "hi" | "sa" | "new" | "mai";
export const languages: Record<Language, Text> = {
  ne: T("Nepali", "नेपाली"), en: T("English", "अङ्ग्रेजी"), hi: T("Hindi", "हिन्दी"),
  sa: T("Sanskrit", "संस्कृत"), new: T("Newari", "नेवारी"), mai: T("Maithili", "मैथिली"),
};
export const cities = {
  kathmandu: T("Kathmandu", "काठमाडौँ"), lalitpur: T("Lalitpur", "ललितपुर"), bhaktapur: T("Bhaktapur", "भक्तपुर"),
  pokhara: T("Pokhara", "पोखरा"), chitwan: T("Chitwan", "चितवन"), janakpur: T("Janakpur", "जनकपुर"), sydney: T("Sydney", "सिड्नी"),
};
export type City = keyof typeof cities;
export const checks = {
  id: T("Government ID checked", "सरकारी परिचयपत्र जाँचिएको"),
  education: T("Education certificates checked", "शैक्षिक प्रमाणपत्र जाँचिएको"),
  interview: T("Interviewed by a senior priest", "वरिष्ठ पण्डितद्वारा अन्तर्वार्ता"),
};

export type Review = { by: string; rating: number; text: Text };
export type Provider = {
  slug: string;
  name: Text;
  city: City;
  years: number;
  languages: Language[];
  education: Text;
  bio: Text;
  rating: number;
  reviewCount: number;
  /** Lowest price in NPR. */
  from: number;
  online: boolean;
  verified: (keyof typeof checks)[];
  /** Weekdays worked, 0 = Sunday. */
  days: number[];
  reviews: Review[];
};
export type Priest = Provider & { areas: City[]; rituals: string[] };

const all = Object.keys(checks) as Provider["verified"];

export const priests: Priest[] = [
  {
    slug: "ramesh-acharya", name: T("Pt. Ramesh Prasad Acharya", "पं. रमेशप्रसाद आचार्य"), city: "kathmandu", areas: ["kathmandu", "lalitpur", "bhaktapur"],
    years: 24, languages: ["ne", "sa", "hi", "en"], education: T("Acharya in Shukla Yajurveda", "शुक्ल यजुर्वेदमा आचार्य"),
    bio: T("Leads weddings and bratabandhas, and explains each step to guests as it happens.", "विवाह र व्रतबन्धमा हरेक चरणको अर्थ बुझाउँदै कर्म गराउनुहुन्छ।"),
    rating: 4.9, reviewCount: 212, from: 3500, online: true, verified: all, days: [0, 1, 2, 3, 5, 6],
    rituals: ["bibaha", "bratabandha", "satyanarayan-puja", "griha-pravesh", "rudri-puja", "pasni"],
    reviews: [{ by: "Sample customer", rating: 5, text: T("He paused to explain every step to our children.", "हाम्रा बच्चालाई हरेक चरण बुझाइदिनुभयो।") }, { by: "Sample customer", rating: 5, text: T("Arrived early and brought the kush we had forgotten.", "समयअघि नै आउनुभयो र हामीले बिर्सेको कुश पनि ल्याउनुभयो।") }],
  },
  {
    slug: "bishnu-bhattarai", name: T("Pt. Bishnu Bhattarai", "पं. विष्णु भट्टराई"), city: "lalitpur", areas: ["lalitpur", "kathmandu"],
    years: 17, languages: ["ne", "sa", "en"], education: T("Shastri in Karmakanda", "कर्मकाण्डमा शास्त्री"),
    bio: T("Known for unhurried Rudri recitation and for shraddha performed with care.", "धैर्यपूर्वक रुद्री पाठ र श्रद्धापूर्वक श्राद्धका लागि परिचित।"),
    rating: 4.8, reviewCount: 146, from: 3000, online: true, verified: all, days: [1, 2, 3, 4, 5],
    rituals: ["rudri-puja", "shraddha", "maha-mrityunjaya-jaap", "satyanarayan-puja", "ekadashi-puja"],
    reviews: [{ by: "Sample customer", rating: 5, text: T("A calm and careful shraddha for my father.", "बुबाको श्राद्ध शान्त र विधिपूर्वक भयो।") }],
  },
  {
    slug: "deepak-joshi", name: T("Pt. Deepak Raj Joshi", "पं. दीपकराज जोशी"), city: "bhaktapur", areas: ["bhaktapur", "kathmandu", "lalitpur"],
    years: 31, languages: ["ne", "new", "sa"], education: T("Traditional gurukul training", "परम्परागत गुरुकुल शिक्षा"),
    bio: T("Works with Newar and Parbatiya families, and adapts the list and the order of rites to each.", "नेवार र पर्वतीय दुवै परिवारको परम्पराअनुसार विधि मिलाउनुहुन्छ।"),
    rating: 4.9, reviewCount: 188, from: 4000, online: false, verified: ["id", "interview"], days: [0, 2, 3, 4, 6],
    rituals: ["griha-pravesh", "bibaha", "pasni", "nwaran", "lakshmi-puja", "ganesh-puja"],
    reviews: [{ by: "Sample customer", rating: 5, text: T("Knew our family’s customs better than we did.", "हाम्रो कुलपरम्परा हामीभन्दा राम्रो जान्नुहुन्थ्यो।") }],
  },
  {
    slug: "sushil-poudel", name: T("Pt. Sushil Poudel", "पं. सुशील पौडेल"), city: "pokhara", areas: ["pokhara"],
    years: 12, languages: ["ne", "en", "hi", "sa"], education: T("Shastri in Sanskrit Literature", "संस्कृत साहित्यमा शास्त्री"),
    bio: T("Leads many online pujas for families in Australia and the Gulf.", "अस्ट्रेलिया र खाडीका परिवारका लागि धेरै अनलाइन पूजा गराउनुहुन्छ।"),
    rating: 4.7, reviewCount: 94, from: 2500, online: true, verified: all, days: [0, 1, 3, 4, 5, 6],
    rituals: ["satyanarayan-puja", "ganesh-puja", "saraswati-puja", "lakshmi-puja", "ekadashi-puja", "nwaran"],
    reviews: [{ by: "Sample customer", rating: 5, text: T("My parents joined from Pokhara and we joined from Perth.", "आमाबुबा पोखराबाट, हामी पर्थबाट सहभागी भयौँ।") }],
  },
  {
    slug: "keshav-upadhyay", name: T("Pt. Keshav Upadhyay", "पं. केशव उपाध्याय"), city: "chitwan", areas: ["chitwan", "pokhara"],
    years: 20, languages: ["ne", "hi", "sa"], education: T("Acharya in Karmakanda", "कर्मकाण्डमा आचार्य"),
    bio: T("Leads large ceremonies with a team of up to seven priests.", "सात जनासम्मको टोलीसहित ठूला अनुष्ठान गराउनुहुन्छ।"),
    rating: 4.8, reviewCount: 121, from: 3500, online: true, verified: all, days: [0, 1, 2, 4, 5, 6],
    rituals: ["maha-mrityunjaya-jaap", "bratabandha", "bibaha", "rudri-puja", "griha-pravesh"],
    reviews: [{ by: "Sample customer", rating: 4, text: T("Well organised, five priests over three days.", "तीन दिन, पाँच पण्डित, राम्रो व्यवस्थापन।") }],
  },
  {
    slug: "shambhu-jha", name: T("Pt. Shambhu Nath Jha", "पं. शम्भुनाथ झा"), city: "janakpur", areas: ["janakpur"],
    years: 27, languages: ["mai", "ne", "hi", "sa"], education: T("Acharya in Sanskrit Grammar", "संस्कृत व्याकरणमा आचार्य"),
    bio: T("Performs ceremonies in the Maithil tradition.", "मैथिल परम्पराअनुसार कर्म गराउनुहुन्छ।"),
    rating: 4.8, reviewCount: 137, from: 3000, online: true, verified: ["id", "education"], days: [0, 1, 2, 3, 4, 5],
    rituals: ["bibaha", "annaprashan", "satyanarayan-puja", "shraddha", "saraswati-puja"],
    reviews: [{ by: "Sample customer", rating: 5, text: T("A proper Maithil wedding, start to finish.", "सुरुदेखि अन्त्यसम्म शुद्ध मैथिल विवाह।") }],
  },
  {
    slug: "prakash-regmi", name: T("Pt. Prakash Regmi", "पं. प्रकाश रेग्मी"), city: "sydney", areas: ["sydney"],
    years: 9, languages: ["en", "ne", "sa"], education: T("Shastri in Vedic Studies", "वैदिक अध्ययनमा शास्त्री"),
    bio: T("Serves Nepali families across Sydney and explains the rites in English for younger guests.", "सिड्नीका नेपाली परिवारमा सेवा दिनुहुन्छ र अङ्ग्रेजीमा पनि बुझाउनुहुन्छ।"),
    rating: 4.7, reviewCount: 68, from: 14000, online: true, verified: all, days: [0, 5, 6],
    rituals: ["satyanarayan-puja", "griha-pravesh", "pasni", "annaprashan", "nwaran", "ganesh-puja"],
    reviews: [{ by: "Sample customer", rating: 5, text: T("Our Australian friends understood everything.", "हाम्रा अस्ट्रेलियाली साथीहरूले सबै बुझे।") }],
  },
  {
    slug: "madhav-khanal", name: T("Pt. Madhav Khanal", "पं. माधव खनाल"), city: "kathmandu", areas: ["kathmandu", "bhaktapur"],
    years: 6, languages: ["ne", "en", "sa"], education: T("Shastri in Karmakanda", "कर्मकाण्डमा शास्त्री"),
    bio: T("Often free at short notice for smaller home pujas.", "घरका साना पूजाका लागि छोटो सूचनामा पनि उपलब्ध।"),
    rating: 4.6, reviewCount: 41, from: 2500, online: true, verified: ["id", "education"], days: [0, 1, 2, 3, 4, 5, 6],
    rituals: ["ganesh-puja", "satyanarayan-puja", "lakshmi-puja", "saraswati-puja", "ekadashi-puja", "nwaran"],
    reviews: [{ by: "Sample customer", rating: 4, text: T("Booked on Friday, puja on Sunday.", "शुक्रबार बुक गरेँ, आइतबार पूजा भयो।") }],
  },
];

export const consultations = {
  chart: { name: T("Birth chart reading", "जन्मकुण्डली विश्लेषण"), about: T("What your kundali shows, explained in plain language.", "तपाईंको कुण्डलीले के भन्छ, सरल भाषामा।"), people: 1 },
  milan: { name: T("Kundali Milan", "कुण्डली मिलान"), about: T("Two charts compared before marriage.", "विवाहअघि दुई कुण्डलीको मिलान।"), people: 2 },
  muhurat: { name: T("Muhurat selection", "मुहूर्त चयन"), about: T("A date and time for a wedding, move or opening.", "विवाह, गृहप्रवेश वा उद्घाटनका लागि साइत।"), people: 1 },
  horoscope: { name: T("Horoscope consultation", "राशिफल परामर्श"), about: T("Questions about the year ahead.", "आगामी वर्षका जिज्ञासा।"), people: 1 },
} satisfies Record<string, { name: Text; about: Text; people: 1 | 2 }>;
export type Consultation = keyof typeof consultations;
export type Astrologer = Provider & { offers: Partial<Record<Consultation, number>>; minutes: number };

export const astrologers: Astrologer[] = [
  {
    slug: "narayan-ghimire", name: T("Jyo. Narayan Ghimire", "ज्यो. नारायण घिमिरे"), city: "kathmandu", years: 28, languages: ["ne", "hi", "sa"],
    education: T("Acharya in Phalit Jyotish", "फलित ज्योतिषमा आचार्य"), bio: T("Reads birth charts and compares kundalis for families across the valley.", "उपत्यकाभरका परिवारको कुण्डली विश्लेषण र मिलान गर्नुहुन्छ।"),
    rating: 4.9, reviewCount: 176, from: 1500, minutes: 45, online: true, verified: all, days: [0, 1, 2, 3, 4], offers: { chart: 2500, milan: 3500, muhurat: 1500, horoscope: 2000 },
    reviews: [{ by: "Sample customer", rating: 5, text: T("Clear about what a chart can and cannot tell you.", "कुण्डलीले के भन्छ र के भन्दैन, स्पष्ट पार्नुभयो।") }],
  },
  {
    slug: "sarita-dahal", name: T("Jyo. Sarita Dahal", "ज्यो. सरिता दाहाल"), city: "lalitpur", years: 14, languages: ["ne", "en", "hi"],
    education: T("Shastri in Jyotish", "ज्योतिषमा शास्त्री"), bio: T("Consults mostly online, in Nepali and English, with families abroad.", "विदेशका परिवारसँग नेपाली र अङ्ग्रेजीमा अनलाइन परामर्श।"),
    rating: 4.8, reviewCount: 103, from: 1800, minutes: 40, online: true, verified: all, days: [1, 2, 3, 5, 6], offers: { chart: 2200, milan: 3000, horoscope: 1800 },
    reviews: [{ by: "Sample customer", rating: 5, text: T("Patient with all our questions.", "हाम्रा सबै प्रश्न धैर्यले सुन्नुभयो।") }],
  },
  {
    slug: "gopal-pandey", name: T("Jyo. Gopal Pandey", "ज्यो. गोपाल पाण्डे"), city: "pokhara", years: 22, languages: ["ne", "sa", "hi"],
    education: T("Acharya in Siddhanta Jyotish", "सिद्धान्त ज्योतिषमा आचार्य"), bio: T("Works on muhurat for weddings, bratabandhas and new homes.", "विवाह, व्रतबन्ध र गृहप्रवेशको साइत हेर्नुहुन्छ।"),
    rating: 4.7, reviewCount: 88, from: 1200, minutes: 30, online: false, verified: ["id", "education"], days: [0, 1, 3, 4, 5], offers: { muhurat: 1200, milan: 2800, chart: 2000 },
    reviews: [{ by: "Sample customer", rating: 4, text: T("Gave us three dates and the reason for each.", "तीन वटा साइत र कारणसहित दिनुभयो।") }],
  },
];

/* Festivals -------------------------------------------------------------- */

export const months = [
  T("Baisakh", "वैशाख"), T("Jestha", "जेठ"), T("Asar", "असार"), T("Shrawan", "साउन"), T("Bhadra", "भदौ"), T("Ashwin", "असोज"),
  T("Kartik", "कार्तिक"), T("Mangsir", "मंसिर"), T("Poush", "पुस"), T("Magh", "माघ"), T("Falgun", "फागुन"), T("Chaitra", "चैत"),
];

/** How the date is found each year. Months count from 0 except in `ad`. */
export type Rule =
  | { bs: [month: number, day: number] }
  | { ad: [month: number, day: number] }
  /**
   * Lunar months run from new moon to new moon, so the dark fortnight (tithi 16–30) belongs to the month before the one in its Nepali name.
   * The day is the one whose tithi matches at `hour` Nepal time, or at sunrise. If two days match, the first is used unless `last`.
   * Lakshmi Puja is read at 18.3 because Aunsi has to outlast sunset by about one muhurta (48 minutes).
   */
  | { lunar: [month: number, tithi: number]; hour?: number; last?: true };

export type Occasion = {
  name: Text;
  on: Rule;
  /** Who gets the public holiday. */
  holiday?: Text;
  /** A state or international day, not a religious one. */
  national?: true;
  /** For dates the Government announced for one year only. */
  only?: number;
};

export type Festival = Occasion & {
  /** Index into months. */
  month: number;
  /** The rule that fixes the day. */
  rule: Text;
  about: Text;
  ritual?: string;
};

export const everyone = T("Everyone", "सबैलाई");
const women = T("Women", "महिलालाई");
const schools = T("Schools and colleges", "शिक्षण संस्थालाई");
const hills = T("56 hill and mountain districts", "५६ पहाडी तथा हिमाली जिल्लालाई");
const valley = T("Kathmandu Valley", "काठमाडौँ उपत्यकालाई");

export const festivals: Festival[] = [
  { name: T("Naya Barsha", "नयाँ वर्ष"), month: 0, rule: T("1 Baisakh", "वैशाख १"), about: T("The first day of the Bikram Sambat year.", "विक्रम संवत्को पहिलो दिन।"), on: { bs: [0, 1] }, holiday: everyone },
  { name: T("Janai Purnima", "जनैपूर्णिमा"), month: 3, rule: T("Shrawan full moon", "श्रावण शुक्ल पूर्णिमा"), about: T("The sacred thread is changed and a raksha thread is tied at the wrist.", "जनै फेरिन्छ र नाडीमा रक्षा धागो बाँधिन्छ।"), on: { lunar: [3, 15] }, holiday: everyone },
  { name: T("Krishna Janmashtami", "श्रीकृष्ण जन्माष्टमी"), month: 4, rule: T("Bhadra Krishna Ashtami", "भाद्र कृष्ण अष्टमी"), about: T("A night of bhajan for the birth of Krishna.", "कृष्णजन्मको रातभर भजन।"), on: { lunar: [3, 23], hour: 19 }, holiday: everyone },
  { name: T("Haritalika Teej", "हरितालिका तीज"), month: 4, rule: T("Bhadra Shukla Tritiya", "भाद्र शुक्ल तृतीया"), about: T("Women fast and worship Shiva and Parvati.", "महिलाले व्रत बसी शिव–पार्वतीको पूजा गर्छन्।"), on: { lunar: [4, 3] }, holiday: women },
  { name: T("Ganesh Chaturthi", "गणेश चतुर्थी"), month: 4, rule: T("Bhadra Shukla Chaturthi", "भाद्र शुक्ल चतुर्थी"), about: T("The day of Ganesh, with laddu and dubo grass.", "लड्डु र दुबोसहित गणेशको दिन।"), ritual: "ganesh-puja", on: { lunar: [4, 4], hour: 12 } },
  { name: T("Ghatasthapana", "घटस्थापना"), month: 5, rule: T("Ashwin Shukla Pratipada", "आश्विन शुक्ल प्रतिपदा"), about: T("Dashain begins. The kalash is set and jamara is sown.", "दसैँ सुरु। कलश स्थापना र जमरा राखिन्छ।"), on: { lunar: [5, 1] }, holiday: everyone },
  { name: T("Vijaya Dashami", "विजया दशमी"), month: 5, rule: T("Ashwin Shukla Dashami", "आश्विन शुक्ल दशमी"), about: T("Elders give tika and jamara with blessings.", "मान्यजनबाट टीका, जमरा र आशीर्वाद।"), on: { lunar: [5, 10], hour: 12 }, holiday: everyone },
  { name: T("Lakshmi Puja", "लक्ष्मी पूजा"), month: 6, rule: T("Kartik Krishna Aunsi", "कार्तिक कृष्ण औँसी"), about: T("Lamps are lit in every doorway during Tihar.", "तिहारमा हरेक ढोकामा दियो बालिन्छ।"), ritual: "lakshmi-puja", on: { lunar: [5, 30], hour: 18.3, last: true }, holiday: everyone },
  { name: T("Bhai Tika", "भाइटीका"), month: 6, rule: T("Kartik Shukla Dwitiya", "कार्तिक शुक्ल द्वितीया"), about: T("Sisters give brothers a seven-coloured tika.", "दिदीबहिनीले दाजुभाइलाई सप्तरङ्गी टीका लगाइदिन्छन्।"), on: { lunar: [6, 2] }, holiday: everyone },
  { name: T("Chhath", "छठ"), month: 6, rule: T("Kartik Shukla Shashthi", "कार्तिक शुक्ल षष्ठी"), about: T("Offerings to the setting and the rising sun, standing in water.", "जलमा उभिएर अस्ताउँदो र उदाउँदो सूर्यलाई अर्घ।"), on: { lunar: [6, 6], hour: 7 }, holiday: everyone },
  { name: T("Maghe Sankranti", "माघे सङ्क्रान्ति"), month: 9, rule: T("1 Magh", "माघ १"), about: T("Holy baths, ghee, chaku and til laddu in the cold.", "तीर्थस्नान, घिउ, चाकु र तिलको लड्डु।"), on: { bs: [9, 1] }, holiday: everyone },
  { name: T("Saraswati Puja", "सरस्वती पूजा"), month: 9, rule: T("Magh Shukla Panchami", "माघ शुक्ल पञ्चमी"), about: T("Children write their first letters.", "बालबालिकाको अक्षरारम्भ।"), ritual: "saraswati-puja", on: { lunar: [9, 5] }, holiday: schools },
  { name: T("Maha Shivaratri", "महाशिवरात्रि"), month: 10, rule: T("Falgun Krishna Chaturdashi", "फाल्गुन कृष्ण चतुर्दशी"), about: T("The night of Shiva, with vigil at Pashupatinath.", "पशुपतिनाथमा जाग्रामसहित शिवको रात।"), ritual: "rudri-puja", on: { lunar: [9, 29], hour: 24 }, holiday: everyone },
  { name: T("Fagu Purnima (Holi)", "फागु पूर्णिमा (होली)"), month: 10, rule: T("Falgun full moon", "फाल्गुन शुक्ल पूर्णिमा"), about: T("Colour and water welcome the spring.", "रङ र पानीले वसन्तको स्वागत।"), on: { lunar: [10, 15], hour: 19 }, holiday: hills },
  { name: T("Ram Navami", "रामनवमी"), month: 11, rule: T("Chaitra Shukla Navami", "चैत्र शुक्ल नवमी"), about: T("The birth of Ram, celebrated above all in Janakpur.", "जनकपुरमा विशेष रूपमा मनाइने रामजन्म।"), on: { lunar: [11, 9], hour: 12 } },
];

/** Holidays follow the Home Ministry's list for 2083 (Nepal Gazette, 18 Falgun 2082). It gives no date for Eid, Bhoto Jatra, Siruwa Pawani, Mohammad Jayanti or Guru Nanak Jayanti. */
export const observances: Occasion[] = [
  { name: T("Buddha Jayanti, Ubhauli", "बुद्ध जयन्ती, उभौली"), on: { lunar: [0, 15] }, holiday: everyone },
  { name: T("Mata Tirtha Aunsi", "मातातीर्थ औँसी"), on: { lunar: [11, 30] } },
  { name: T("Akshaya Tritiya", "अक्षय तृतीया"), on: { lunar: [0, 3] } },
  { name: T("Guru Purnima", "गुरु पूर्णिमा"), on: { lunar: [2, 15] } },
  { name: T("Saune Sankranti", "साउने सङ्क्रान्ति"), on: { bs: [3, 1] } },
  { name: T("Nag Panchami", "नागपञ्चमी"), on: { lunar: [3, 5] } },
  { name: T("Gai Jatra", "गाईजात्रा"), on: { lunar: [3, 16] }, holiday: T("Kathmandu Valley, and Newars nationwide", "काठमाडौँ उपत्यका र देशभरका नेवारलाई") },
  { name: T("Kushe Aunsi", "कुशे औँसी"), on: { lunar: [3, 30] } },
  { name: T("Gaura Parva", "गौरा पर्व"), on: { bs: [4, 19] }, holiday: T("Communities that observe it", "पर्व मनाउने समुदायलाई"), only: 2083 },
  { name: T("Rishi Panchami", "ऋषिपञ्चमी"), on: { lunar: [4, 5], hour: 12 } },
  { name: T("Indra Jatra", "इन्द्रजात्रा"), on: { lunar: [4, 14] }, holiday: valley },
  { name: T("Jitiya", "जितिया पर्व"), on: { lunar: [4, 23] }, holiday: T("Women who observe it", "व्रत बस्ने महिलालाई") },
  { name: T("Fulpati", "फूलपाती"), on: { lunar: [5, 7], hour: 12 }, holiday: everyone },
  { name: T("Maha Ashtami", "महाअष्टमी"), on: { lunar: [5, 8], hour: 12 }, holiday: everyone },
  { name: T("Maha Navami", "महानवमी"), on: { lunar: [5, 9], hour: 12, last: true }, holiday: everyone },
  { name: T("Kojagrat Purnima", "कोजाग्रत पूर्णिमा"), on: { lunar: [5, 15], hour: 19 } },
  { name: T("Kaag Tihar", "काग तिहार"), on: { lunar: [5, 28] } },
  { name: T("Kukur Tihar", "कुकुर तिहार"), on: { lunar: [5, 29] } },
  { name: T("Gobardhan Puja, Mha Puja", "गोवर्धन पूजा, म्हपूजा"), on: { lunar: [6, 1] }, holiday: everyone },
  { name: T("Falgunanda Jayanti", "फाल्गुनन्द जयन्ती"), on: { bs: [6, 25] }, holiday: T("Followers of the Kirat religion", "किरात धर्मावलम्बीलाई") },
  { name: T("Haribodhini Ekadashi", "हरिबोधिनी एकादशी"), on: { lunar: [6, 11] } },
  { name: T("Bibaha Panchami", "विवाह पञ्चमी"), on: { lunar: [7, 5] } },
  { name: T("Yomari Punhi, Udhauli", "योमरी पुन्हि, उधौली"), on: { lunar: [7, 15] }, holiday: everyone },
  { name: T("Tamu Lhosar", "तमु ल्होसार"), on: { bs: [8, 15] }, holiday: everyone },
  { name: T("Dura Mhaipru Nakuma", "दुरा म्हैप्रु नकुमा"), on: { bs: [8, 15] }, holiday: T("The Dura community", "दुरा समुदायलाई"), only: 2083 },
  { name: T("Sonam Lhosar", "सोनाम ल्होसार"), on: { lunar: [9, 1] }, holiday: everyone },
  { name: T("Gyalpo Lhosar", "ग्याल्पो ल्होसार"), on: { lunar: [10, 1] }, holiday: everyone },
  { name: T("Holi in the Tarai", "तराईमा होली"), on: { lunar: [10, 15] }, holiday: T("21 Tarai districts", "२१ तराई जिल्लालाई") },
  { name: T("Ghode Jatra", "घोडेजात्रा"), on: { lunar: [10, 30], hour: 12 }, holiday: valley },
  { name: T("Loktantra Diwas", "लोकतन्त्र दिवस"), on: { bs: [0, 11] }, national: true },
  { name: T("Workers’ Day", "श्रमिक दिवस"), on: { ad: [5, 1] }, holiday: everyone, national: true },
  { name: T("Republic Day", "गणतन्त्र दिवस"), on: { bs: [1, 15] }, holiday: everyone, national: true },
  { name: T("Paddy Day", "राष्ट्रिय धान दिवस"), on: { bs: [2, 15] }, national: true },
  { name: T("Bhanu Jayanti", "भानु जयन्ती"), on: { bs: [2, 29] }, national: true },
  { name: T("Civil Service Day", "निजामती सेवा दिवस"), on: { bs: [4, 22] }, national: true },
  { name: T("Children’s Day", "बाल दिवस"), on: { bs: [4, 29] }, national: true },
  { name: T("Constitution Day", "संविधान दिवस"), on: { bs: [5, 3] }, holiday: everyone, national: true },
  { name: T("Day of Persons with Disabilities", "अपाङ्गता दिवस"), on: { ad: [12, 3] }, holiday: T("Employees with disabilities", "अपाङ्गता भएका कर्मचारीलाई"), national: true },
  { name: T("Christmas", "क्रिसमस"), on: { ad: [12, 25] }, holiday: everyone, national: true },
  { name: T("Prithvi Jayanti", "पृथ्वी जयन्ती"), on: { bs: [8, 27] }, holiday: everyone, national: true },
  { name: T("Martyrs’ Day", "सहिद दिवस"), on: { bs: [9, 16] }, holiday: everyone, national: true },
  { name: T("Democracy Day", "प्रजातन्त्र दिवस"), on: { bs: [10, 7] }, holiday: everyone, national: true },
  { name: T("Women’s Day", "महिला दिवस"), on: { ad: [3, 8] }, holiday: everyone, national: true },
];
