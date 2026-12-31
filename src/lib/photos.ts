import { T, type Text } from "./i18n.ts";

type Photo = { by: string; license: string; deed: string; page: string; alt: Text; /** CSS object-position. */ focus?: string };
const pexels = (by: string, id: number, en: string, ne: string, focus?: string): Photo => ({
  by, license: "Pexels License", deed: "https://www.pexels.com/license/", page: `https://www.pexels.com/photo/${id}/`, alt: T(en, ne), focus,
});

/** Each key is a file in public/photos. */
export const photos = {
  "sacred-fire": pexels("Mahjabin Tasnim Munia", 35171273, "A priest’s hands offer a leaf to the ritual fire, a prayer book open on the lap.", "काखमा ग्रन्थ खोलेर होमको अग्निमा पात चढाउँदै गरेका हात।"),
  pashupatinath: pexels("Govind Rai", 40911285, "A priest in saffron raises a many-flamed lamp during evening aarti at Pashupatinath, Kathmandu.", "काठमाडौँको पशुपतिनाथमा साँझको आरतीमा दियो उचाल्दै गेरुवस्त्रधारी पुजारी।", "50% 20%"),
  havan: pexels("Yashwant Kashyap", 37531063, "A havan fire seen from above, with bowls of offerings and marigolds laid out on red carpets.", "रातो गलैँचामा सजाइएका सामग्री र सयपत्रीसहितको हवन, माथिबाट हेर्दा।"),
  plate: pexels("Ornob Sadi", 36595224, "A brass plate of marigold petals, dubo grass and rice.", "सयपत्रीको पत्र, दुबो र चामल राखिएको थाली।"),
  tika: pexels("Lekhnath Phuyel", 15080990, "A smiling groom in a red topi receives tika at a wedding in Kathmandu.", "काठमाडौँको विवाहमा टीका थाप्दै मुस्कुराइरहेका रातो टोपीका दुलहा।"),
  wedding: pexels("Photographer Gyanu", 38259801, "A bride in red places tika on the groom at a Nepali wedding.", "नेपाली विवाहमा दुलहालाई टीका लगाइदिँदै रातो पहिरनकी दुलही।", "50% 30%"),
  kalash: pexels("Ramnayak Nayak", 17669464, "A lamp burns on a brass kalash filled with rice, with coconuts and mango leaves behind.", "चामल भरिएको पित्तलको कलशमाथि बलिरहेको दियो, पछाडि नरिवल र आँपको पात।", "50% 45%"),
  lamps: pexels("Amol Nakve", 41171784, "Four small oil lamps burning on a silver tray.", "चाँदीको थालीमा बलिरहेका चार दियो।"),
  ganesh: pexels("Vijay Krishnawat", 37116934, "A Ganesh puja laid out on the floor with fruit, marigolds and copper vessels.", "फलफूल, सयपत्री र तामाका भाँडासहित भुइँमा सजाइएको गणेश पूजा।", "50% 75%"),
  aarti: {
    by: "SkandalicznyOrzeszek", license: "CC BY-SA 4.0", deed: "https://creativecommons.org/licenses/by-sa/4.0/", page: "https://commons.wikimedia.org/w/index.php?curid=162707568",
    alt: T("A priest in saffron raises a flaming aarti lamp into the night air in Nepal.", "नेपालमा साँझको आरतीमा बलिरहेको दियो उचाल्दै गेरुवस्त्रधारी पुजारी।"),
  },
} satisfies Record<string, Photo>;
export type PhotoName = keyof typeof photos;
export const photo = (name: PhotoName): Photo => photos[name];
