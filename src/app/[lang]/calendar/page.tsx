import { Patro } from "@/components/Patro";
import { Photo } from "@/components/ui";
import { T } from "@/lib/i18n";
import { nepalToday } from "@/lib/panchanga";
import { pageMeta } from "@/lib/server-i18n";

export const generateMetadata = pageMeta(T("Nepali Patro: calendar, festivals and date converter", "नेपाली पात्रो: चाडपर्व, बिदा र मिति परिवर्तन"), T("Bikram Sambat calendar with today’s tithi and panchanga, festivals, public holidays, and BS to AD conversion.", "आजको तिथि, पञ्चाङ्ग, चाडपर्व, सार्वजनिक बिदा र मिति परिवर्तनसहितको विक्रम संवत् पात्रो।"));

// Rendered again each hour so the page arrives showing today.
export const revalidate = 3600;

export default function Calendar() {
  return <Patro initial={nepalToday()} banner={<Photo name="lamps" loading="eager" sizes="(min-width: 64rem) 55rem, 100vw" className="h-full" />} />;
}
