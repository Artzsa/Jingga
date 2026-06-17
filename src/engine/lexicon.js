// === JINGGA INDONESIAN EMOTION LEXICON ===
// Custom-built lexicon for Bahasa Indonesia sentiment analysis

export const LEXICON_POSITIF = {
  "senang":[.7,"joy"],"bahagia":[.8,"joy"],"gembira":[.7,"joy"],"suka":[.5,"joy"],
  "cinta":[.8,"love"],"sayang":[.7,"love"],"rindu":[.4,"love"],"kangen":[.4,"love"],
  "bersyukur":[.6,"gratitude"],"syukur":[.6,"gratitude"],"beruntung":[.5,"gratitude"],
  "lega":[.5,"relief"],"untung":[.4,"relief"],"untungnya":[.4,"relief"],
  "bangga":[.6,"pride"],"puas":[.5,"satisfaction"],"tenang":[.6,"peace"],
  "damai":[.7,"peace"],"nyaman":[.5,"comfort"],"aman":[.5,"security"],
  "semangat":[.6,"motivation"],"termotivasi":[.6,"motivation"],"antusias":[.6,"excitement"],
  "excited":[.6,"excitement"],"berhasil":[.7,"achievement"],"sukses":[.7,"achievement"],
  "hebat":[.5,"admiration"],"keren":[.5,"admiration"],"luar biasa":[.7,"admiration"],
  "indah":[.5,"beauty"],"cantik":[.4,"beauty"],"bagus":[.4,"positive"],
  "baik":[.3,"positive"],"oke":[.2,"positive"],"mantap":[.5,"positive"],
  "asik":[.5,"joy"],"seru":[.5,"joy"],"enjoy":[.5,"joy"],"happy":[.7,"joy"],
  "terharu":[.5,"touched"],"haru":[.5,"touched"],"tersentuh":[.5,"touched"],
  "percaya":[.4,"trust"],"yakin":[.4,"confidence"],"berani":[.5,"courage"],
  "kuat":[.4,"strength"],"mampu":[.4,"capability"],"bisa":[.3,"capability"],
  "produktif":[.5,"achievement"],"kreatif":[.4,"positive"],"berkembang":[.5,"growth"],
  "belajar":[.3,"growth"],"tumbuh":[.4,"growth"],"maju":[.4,"progress"],
  "sehat":[.5,"health"],"segar":[.4,"vitality"],"energik":[.5,"vitality"],
  "tersenyum":[.5,"joy"],"senyum":[.4,"joy"],"tertawa":[.6,"joy"],
  "hangat":[.4,"warmth"],"peduli":[.4,"care"],"menolong":[.4,"altruism"],
  "bantuin":[.3,"support"],"bantu":[.3,"support"],"dukung":[.4,"support"],
  "didengar":[.5,"connection"],"dipahami":[.5,"connection"],"dipeluk":[.6,"love"],
  "harapan":[.4,"hope"],"optimis":[.5,"hope"],"mungkin":[.2,"possibility"],
  "setidaknya":[.2,"reframing"],"imut":[.3,"positive"],"lucu":[.4,"amusement"],
  "bermakna":[.5,"meaning"],"berharga":[.5,"worth"],"spesial":[.5,"special"],
  "bebas":[.5,"freedom"],"merdeka":[.5,"freedom"],"lepas":[.4,"relief"],
  "harmonis":[.5,"harmony"],"kompak":[.4,"togetherness"],"solid":[.4,"togetherness"],
  "nikmat":[.5,"pleasure"],"enak":[.3,"pleasure"],"manis":[.3,"sweetness"],
  "adem":[.4,"peace"],"sejuk":[.4,"peace"],"kalem":[.3,"calm"],
  "healing":[.5,"recovery"],"recover":[.4,"recovery"],"pulih":[.5,"recovery"],
  "blessed":[.6,"gratitude"],"grateful":[.6,"gratitude"],"thankful":[.5,"gratitude"]
};

export const LEXICON_NEGATIF = {
  "capek":[-.4,"fatigue"],"capai":[-.4,"fatigue"],"lelah":[-.4,"fatigue"],
  "penat":[-.4,"fatigue"],"exhausted":[-.5,"fatigue"],"ngantuk":[-.2,"fatigue"],
  "sedih":[-.7,"sadness"],"menangis":[-.6,"sadness"],"nangis":[-.6,"sadness"],
  "pilu":[-.7,"sadness"],"duka":[-.7,"sadness"],"lara":[-.6,"sadness"],
  "marah":[-.6,"anger"],"kesal":[-.5,"anger"],"jengkel":[-.5,"anger"],
  "frustrasi":[-.6,"frustration"],"muak":[-.6,"disgust"],"benci":[-.8,"hatred"],
  "dongkol":[-.5,"anger"],"emosi":[-.5,"anger"],"geram":[-.6,"anger"],
  "takut":[-.6,"fear"],"khawatir":[-.5,"anxiety"],"cemas":[-.6,"anxiety"],
  "gelisah":[-.5,"anxiety"],"panik":[-.7,"panic"],"deg-degan":[-.4,"anxiety"],
  "was-was":[-.5,"anxiety"],"ngeri":[-.5,"fear"],"horor":[-.5,"fear"],
  "kecewa":[-.6,"disappointment"],"mengecewakan":[-.6,"disappointment"],
  "gagal":[-.5,"failure"],"kalah":[-.4,"failure"],"rugi":[-.4,"loss"],
  "stress":[-.6,"stress"],"stres":[-.6,"stress"],"tertekan":[-.6,"pressure"],
  "malu":[-.5,"shame"],"memalukan":[-.6,"shame"],"minder":[-.5,"insecurity"],
  "bingung":[-.3,"confusion"],"galau":[-.4,"confusion"],"bimbang":[-.3,"confusion"],
  "sakit":[-.5,"pain"],"nyeri":[-.4,"pain"],"perih":[-.5,"pain"],
  "hampa":[-.7,"emptiness"],"kosong":[-.6,"emptiness"],"datar":[-.4,"numbness"],
  "bosan":[-.3,"boredom"],"jenuh":[-.4,"boredom"],"monoton":[-.3,"boredom"],
  "kesepian":[-.6,"loneliness"],"sendirian":[-.5,"loneliness"],
  "ditinggal":[-.6,"abandonment"],"diabaikan":[-.6,"neglect"],
  "dikhianati":[-.8,"betrayal"],"dibohongi":[-.7,"betrayal"],
  "terpaksa":[-.4,"coercion"],"dipaksa":[-.5,"coercion"],
  "hancur":[-.8,"devastation"],"rusak":[-.5,"damage"],"berantakan":[-.5,"chaos"],
  "menyesal":[-.5,"regret"],"nyesel":[-.5,"regret"],
  "iri":[-.4,"envy"],"dengki":[-.5,"envy"],"sirik":[-.4,"envy"],
  "bersalah":[-.5,"guilt"],"salah":[-.3,"guilt"],
  "buruk":[-.4,"negative"],"jelek":[-.3,"negative"],"parah":[-.5,"negative"],
  "susah":[-.4,"difficulty"],"sulit":[-.4,"difficulty"],
  "lemah":[-.4,"weakness"],"rapuh":[-.5,"vulnerability"],
  "stuck":[-.4,"stagnation"],"terjebak":[-.5,"trapped"],
  "overwhelm":[-.6,"overwhelm"],"kewalahan":[-.5,"overwhelm"],
  "toxic":[-.6,"toxicity"],"trauma":[-.7,"trauma"],
  "insomnia":[-.5,"sleep"],"begadang":[-.3,"sleep"],
  "males":[-.3,"apathy"],"malas":[-.3,"apathy"],"apatis":[-.6,"apathy"],
  "mati rasa":[-.7,"numbness"],"bodo amat":[-.4,"apathy"],
  "desperate":[-.7,"desperation"],"putus asa":[-.8,"despair"],
  "hopeless":[-.8,"despair"],"depresi":[-.8,"depression"],
  "anxiety":[-.6,"anxiety"],"burnout":[-.7,"burnout"],
  "percuma":[-.6,"futility"],"sia-sia":[-.5,"futility"],
  "beban":[-.5,"burden"],"merepotkan":[-.5,"burden"],
  "tertindas":[-.6,"oppression"],"terpuruk":[-.7,"despair"]
};

export const INTENSIFIER = {
  "banget":1.5,"sangat":1.5,"sekali":1.4,"amat":1.4,"super":1.5,
  "agak":0.6,"sedikit":0.4,"lumayan":0.7,"rada":0.6,"dikit":0.4,
  "parah":1.8,"poll":1.6,"pisan":1.5,"nian":1.4,"teramat":1.6,
  "bgt":1.5,"bener-bener":1.6,"sungguh":1.4,"terlalu":1.3,"kebangetan":1.7,
  "luar biasa":1.5,"maha":1.5,"paling":1.4,"ter":1.3,"extra":1.4,
  "totally":1.5,"really":1.5,"so":1.3,"very":1.5,"extremely":1.7
};

export const NEGATION = [
  "tidak","nggak","gak","ga","enggak","engga","bukan","belum",
  "jangan","tak","tanpa","tiada","takkan","kagak","gk","tdk","ngga"
];

export const FRASA_KHUSUS = {
  "capek hidup":[-.95,"existential_fatigue","RED_FLAG"],
  "gak kuat lagi":[-.90,"overwhelm","RED_FLAG"],
  "mau hilang":[-.95,"suicidal_ideation","RED_FLAG"],
  "mau mati":[-.98,"suicidal_ideation","RED_FLAG"],
  "pengen mati":[-.98,"suicidal_ideation","RED_FLAG"],
  "bunuh diri":[-.99,"suicidal_ideation","RED_FLAG"],
  "lebih baik mati":[-.98,"suicidal_ideation","RED_FLAG"],
  "gak mau hidup":[-.98,"suicidal_ideation","RED_FLAG"],
  "end it all":[-.95,"suicidal_ideation","RED_FLAG"],
  "mau pergi selamanya":[-.95,"suicidal_ideation","RED_FLAG"],
  "gak ada alasan hidup":[-.95,"suicidal_ideation","RED_FLAG"],
  "mau nyakitin diri":[-.90,"self_harm","RED_FLAG"],
  "ya sudahlah":[-.30,"resignation","WATCH"],
  "yasudahlah":[-.30,"resignation","WATCH"],
  "gapapa kok":[-.20,"suppression","WATCH"],
  "gpp kok":[-.20,"suppression","WATCH"],
  "bersyukur aja":[-.10,"spiritual_bypass","WATCH"],
  "syukurin aja":[-.10,"spiritual_bypass","WATCH"],
  "untungnya":[.30,"silver_lining","POSITIVE_COPING"],
  "setidaknya":[.20,"reframing","POSITIVE_COPING"],
  "aku belajar":[.40,"growth","POSITIVE_COPING"],
  "gak sendirian":[.50,"connection","PROTECTIVE"],
  "tidak sendirian":[.50,"connection","PROTECTIVE"],
  "ada yang peduli":[.50,"connection","PROTECTIVE"],
  "aku bisa":[.40,"agency","POSITIVE_COPING"],
  "aku putuskan":[.40,"agency","POSITIVE_COPING"],
  "aku pilih":[.40,"agency","POSITIVE_COPING"],
  "aku coba":[.35,"effort","POSITIVE_COPING"],
  "gak ada yang peduli":[-.70,"isolation","RED_FLAG"],
  "gak punya siapa":[-.80,"isolation","RED_FLAG"],
  "gak bisa apa-apa":[-.70,"helplessness","RED_FLAG"],
  "gak ada gunanya":[-.70,"futility","RED_FLAG"],
  "gak ada harapan":[-.80,"despair","RED_FLAG"],
  "mau tidur terus":[-.60,"escapism","WATCH"],
  "pengen hilang":[-.80,"escapism","RED_FLAG"],
  "bodo amat sama semuanya":[-.50,"apathy","WATCH"],
  "gak ada pilihan":[-.60,"helplessness","WATCH"]
};

export const SLANG_MAP = {
  "bgt":"banget","gw":"gue","gue":"aku","gua":"aku","gk":"gak",
  "ga":"gak","ngga":"nggak","engga":"nggak","tdk":"tidak",
  "yg":"yang","dgn":"dengan","utk":"untuk","krn":"karena",
  "tp":"tapi","tpi":"tapi","jg":"juga","jgn":"jangan",
  "udh":"sudah","udah":"sudah","blm":"belum","blum":"belum",
  "org":"orang","lg":"lagi","dlm":"dalam","sm":"sama",
  "bs":"bisa","hrs":"harus","bnr":"benar","bner":"benar",
  "gmn":"gimana","gmna":"gimana","knp":"kenapa","krna":"karena",
  "sbnernya":"sebenarnya","sbnrnya":"sebenarnya","emg":"emang",
  "emng":"emang","pdhl":"padahal","pdhal":"padahal",
  "bgmn":"bagaimana","dr":"dari","klo":"kalau","kalo":"kalau",
  "aja":"saja","doang":"saja","cuma":"hanya","cmn":"cuman",
  "ngmg":"ngomong","ngmng":"ngomong","msh":"masih","masi":"masih",
  "bngt":"banget","bgd":"banget","bngd":"banget","bnget":"banget",
  "pls":"please","thx":"thanks","makasih":"terima kasih",
  "makasi":"terima kasih","mksh":"terima kasih","trims":"terima kasih"
};

export const KATA_HIGH_AROUSAL = {
  "marah":4.5,"kesal":4.0,"frustrasi":4.0,"panik":5.0,"excited":4.5,
  "deg-degan":4.0,"gila":4.0,"bangke":4.5,"anjir":4.0,"anjing":4.5,
  "histeris":5.0,"murka":5.0,"mengamuk":5.0,"teriak":4.0,"jerit":4.5,
  "shock":4.5,"kaget":4.0,"terkejut":3.5,"geram":4.0,"berang":4.5,
  "geregetan":3.5,"heboh":3.5,"chaos":4.0,"riuh":3.5,"gaduh":3.5,
  "parah":3.5,"gawat":4.0,"darurat":4.5,"mendesak":4.0
};

export const KATA_LOW_AROUSAL = {
  "datar":1.0,"kosong":0.8,"mati rasa":0.5,"bodo amat":1.0,
  "terserah":1.0,"ya gitu":1.2,"males":1.5,"hampa":0.8,
  "apatis":0.5,"biasa aja":1.5,"gitu-gitu aja":1.2,
  "monoton":1.5,"pasrah":1.0,"bosan":1.5,"jenuh":1.5,
  "lesu":1.0,"loyo":1.0,"lemes":1.2,"lunglai":1.0,
  "ngantuk":1.5,"mengantuk":1.5,"malas":1.5
};

export const HIGH_DOMINANCE = {
  "aku putuskan":4.0,"aku pilih":4.0,"aku coba":3.5,
  "aku tolak":4.0,"aku bilang":3.5,"berhasil":4.5,
  "aku bisa":4.0,"aku mau":3.5,"langkah":3.5,
  "rencana":3.5,"memutuskan":4.0,"memilih":3.5,
  "menolak":4.0,"melawan":4.0,"berdiri":3.5,
  "bertahan":3.5,"mengatasi":4.0,"menghadapi":3.5,
  "berani":4.0,"bangkit":4.0,"bergerak":3.5,
  "mengambil":3.5,"mencoba":3.5,"berusaha":3.5
};

export const LOW_DOMINANCE = {
  "terpaksa":1.5,"gak bisa apa-apa":0.8,"pasrah":1.0,
  "terserah":1.2,"disalahkan":1.0,"gak ada pilihan":0.5,
  "harus":1.8,"dituntut":1.2,"gak ada gunanya":0.5,
  "percuma":0.8,"stuck":1.0,"terjebak":0.8,
  "dikendalikan":0.8,"dipaksa":1.0,"diatur":1.2,
  "dikontrol":1.0,"menyerah":0.8,"kalah":1.2,
  "tak berdaya":0.5,"helpless":0.5,"gak bisa":1.2,
  "gabisa":1.2,"terpojok":0.8,"terdesak":1.0
};

export const CONNECTED_WORDS = {
  "teman":.5,"sahabat":.6,"keluarga":.5,"pacar":.5,
  "mama":.5,"papa":.5,"ibu":.5,"ayah":.5,"kakak":.4,"adik":.4,
  "kita":.4,"bareng":.4,"bersama":.4,"ngobrol":.4,
  "curhat":.4,"dipeluk":.6,"didengar":.5,"support":.5,
  "bantuin":.4,"komunitas":.4,"tim":.4,"partner":.5,
  "suami":.5,"istri":.5,"anak":.5,"saudara":.4,
  "tetangga":.3,"kolega":.3,"rekan":.3,"doi":.4,"gebetan":.3
};

export const ISOLATED_WORDS = {
  "sendirian":-.6,"gak ada yang":-.5,"gak ada teman":-.7,
  "nobody":-.6,"ditinggal":-.6,"diabaikan":-.6,
  "gak punya siapa":-.8,"aku sendiri":-.4,"gak bisa cerita":-.5,
  "simpan sendiri":-.4,"beban":-.4,"merepotkan":-.5,
  "terisolasi":-.6,"dikucilkan":-.7,"dijauhi":-.6,
  "gak ada yang peduli":-.7,"gak ada yang ngerti":-.6,
  "nobody cares":-.7,"alone":-.5,"lonely":-.6
};

export const COGNITIVE_DISTORTIONS = {
  all_or_nothing: {
    triggers:["selalu","tidak pernah","gak pernah","semua","semuanya","pasti","tiap kali","semua orang","setiap kali","gak pernah bisa"],
    edukasi:"Pola 'selalu/tidak pernah' jarang benar 100%. Apakah benar-benar selalu?",
    severity:.6
  },
  catastrophizing: {
    triggers:["pasti akan","bagaimana kalau","hancur","tamat","selesai sudah","gak akan pernah","the end","worst case","kiamat","berakhir","end of the world"],
    edukasi:"Pikiranmu sedang melompat ke skenario terburuk. Apa kemungkinan lain yang ada?",
    severity:.7
  },
  mind_reading: {
    triggers:["pasti dia pikir","mereka anggap","kayaknya mereka","orang-orang pasti","dia pasti benci","pasti mereka","pasti orang"],
    edukasi:"Kamu sedang menebak pikiran orang lain. Apakah kamu sudah tanya langsung?",
    severity:.5
  },
  personalization: {
    triggers:["gara-gara aku","salahku","karena aku","kalau aja aku","andai aku tidak","semua salahku","ini semua karena aku"],
    edukasi:"Kamu menanggung tanggung jawab untuk sesuatu yang mungkin bukan sepenuhnya karena kamu.",
    severity:.6
  },
  emotional_reasoning: {
    triggers:["aku merasa bodoh berarti","perasaanku bilang","aku rasa pasti","merasa gagal berarti","merasa buruk berarti"],
    edukasi:"Perasaan itu nyata, tapi perasaan bukan selalu fakta. Apa bukti yang mendukung dan yang bertentangan?",
    severity:.6
  },
  should_statements: {
    triggers:["harusnya aku","seharusnya","mestinya","kok bisa sih aku","masa iya","aku tuh harusnya","seharusnya aku","kudunya"],
    edukasi:"Kata 'harusnya' sering membawa beban ekspektasi yang tidak realistis. Bagaimana kalau diganti: 'Aku ingin...' atau 'Lain kali aku akan coba...'?",
    severity:.5
  }
};
