/**
 * Bundled Myanmar places with WGS84 coordinates for chart-form autofill.
 * Coordinates are geographic lookups only — not astrology math.
 */

export type MyanmarPlace = {
  id: string;
  nameMy: string;
  nameEn: string;
  aliases: string[];
  latitude: number;
  longitude: number;
};

export const MYANMAR_PLACES: readonly MyanmarPlace[] = [
  { id: "yangon", nameMy: "ရန်ကုန်", nameEn: "Yangon", aliases: ["rangoon", "ရန်ကုန်မြို့"], latitude: 16.8409, longitude: 96.1735 },
  { id: "mandalay", nameMy: "မန္တလေး", nameEn: "Mandalay", aliases: ["မန္တလေးမြို့"], latitude: 21.9588, longitude: 96.0891 },
  { id: "naypyidaw", nameMy: "နေပြည်တော်", nameEn: "Naypyidaw", aliases: ["nay pyi taw"], latitude: 19.7633, longitude: 96.0785 },
  { id: "bago", nameMy: "ပဲခူး", nameEn: "Bago", aliases: ["pegu", "ပဲခူးမြို့"], latitude: 17.3352, longitude: 96.4814 },
  { id: "mawlamyine", nameMy: "မော်လမြိုင်", nameEn: "Mawlamyine", aliases: ["moulmein"], latitude: 16.4905, longitude: 97.6283 },
  { id: "taunggyi", nameMy: "တောင်ကြီး", nameEn: "Taunggyi", aliases: [], latitude: 20.7892, longitude: 97.0378 },
  { id: "pathein", nameMy: "ပုသိမ်", nameEn: "Pathein", aliases: ["bassin", "bassen"], latitude: 16.7792, longitude: 94.7321 },
  { id: "monywa", nameMy: "မုံရွာ", nameEn: "Monywa", aliases: [], latitude: 22.1086, longitude: 95.1358 },
  { id: "myitkyina", nameMy: "မြစ်ကြီးနား", nameEn: "Myitkyina", aliases: [], latitude: 25.3833, longitude: 97.4 },
  { id: "sittwe", nameMy: "စစ်တွေ", nameEn: "Sittwe", aliases: ["akyab"], latitude: 20.1462, longitude: 92.8984 },
  { id: "magway", nameMy: "မကွေး", nameEn: "Magway", aliases: ["magwe"], latitude: 20.1496, longitude: 94.9325 },
  { id: "pyay", nameMy: "ပြည်", nameEn: "Pyay", aliases: ["prome"], latitude: 18.8246, longitude: 95.2222 },
  { id: "meiktila", nameMy: "မိတ္ထီလာ", nameEn: "Meiktila", aliases: [], latitude: 20.8778, longitude: 95.8584 },
  { id: "lashio", nameMy: "လားရှိုး", nameEn: "Lashio", aliases: [], latitude: 22.9333, longitude: 97.75 },
  { id: "hpa-an", nameMy: "ဘားအံ", nameEn: "Hpa-An", aliases: ["hpa an", "pa-an"], latitude: 16.8895, longitude: 97.6348 },
  { id: "dawei", nameMy: "ထားဝယ်", nameEn: "Dawei", aliases: ["tavoy"], latitude: 14.0825, longitude: 98.1916 },
  { id: "myeik", nameMy: "မြိတ်", nameEn: "Myeik", aliases: ["mergui"], latitude: 12.4395, longitude: 98.6003 },
  { id: "pakokku", nameMy: "ပခုက္ကူ", nameEn: "Pakokku", aliases: [], latitude: 21.3349, longitude: 95.0844 },
  { id: "sagaing", nameMy: "စစ်ကိုင်း", nameEn: "Sagaing", aliases: [], latitude: 21.8787, longitude: 95.9797 },
  { id: "taungoo", nameMy: "တောင်ငူ", nameEn: "Taungoo", aliases: ["toungoo"], latitude: 18.9429, longitude: 96.4341 },
  { id: "loikaw", nameMy: "လွိုင်ကော်", nameEn: "Loikaw", aliases: [], latitude: 19.6779, longitude: 97.2096 },
  { id: "hakha", nameMy: "ဟားခါး", nameEn: "Hakha", aliases: [], latitude: 22.6445, longitude: 93.6108 },
  { id: "kalay", nameMy: "ကလေး", nameEn: "Kalay", aliases: ["kalemyo"], latitude: 23.1906, longitude: 94.048 },
  { id: "muse", nameMy: "မူဆယ်", nameEn: "Muse", aliases: [], latitude: 23.9897, longitude: 97.9014 },
  { id: "thaton", nameMy: "သထုံ", nameEn: "Thaton", aliases: [], latitude: 16.9187, longitude: 97.37 },
  { id: "pyin-oo-lwin", nameMy: "ပြင်ဦးလွင်", nameEn: "Pyin Oo Lwin", aliases: ["maymyo"], latitude: 22.035, longitude: 96.456 },
  { id: "amarapura", nameMy: "အမရပူရ", nameEn: "Amarapura", aliases: [], latitude: 21.9074, longitude: 96.0497 },
  { id: "insein", nameMy: "အင်းစိန်", nameEn: "Insein", aliases: [], latitude: 16.8883, longitude: 96.1042 },
  { id: "thanlyin", nameMy: "သန်လျင်", nameEn: "Thanlyin", aliases: ["syriam"], latitude: 16.758, longitude: 96.25 },
  { id: "twante", nameMy: "တွံတေး", nameEn: "Twante", aliases: [], latitude: 16.7106, longitude: 95.9336 },
  { id: "hinthada", nameMy: "ဟင်္သာတ", nameEn: "Hinthada", aliases: ["hentada"], latitude: 17.6494, longitude: 95.457 },
  { id: "myanaung", nameMy: "မြန်အောင်", nameEn: "Myanaung", aliases: [], latitude: 18.286, longitude: 95.32 },
  { id: "shwebo", nameMy: "ရွှေဘို", nameEn: "Shwebo", aliases: [], latitude: 22.569, longitude: 95.698 },
  { id: "yenangyaung", nameMy: "ရေနံချောင်း", nameEn: "Yenangyaung", aliases: [], latitude: 20.465, longitude: 94.871 },
  { id: "chauk", nameMy: "ချောက်", nameEn: "Chauk", aliases: [], latitude: 20.883, longitude: 94.817 },
  { id: "nyaung-u", nameMy: "ညောင်ဦး", nameEn: "Nyaung-U", aliases: ["bagan", "ပုဂံ"], latitude: 21.196, longitude: 94.91 },
  { id: "pakokku-village", nameMy: "ကျောက်ပန်းတောင်း", nameEn: "Kyaukpadaung", aliases: [], latitude: 20.838, longitude: 95.128 },
  { id: "mudon", nameMy: "မုဒုံ", nameEn: "Mudon", aliases: [], latitude: 16.256, longitude: 97.725 },
  { id: "kyaikto", nameMy: "ကျိုက်ထို", nameEn: "Kyaikto", aliases: [], latitude: 17.308, longitude: 97.011 },
  { id: "bogale", nameMy: "ဘိုကလေး", nameEn: "Bogale", aliases: [], latitude: 16.294, longitude: 95.397 },
  { id: "pyapon", nameMy: "ဖျာပုံ", nameEn: "Pyapon", aliases: [], latitude: 16.285, longitude: 95.679 },
  { id: "maubin", nameMy: "မအူပင်", nameEn: "Maubin", aliases: [], latitude: 16.731, longitude: 95.654 },
  { id: "wakema", nameMy: "ဝါးခယ်မ", nameEn: "Wakema", aliases: [], latitude: 16.603, longitude: 95.183 },
  { id: "labutta", nameMy: "လပွတ္တာ", nameEn: "Labutta", aliases: [], latitude: 16.149, longitude: 94.759 },
  { id: "kawthaung", nameMy: "ကော့သောင်း", nameEn: "Kawthaung", aliases: ["victoria point"], latitude: 9.983, longitude: 98.55 },
  { id: "myawaddy", nameMy: "မြဝတီ", nameEn: "Myawaddy", aliases: [], latitude: 16.689, longitude: 98.508 },
  { id: "tachileik", nameMy: "တာချီလိတ်", nameEn: "Tachileik", aliases: [], latitude: 20.448, longitude: 99.88 },
  { id: "kengtung", nameMy: "ကျိုင်းတုံ", nameEn: "Kengtung", aliases: ["kyaingtong"], latitude: 21.292, longitude: 99.604 },
  { id: "mogok", nameMy: "မိုးကုတ်", nameEn: "Mogok", aliases: [], latitude: 22.917, longitude: 96.51 },
  { id: "bamaw", nameMy: "ဗန်းမော်", nameEn: "Bhamo", aliases: ["bamaw"], latitude: 24.265, longitude: 97.235 },
  { id: "putao", nameMy: "ပူတာအို", nameEn: "Putao", aliases: [], latitude: 27.334, longitude: 97.425 },
  { id: "falam", nameMy: "ဖလမ်း", nameEn: "Falam", aliases: [], latitude: 22.913, longitude: 93.678 },
  { id: "mindat", nameMy: "မင်းတပ်", nameEn: "Mindat", aliases: [], latitude: 21.372, longitude: 93.986 },
  { id: "gangaw", nameMy: "ဂန့်ဂေါ", nameEn: "Gangaw", aliases: [], latitude: 22.175, longitude: 94.134 },
  { id: "homalin", nameMy: "ဟုမ္မလင်း", nameEn: "Homalin", aliases: [], latitude: 24.866, longitude: 94.914 },
  { id: "katha", nameMy: "ကသာ", nameEn: "Katha", aliases: [], latitude: 24.182, longitude: 96.331 },
  { id: "shwegu", nameMy: "ရွှေကူ", nameEn: "Shwegu", aliases: [], latitude: 24.227, longitude: 96.791 },
  { id: "namtu", nameMy: "နမ္မတူ", nameEn: "Namtu", aliases: [], latitude: 23.092, longitude: 97.4 },
  { id: "hsipaw", nameMy: "သီပေါ", nameEn: "Hsipaw", aliases: [], latitude: 22.622, longitude: 97.297 },
  { id: "kalaw", nameMy: "ကလော", nameEn: "Kalaw", aliases: [], latitude: 20.635, longitude: 96.565 },
  { id: "nyaungshwe", nameMy: "ညောင်ရွှေ", nameEn: "Nyaungshwe", aliases: ["inle"], latitude: 20.661, longitude: 96.934 },
  { id: "pinlaung", nameMy: "ပင်လောင်း", nameEn: "Pinlaung", aliases: [], latitude: 20.087, longitude: 96.783 },
  { id: "aungban", nameMy: "အောင်ပန်း", nameEn: "Aungban", aliases: [], latitude: 20.66, longitude: 96.635 },
  { id: "loilen", nameMy: "လွိုင်လင်", nameEn: "Loilen", aliases: [], latitude: 20.917, longitude: 97.567 },
  { id: "papun", nameMy: "ဖာပွန်", nameEn: "Papun", aliases: [], latitude: 18.067, longitude: 97.45 },
  { id: "kawkareik", nameMy: "ကော့ကရိတ်", nameEn: "Kawkareik", aliases: [], latitude: 16.555, longitude: 98.237 },
  { id: "ye", nameMy: "ရေး", nameEn: "Ye", aliases: [], latitude: 15.247, longitude: 97.855 },
  { id: "thanbyuzayat", nameMy: "သံဖြူဇရပ်", nameEn: "Thanbyuzayat", aliases: [], latitude: 15.253, longitude: 97.728 },
];

function normalize(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function haystack(place: MyanmarPlace): string[] {
  return [place.nameMy, place.nameEn, place.id, ...place.aliases].map(normalize);
}

export function searchMyanmarPlaces(query: string, limit = 8): MyanmarPlace[] {
  const needle = normalize(query);
  if (!needle) return [];
  const scored = MYANMAR_PLACES.map((place) => {
    const names = haystack(place);
    const exact = names.some((name) => name === needle);
    const starts = names.some((name) => name.startsWith(needle));
    const includes = names.some((name) => name.includes(needle));
    const score = exact ? 3 : starts ? 2 : includes ? 1 : 0;
    return { place, score };
  })
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score || a.place.nameEn.localeCompare(b.place.nameEn));
  return scored.slice(0, limit).map((row) => row.place);
}

export function findMyanmarPlace(query: string): MyanmarPlace | null {
  const needle = normalize(query);
  if (!needle) return null;
  return (
    MYANMAR_PLACES.find((place) => haystack(place).some((name) => name === needle)) ??
    null
  );
}
