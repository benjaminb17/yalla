// Contenu du cours. Une ligne = arabe | transcription | français | note | voix (m/f si la phrase l'impose)
const U = [];
U.push({ id: 'raouche', lieu: 'Raouché', ville: 'Beyrouth', theme: 'Dire bonjour', but: 'Saluer, remercier, prendre congé',
lecons: [['Les premiers mots', `
مرحبا|mar7aba|bonjour, salut|Passe-partout, à toute heure.
أهلا|ahla|bonjour ! (en réponse), bienvenue|Version longue : ahla w sahla.
كيفك؟|kîfak ?|ça va ? (à un homme)|kîf = comment, -ak = toi (homme).
كيفِك؟|kîfik ?|ça va ? (à une femme)|kîf = comment, -ik = toi (femme).
منيح|mnî7|bien (dit par un homme)||m
منيحة|mnî7a|bien (dit par une femme)||f
الحمدلله|l-7amdilla|ça va, Dieu merci|Tout le monde le dit, croyant ou non.
وإنتَ؟|w inta ?|et toi ? (à un homme)
وإنتِ؟|w inté ?|et toi ? (à une femme)`],
['La politesse', `
شكراً|choukran|merci
مرسي كتير|mersi ktîr|merci beaucoup|Le « merci » français fait partie du libanais.
يسلمو|yislamo|merci (chaleureux)|Sous-entendu : que tes mains soient préservées.
عفواً|3afwan|de rien
تكرم عينك|tikram 3aynak|avec plaisir (à un homme)|Mot à mot : que ton œil soit honoré. À une femme : 3aynik.
إذا بتريد|iza bitrîd|s'il te plaît (à un homme)|Mot à mot : si tu veux. À une femme : iza bitrîdé.
عمول معروف|3mol ma3rouf|s'il te plaît (pour un service)|Mot à mot : fais une faveur.
إيه|ê|oui
لأ|la2|non|Le 2 final est un petit arrêt de la gorge.`],
['Se croiser, se quitter', `
صباح الخير|ṣabâ7 l-khêr|bonjour (le matin)|Mot à mot : matin du bien.
صباح النور|ṣabâ7 n-nour|bonjour (réponse du matin)|Mot à mot : matin de lumière.
مسا الخير|masa l-khêr|bonsoir
مسا النور|masa n-nour|bonsoir (réponse)
شو الأخبار؟|chou l-akhbâr ?|quoi de neuf ?|Mot à mot : quelles nouvelles ?
ماشي الحال|mêché l-7âl|ça va, ça roule
مع السلامة|ma3 s-salêmé|au revoir|Mot à mot : avec la paix.
يلا باي|yalla bye|allez, salut !|Le plus entendu de tous. Se dit comme l'anglais « bye ». Souvent : yalla bye, bye, bye…
تصبح على خير|tiṣba7 3a khêr|bonne nuit (à un homme)|À une femme : tiṣba7é 3a khêr.`]],
dial: ['Sur la Corniche', `
f|Maya|مرحبا كريم! كيفك؟|mar7aba Karîm ! kîfak ?|Salut Karim ! Ça va ?
m|Karim|أهلا مايا! منيح، الحمدلله. وإنتِ؟|ahla Maya ! mnî7, l-7amdilla. w inté ?|Salut Maya ! Bien, Dieu merci. Et toi ?
f|Maya|ماشي الحال. شو الأخبار؟|mêché l-7âl. chou l-akhbâr ?|Ça va. Quoi de neuf ?
m|Karim|كلّو منيح. رايح عالبحر|killo mnî7. râyi7 3al ba7r.|Tout va bien. Je vais à la mer.
f|Maya|حلو، يلا، باي!|7ilo, yalla, bye !|Sympa ! Allez, salut !
m|Karim|الله معك|alla ma3ik.|Au revoir. (Dieu soit avec toi)`],
fiche: { t: 'Homme ou femme ?', p: ['En libanais, on ne parle pas pareil à un homme et à une femme. Tout se joue souvent sur la dernière voyelle.', 'Quand tu parles de toi, c\'est ton adjectif qui change.'],
 tab: [['À un homme', 'À une femme', ''], ['kîfak', 'kîfik', 'ça va ?'], ['inta', 'inté', 'toi'], ['ma3ak', 'ma3ik', 'avec toi'], ['mnî7', 'mnî7a', 'bien (selon qui parle)']] } });

U.push({ id: 'hamra', lieu: 'Hamra', ville: 'Beyrouth', theme: 'Se présenter', but: 'Dire qui tu es, et survivre quand tu ne comprends pas',
lecons: [['Moi, toi, lui, elle', `
أنا|ana|moi, je
إسمي مايا|ismé Maya|je m'appelle Maya||f
شو إسمك؟|chou ismak ?|comment tu t'appelles ? (à un homme)
شو إسمِك؟|chou ismik ?|comment tu t'appelles ? (à une femme)
تشرّفنا|tcharrafna|enchanté(e)
أنا من فرنسا|ana min faransa|je viens de France|Pas de verbe « être » au présent.
من وين إنتَ؟|min wên inta ?|d'où viens-tu ? (à un homme)
هوّي لبناني|houwwé libnêné|il est libanais
هيّي لبنانية|hiyyé libnêniyyé|elle est libanaise`],
['Quand on ne comprend pas', `
بحكي فرنساوي|bi7ké frinsêwé|je parle français
بحكي شوي لبناني|bi7ké chwayy libnêné|je parle un peu libanais
عم بتعلّم لبناني|3am bit3allam libnêné|j'apprends le libanais
فهمت|fhimt|j'ai compris
ما فهمت|ma fhimt|je n'ai pas compris
شو يعني؟|chou ya3né ?|ça veut dire quoi ?
عيدها، عمول معروف|3îda, 3mol ma3rouf|répète, s'il te plaît (à un homme)|À une femme : 3îdiya, 3milé ma3rouf.
شوي شوي|chwayy chwayy|doucement
كيف منقول؟|kîf min2oul ?|comment on dit ?`],
['Ma vie en deux mots', `
شو بتشتغل؟|chou btichtighil ?|tu fais quoi dans la vie ? (à un homme)|À une femme : chou btichtighlé ?
أنا تلميذ|ana tilmîz|je suis étudiant||m
أنا تلميذة|ana tilmîzé|je suis étudiante||f
بشتغل ببنك|bichtighil bi bank|je travaille dans une banque
وين ساكن؟|wên sêkin ?|où habites-tu ? (à un homme)|À une femme : wên sêkné ?
ساكن بباريس|sêkin bi Barîz|j'habite à Paris (dit par un homme)||m
ساكنة ببيروت|sêkné bi Bayrout|j'habite à Beyrouth (dit par une femme)||f
أول مرّة بجي على لبنان|awwal marra bijé 3a libnên|c'est la première fois que je viens au Liban
قديش عمرك؟|2addêch 3omrak ?|quel âge as-tu ? (à un homme)`]],
dial: ['Dans un café de Hamra', `
f|Nour|مرحبا، أنا نور. إنت شو إسمك؟|mar7aba, ana Nour. inta chou ismak ?|Bonjour, moi c'est Nour. Et toi, tu t'appelles comment ?
m|Toma|إسمي توما. تشرّفنا|ismé Toma. tcharrafna.|Je m'appelle Thomas. Enchanté.
f|Nour|من وين إنت، توما؟|min wên inta, Toma ?|D'où viens-tu, Thomas ?
m|Toma|من فرنسا. عم بتعلّم لبناني|min faransa. 3am bit3allam libnêné.|De France. J'apprends le libanais.
f|Nour|برافو! بتحكي منيح!|brâvo ! bti7ké mnî7 !|Bravo ! Tu parles bien !
m|Toma|لأ، شوي بس. شو بتشتغلي؟|la2, chwayy bass. chou btichtighlé ?|Non, juste un peu. Tu fais quoi dans la vie ?
f|Nour|أنا تلميذة. ساكنة هون، بالحمرا|ana tilmîzé. sêkné hôn, bil 7amra.|Je suis étudiante. J'habite ici, à Hamra.`],
fiche: { t: 'Pas de verbe « être »', p: ['Au présent, on colle simplement les deux mots : « ana tilmîz », moi étudiant. « houwwé libnêné », lui libanais.', 'Les huit personnes du libanais. Il n\'y a pas de vouvoiement : inta suffit, même avec un inconnu.'],
 tab: [['Pronom', 'Sens'], ['ana', 'moi, je'], ['inta', 'toi (homme)'], ['inté', 'toi (femme)'], ['houwwé', 'lui, il'], ['hiyyé', 'elle'], ['ni7na', 'nous'], ['into', 'vous (plusieurs)'], ['hinné', 'eux, elles']] } });

U.push({ id: 'achrafieh', lieu: 'Achrafieh', ville: 'Beyrouth', theme: 'La famille', but: 'Présenter les tiens au déjeuner du dimanche',
lecons: [['Le premier cercle', `
عيلة|3aylé|une famille
إمّي|immé|ma mère
بيّي|bayyé|mon père
خيّي|khayyé|mon frère
إختي|ikhté|ma sœur
إبني|ibné|mon fils
بنتي|binté|ma fille
مرتي|marté|ma femme||m
جوزي|jôzé|mon mari||f`],
['Toute la tribu', `
تيتا|têta|mamie
جدّو|jiddo|papi
عمّو|3ammo|oncle (côté père)|Sert aussi à s'adresser poliment à un homme plus âgé.
خالو|khâlo|oncle (côté mère)
عمتو|3amto|tante (côté père)
خالتو|khâlto|tante (côté mère)
إبن عمّي|ibn 3ammé|mon cousin (côté père)
ولاد|wlêd|des enfants
رفيقي|rfî2é|mon ami|Au féminin : rfî2té, mon amie.`],
['Avoir et présenter', `
عندي خيّ وإخت|3andé khayy w ikht|j'ai un frère et une sœur|3andé = chez moi, donc : j'ai.
عندك ولاد؟|3andak wlêd ?|as-tu des enfants ? (à un homme)
ما عندي ولاد|ma 3andé wlêd|je n'ai pas d'enfants
قديش عمرو؟|2addêch 3omro ?|quel âge a-t-il ?
عمرا عشر سنين|3omra 3achr snîn|elle a dix ans
إختي أكبر منّي|ikhté akbar minné|ma sœur est plus âgée que moi
هيدا خيّي|hayda khayyé|c'est mon frère
هيدي إختي|haydé ikhté|c'est ma sœur
هودي ولادي|hôdé wlêdé|ce sont mes enfants`]],
dial: ['Le déjeuner du dimanche', `
f|Téta|أهلا وسهلا! تفضّل، فوت!|ahla w sahla ! tfaḍḍal, fout !|Bienvenue ! Je t'en prie, entre !
m|Sami|يسلمو تيتا. هيدي رفيقتي ليا|yislamo têta. haydé rfî2té Lêa.|Merci mamie. Voici mon amie Léa.
f|Téta|أهلا حبيبتي! عندك إخوة؟|ahla 7abîbté ! 3andik ikhwé ?|Bienvenue ma chérie ! Tu as des frères et sœurs ?
f|Léa|إيه، عندي خيّ واحد|ê, 3andé khayy wâ7ad.|Oui, j'ai un frère.
f|Téta|الله يخلّيلك ياه. جوعانين؟|alla ykhallîlik yêh. jou3ânîn ?|Que Dieu te le garde. Vous avez faim ?
m|Sami|كتير!|ktîr !|Très !`],
fiche: { t: 'Mon, ton, son', p: ['Le possesseur se colle à la fin du mot. Une seule série à apprendre : elle sert aussi avec 3and- (avoir), badd- (vouloir), ma3- (avec).'],
 tab: [['À qui ?', 'bêt, maison', '3and-, avoir'], ['à moi', 'bêté', '3andé'], ['à toi (homme)', 'bêtak', '3andak'], ['à toi (femme)', 'bêtik', '3andik'], ['à lui', 'bêto', '3ando'], ['à elle', 'bêta', '3anda'], ['à nous', 'bêtna', '3anna'], ['à vous', 'bêtkon', '3andkon'], ['à eux', 'bêton', '3andon']] } });

U.push({ id: 'zahle', lieu: 'Zahlé', ville: 'Békaa', theme: 'À table', but: 'Commander un mezzé et complimenter la cuisine',
lecons: [['Commander', `
بدّي|baddé|je veux, je voudrais
بدّي قهوة|baddé 2ahwé|je voudrais un café
قهوة بلا سكّر|2ahwé bala sikkar|un café sans sucre|Le café libanais se commande avec son sucre : bala sikkar, wasaṭ (moyen), 7ilwé (sucré).
مي|mayy|de l'eau
خبز|khibiz|du pain
شاي|chêy|du thé
أنا جوعان|ana jou3ân|j'ai faim (dit par un homme)||m
أنا جوعانة|ana jou3âné|j'ai faim (dit par une femme)||f
أنا عطشان|ana 3aṭchên|j'ai soif (dit par un homme)|Une femme dit : 3aṭchêné.|m`],
['Le mezzé', `
لحمة|la7mé|de la viande
دجاج|djêj|du poulet
سمك|samak|du poisson
جبنة|jibné|du fromage
لبنة|labné|de la labné
زيت وزعتر|zêt w za3tar|de l'huile et du zaatar
تبّولة|tabboulé|du taboulé|Surtout du persil, très peu de boulgour.
حمّص|7ommoṣ|du houmous
كبّة|kibbé|du kebbé
منقوشة|man2ouché|une man'ouché|La galette au zaatar du petit déjeuner.`],
['Bien manger', `
صحتين|ṣa7tên|bon appétit|Mot à mot : deux santés.
على قلبك|3a 2albak|merci (réponse à ṣa7tên, à un homme)|Mot à mot : sur ton cœur.
طيّب كتير|ṭayyib ktîr|c'est très bon
خلص، شبعت|khalaṣ, chbi3t|ça y est, je n'ai plus faim|À dire au moins trois fois pour être cru.
ما باكل لحمة|ma bêkol la7mé|je ne mange pas de viande
شو بتنصحني؟|chou btinṣa7né ?|qu'est-ce que tu me conseilles ? (à un homme)
الحساب، عمول معروف|l-7isêb, 3mol ma3rouf|l'addition, s'il te plaît
كاسك|kêsak|santé ! (à un homme)|Mot à mot : ton verre. À une femme : kêsik.
كمان شوي|kamên chwayy|encore un peu`]],
dial: ['Au bord du Berdawni', `
m|Serveur|أهلا وسهلا. شو بتحبّو تاكلو؟|ahla w sahla. chou bit7ibbo têklo ?|Bienvenue. Qu'aimeriez-vous manger ?
f|Rana|بدنا تبّولة وحمّص وكبّة|badna tabboulé w 7ommoṣ w kibbé.|On voudrait un taboulé, un houmous et du kebbé.
m|Serveur|وشو بتشربو؟|w chou btichrabo ?|Et qu'est-ce que vous buvez ?
f|Rana|مي، وكاس عرق|mayy, w kês 3ara2.|De l'eau, et un verre d'arak.
m|Serveur|تكرم عينك|tikram 3aynik.|Avec plaisir.
f|Rana|كلّو طيّب كتير! يسلمو إيديك|killo ṭayyib ktîr ! yislamo idêk.|Tout est très bon ! Bravo au chef.
m|Serveur|صحتين!|ṣa7tên !|Bon appétit !`],
fiche: { t: 'Dire non', p: ['Devant un verbe, et avec 3andé, baddé ou fî : ma. Devant tout le reste (adjectif, nom, lieu) : mich.'],
 tab: [['Oui', 'Non', ''], ['bêkol la7mé', 'ma bêkol la7mé', 'je (ne) mange (pas) de viande'], ['baddé', 'ma baddé', 'je (ne) veux (pas)'], ['fî khibiz', 'ma fî khibiz', 'il (n\')y a (pas) de pain'], ['jou3ân', 'mich jou3ân', '(pas) faim'], ['hôn', 'mich hôn', '(pas) ici']] } });

U.push({ id: 'saida', lieu: 'Saïda', ville: 'Sud', theme: 'Au souk', but: 'Compter, demander un prix, négocier avec le sourire',
lecons: [['De un à dix', `
واحد|wâ7ad|un
تنين|tnên|deux
تلاتة|tlêté|trois
أربعة|arb3a|quatre
خمسة|khamsé|cinq
ستّة|sitté|six
سبعة|sab3a|sept
تمانة|tmêné|huit
تسعة|tis3a|neuf
عشرة|3achra|dix`],
['Plus grand', `
حدعش|7da3ch|onze
طنعش|ṭna3ch|douze
خمسطعش|khamsṭa3ch|quinze
عشرين|3ichrîn|vingt
خمسة وعشرين|khamsé w 3ichrîn|vingt-cinq|On dit l'unité d'abord : cinq et vingt.
خمسين|khamsîn|cinquante
ميّة|miyyé|cent
ألف|alf|mille
نصّ|noṣṣ|demi`],
['Acheter', `
قديش هيدا؟|2addêch hayda ?|combien ça coûte ?
غالي كتير|ghâlé ktîr|c'est très cher
رخيص|rkhîṣ|bon marché
في أرخص؟|fî arkhaṣ ?|il y a moins cher ?
عطيني كيلو|3ṭîné kîlo|donne-moi un kilo
عشرة دولار|3achra dolâr|dix dollars|Beaucoup de prix s'affichent en dollars.
بدفع كاش أو كارت؟|bidfa3 kêch aw kart ?|je paye en espèces ou par carte ?
بس هيك|bass hêk|c'est tout
معك فراطة؟|ma3ak frâṭa ?|tu as de la monnaie ? (à un homme)`]],
dial: ['Un kilo de pommes', `
f|Lina|مرحبا عمّو. قديش كيلو التفّاح؟|mar7aba 3ammo. 2addêch kîlo t-tiffâ7 ?|Bonjour monsieur. Combien le kilo de pommes ?
m|Marchand|دولارين. بلدي، كتير طيّب!|dolârên. baladé, ktîr ṭayyib !|Deux dollars. Elles sont du pays, très bonnes !
f|Lina|غالي شوي. في أرخص؟|ghâlé chwayy. fî arkhaṣ ?|C'est un peu cher. Il y a moins cher ?
m|Marchand|كرمالك، دولار ونصّ|kirmêlik, dolâr w noṣṣ.|Pour toi, un dollar et demi.
f|Lina|ماشي. عطيني تنين كيلو|mêché. 3ṭîné tnên kîlo.|D'accord. Donne-moi deux kilos.
m|Marchand|تفضّلي. بدّك شي تاني؟|tfaḍḍalé. baddik chi têné ?|Voilà. Tu veux autre chose ?
f|Lina|لأ، بس هيك. يعطيك العافية|la2, bass hêk. ya3ṭîk l-3âfyé.|Non, c'est tout. Bon courage.`],
fiche: { t: 'Compter des choses', p: ['Pour deux, pas besoin de chiffre : on ajoute -ên au mot. De 3 à 10, le chiffre raccourcit et le nom passe au pluriel. À partir de 11, le nom revient au singulier.'],
 tab: [['Combien', 'Exemple', ''], ['1', 'yôm wâ7ad', 'un jour'], ['2', 'yômên', 'deux jours'], ['3 à 10', 'khams wlêd', 'cinq enfants'], ['11 et plus', '3ichrîn yôm', 'vingt jours']] } });

U.push({ id: 'jounieh', lieu: 'Jounieh', ville: 'Kesrouan', theme: 'En route', but: 'Demander ton chemin, prendre un service, subir les bouchons',
lecons: [['Par où ?', `
وين؟|wên ?|où ?
هون|hôn|ici
هونيك|hônîk|là-bas
عاليمين|3al yamîn|à droite
عالشمال|3ach chmêl|à gauche
دغري|dighré|tout droit
قريب|2arîb|près, proche
بعيد|b3îd|loin
حدّ|7add|à côté de`],
['Dans le service', `
سرفيس؟|servîs ?|service ? (taxi partagé)|On annonce sa destination et « servîs » par la fenêtre. Le chauffeur accepte, ou repart.
كيف بروح على جبيل؟|kîf brou7 3a jbêl ?|comment je vais à Jbeil ?
وقّف هون|wa22if hôn|arrête-toi ici (à un homme)
على مهلك|3ala mahlak|doucement, prends ton temps (à un homme)
في عجقة|fî 3aj2a|il y a des embouteillages
ناطرك|nâṭrak|je t'attends (un homme à un homme)|Une femme dit : nâṭirtak.|m
وصلت|wṣilt|je suis arrivé(e)
ضعت|ḍi3t|je me suis perdu(e)
أنا مستعجل|ana mista3jil|je suis pressé|Au féminin : mista3jlé.|m`],
['Les lieux', `
وين الحمّام؟|wên l-7ammêm ?|où sont les toilettes ?
البيت|l-bêt|la maison
البحر|l-ba7r|la mer
الجبل|l-jabal|la montagne
الضيعة|ḍ-ḍay3a|le village|Chaque Libanais a « sa » ḍay3a, même né à Beyrouth.
المطار|l-maṭâr|l'aéroport
الجامعة|l-jêm3a|l'université
الصيدلية|ṣ-ṣaydaliyyé|la pharmacie
السيارة|s-siyyâra|la voiture`]],
dial: ['Un service pour Jounieh', `
f|Sara|مرحبا. جونية، سرفيس؟|mar7aba. jouniyé, servîs ?|Bonjour. Jounieh, en service ?
m|Chauffeur|طلعي|ṭla3é.|Monte.
f|Sara|في عجقة اليوم؟|fî 3aj2a l-yôm ?|Il y a des bouchons aujourd'hui ?
m|Chauffeur|أوف! كلّ يوم في عجقة|ouf ! kill yôm fî 3aj2a.|Pff ! Il y a des bouchons tous les jours.
f|Sara|أنا مستعجلة شوي|ana mista3jlé chwayy.|Je suis un peu pressée.
m|Chauffeur|ما تعتلي همّ. خمس دقايق ومنوصل|ma ti3talé hamm. khams d2âyi2 w mnouṣal.|T'inquiète pas. Cinq minutes et on y est.
f|Sara|هون، عاليمين. وقّف هون|hôn, 3al yamîn. wa22if hôn.|Ici, à droite. Arrête-toi ici.
m|Chauffeur|الحمدلله عالسلامة|l-7amdilla 3as salêmé.|Te voilà bien arrivée.`],
fiche: { t: 'L\'article qui se transforme', p: ['« Le, la, les » se dit l-. Mais devant t, d, r, z, s, ch, n, ṣ, ḍ, ṭ, ẓ, le l disparaît et la consonne se double.', 'Collé aux petits mots : 3a + l- donne 3al (à, sur), bi + l- donne bil (dans).'],
 tab: [['Écrit', 'Prononcé', ''], ['l + bêt', 'l-bêt', 'la maison'], ['l + chams', 'ch-chams', 'le soleil'], ['3a + l + bêt', '3al bêt', 'à la maison'], ['3a + l + chighil', '3ach chighil', 'au travail'], ['bi + l + lêl', 'bil lêl', 'la nuit']] } });

U.push({ id: 'jbeil', lieu: 'Jbeil', ville: 'Byblos', theme: 'Le temps', but: 'Donner l\'heure et fixer un rendez-vous',
lecons: [['Aujourd\'hui, demain', `
اليوم|l-yôm|aujourd'hui
بكرا|bokra|demain
مبارح|mbêri7|hier
هلّق|halla2|maintenant
بعدين|ba3dên|après, plus tard
الصبح|ṣ-ṣobo7|le matin
بعد الضهر|ba3d ḍ-ḍohor|l'après-midi
المسا|l-masa|le soir
بالليل|bil lêl|la nuit`],
['La semaine', `
التنين|t-tanên|lundi
التلاتا|t-talêta|mardi
الأربعا|l-orb3a|mercredi
الخميس|l-khamîs|jeudi
الجمعة|l-jim3a|vendredi|Le même mot veut dire « la semaine ».
السبت|s-sabt|samedi
الأحد|l-a7ad|dimanche
الجمعة الجايي|l-jim3a l-jêyé|la semaine prochaine
كلّ يوم|kill yôm|tous les jours`],
['L\'heure', `
قديش الساعة؟|2addêch s-sê3a ?|quelle heure est-il ?
الساعة تلاتة|s-sê3a tlêté|il est trois heures
تلاتة ونصّ|tlêté w noṣṣ|trois heures et demie
سبعة وربع|sab3a w rib3|sept heures et quart
خمسة إلّا ربع|khamsé illa rib3|cinq heures moins le quart
إيمتى؟|aymta ?|quand ?
تأخّرت|t2akhkhart|je suis en retard
بكّير|bakkîr|tôt
دقيقة|d2î2a|une minute, un instant`]],
dial: ['Une soirée à Jbeil', `
f|Maya|شو عامل بكرا المسا؟|chou 3âmil bokra l-masa ?|Tu fais quoi demain soir ?
m|Karim|ولا شي. ليش؟|wala chi. lêch ?|Rien. Pourquoi ?
f|Maya|في حفلة بجبيل. بتجي؟|fî 7aflé bi jbêl. btijé ?|Il y a une fête à Jbeil. Tu viens ?
m|Karim|أكيد! أيّا ساعة؟|akîd ! ayya sê3a ?|Bien sûr ! À quelle heure ?
f|Maya|الساعة تسعة. ما تتأخّر!|s-sê3a tis3a. ma tit2akhkhar !|À neuf heures. Ne sois pas en retard !
m|Karim|أنا دايماً عالوقت!|ana dêyman 3al wa2t !|Moi, je suis toujours à l'heure !
f|Maya|إيه، عالوقت اللبناني!|ê, 3al wa2t l-libnêné !|Oui, à l'heure libanaise !`],
fiche: { t: 'Il y a, il y avait', p: ['fî veut dire « il y a ». Un seul mot à changer pour voyager dans le temps.'],
 tab: [['', '', ''], ['fî 7aflé', 'il y a une fête', ''], ['ma fî 7aflé', 'il n\'y a pas de fête', ''], ['kên fî 7aflé', 'il y avait une fête', ''], ['ra7 ykoun fî 7aflé', 'il y aura une fête', '']] } });

U.push({ id: 'batroun', lieu: 'Batroun', ville: 'Nord', theme: 'Le quotidien', but: 'Raconter tes journées et ce que tu aimes',
lecons: [['Ma journée', `
بفيق بكّير|bfî2 bakkîr|je me réveille tôt
بشرب قهوة|bichrab 2ahwé|je bois du café
بروح عالشغل|brou7 3ach chighil|je vais au travail
بشتغل كلّ يوم|bichtighil kill yôm|je travaille tous les jours
برجع عالبيت|birja3 3al bêt|je rentre à la maison
باكل برّا|bêkol barra|je mange dehors
بتفرّج عالتلفزيون|bitfarraj 3at tilfizyôn|je regarde la télé
بنام مأخّر|bnêm m2akhkhar|je me couche tard`],
['Ce que j\'aime', `
بحبّ|b7ibb|j'aime
بحبّ البحر كتير|b7ibb l-ba7r ktîr|j'aime beaucoup la mer
ما بحبّ العجقة|ma b7ibb l-3aj2a|je n'aime pas la foule
شو بتحبّ تعمل؟|chou bit7ibb ta3mol ?|qu'est-ce que tu aimes faire ? (à un homme)
بسبح بالصيف|bisba7 biṣ ṣêf|je nage en été
بسمع موسيقى|bisma3 mousî2a|j'écoute de la musique
بقرا كتب|bi2ra kitob|je lis des livres
بلعب فوتبول|bil3ab foutbôl|je joue au foot`],
['Savoir, pouvoir, devoir', `
بعرف|ba3rif|je sais
ما بعرف|ma ba3rif|je ne sais pas
فيني فوت؟|fîné fout ?|je peux entrer ?
فيك تساعدني؟|fîk tsê3idné ?|tu peux m'aider ? (à un homme)
ما فيني|ma fîné|je ne peux pas
لازم روح|lêzim rou7|je dois y aller
ما بفهم|ma bifham|je ne comprends pas
بتحكي إنكليزي؟|bti7ké inglîzé ?|tu parles anglais ?`]],
dial: ['Sur la plage de Batroun', `
m|Jad|بتجي كتير لهون؟|btijé ktîr la hôn ?|Tu viens souvent ici ?
f|Yara|إيه، كلّ سبت. بحبّ البترون|ê, kill sabt. b7ibb l-batroun.|Oui, tous les samedis. J'aime Batroun.
m|Jad|وشو بتعملي هون؟|w chou bta3mlé hôn ?|Et qu'est-ce que tu fais ici ?
f|Yara|بسبح، بقرا، وبشرب ليموناضة|bisba7, bi2ra, w bichrab laymounâḍa.|Je nage, je lis, et je bois de la limonade.
m|Jad|أنا ما بعرف إسبح|ana ma ba3rif isba7.|Moi, je ne sais pas nager.
f|Yara|عنجدّ؟ فيني علّمك!|3anjad ? fîné 3allmak !|Sérieux ? Je peux t'apprendre !
m|Jad|يلا، بس شوي شوي!|yalla, bass chwayy chwayy !|Allez, mais doucement !`],
fiche: { t: 'Le présent et son b-', p: ['Le présent commence par b- : bichrab, je bois. Pour « nous », c\'est m- : mnichrab.', 'Après un autre verbe (baddé, fîné, lêzim, b7ibb), le b- tombe : baddé ichrab, je veux boire.'],
 tab: [['Habitude', 'Après un autre verbe', ''], ['bichrab', 'baddé ichrab', 'je bois, je veux boire'], ['btichrab', 'baddak tichrab', 'tu bois, tu veux boire'], ['byichrab', 'baddo yichrab', 'il boit, il veut boire'], ['mnichrab', 'badna nichrab', 'on boit, on veut boire']] } });

U.push({ id: 'baalbek', lieu: 'Baalbek', ville: 'Békaa', theme: 'Raconter', but: 'Parler d\'hier, de tes voyages et de tes souvenirs',
lecons: [['Ce que j\'ai fait', `
رحت على بعلبك|ri7t 3a ba3albak|je suis allé(e) à Baalbek
شفت القلعة|chift l-2al3a|j'ai vu la citadelle
أكلت كتير|akalt ktîr|j'ai beaucoup mangé
شربت عرق|chribt 3ara2|j'ai bu de l'arak
حكيت مع الناس|7kît ma3 n-nês|j'ai parlé avec les gens
نمت منيح|nimt mnî7|j'ai bien dormi
جيت مبارح|jît mbêri7|je suis venu(e) hier
نسيت|nsît|j'ai oublié`],
['Poser des questions', `
شو عملت مبارح؟|chou 3milt mbêri7 ?|qu'as-tu fait hier ? (à un homme)
شو عملتي مبارح؟|chou 3milté mbêri7 ?|qu'as-tu fait hier ? (à une femme)
وين رحتو؟|wên ri7to ?|où êtes-vous allés ?
كيف كانت السهرة؟|kîf kênit s-sahra ?|comment était la soirée ?
كانت كتير حلوة|kênit ktîr 7ilwé|elle était très bien
كان في عالم كتير|kên fî 3âlam ktîr|il y avait beaucoup de monde
ما رحت|ma ri7t|je n'y suis pas allé(e)
وبعدين؟|w ba3dên ?|et ensuite ?`],
['Les souvenirs', `
من زمان|min zamên|il y a longtemps
السنة الماضية|s-siné l-mâḍyé|l'année dernière
من يومين|min yômên|il y a deux jours
كنت زغير|kint zghîr|j'étais petit||m
كنت زغيرة|kint zghîré|j'étais petite||f
بس وصلت|bass wṣilt|quand je suis arrivé(e)|bass veut dire « mais », « seulement » ou « quand ».
اشتقت لبيروت|chta2t la Bayrout|Beyrouth me manque
بتتذكّر؟|btitzakkar ?|tu te souviens ? (à un homme)`]],
dial: ['Retour de Baalbek', `
f|Nour|وين كنت مبارح؟|wên kint mbêri7 ?|Tu étais où hier ?
m|Sami|رحت على بعلبك مع رفقاتي|ri7t 3a ba3albak ma3 rif2âté.|Je suis allé à Baalbek avec mes amis.
f|Nour|نيّالك! شو شفتو؟|niyyêlak ! chou chifto ?|La chance ! Vous avez vu quoi ?
m|Sami|شفنا الهياكل، وبعدين أكلنا صفيحة|chifna l-hayêkil, w ba3dên akalna ṣfî7a.|On a vu les temples, et puis on a mangé des sfiha.
f|Nour|كانت طيّبة؟|kênit ṭayybé ?|C'était bon ?
m|Sami|بتجنّن! أكلت عشرة!|bitjannin ! akalt 3achra !|À tomber ! J'en ai mangé dix !
f|Nour|عشرة؟ صحتين على قلبك!|3achra ? ṣa7tên 3a 2albak !|Dix ? Grand bien te fasse !`],
fiche: { t: 'Le passé', p: ['Au passé, la personne se lit à la fin du verbe. La forme de base est « il » : pas d\'infinitif en libanais, le dictionnaire donne « il a bu ».'],
 tab: [['', 'boire', 'fin'], ['ana', 'chribt', '-t'], ['inta', 'chribt', '-t'], ['inté', 'chribté', '-té'], ['houwwé', 'chirib', 'rien'], ['hiyyé', 'chirbit', '-it'], ['ni7na', 'chribna', '-na'], ['into', 'chribto', '-to'], ['hinné', 'chirbo', '-o']] } });

U.push({ id: 'sour', lieu: 'Sour', ville: 'Tyr', theme: 'Les projets', but: 'Inviter, proposer, dire ce que tu vas faire',
lecons: [['Demain', `
رح سافر بكرا|ra7 sêfir bokra|je vais voyager demain
رح نروح عالبحر|ra7 nrou7 3al ba7r|on va aller à la mer
شو رح تعمل؟|chou ra7 ta3mol ?|qu'est-ce que tu vas faire ? (à un homme)
رح يشتّي|ra7 ychatté|il va pleuvoir
بدّي إتعلّم|baddé it3allam|je veux apprendre
بدّك تجي معي؟|baddak tijé ma3é ?|tu veux venir avec moi ? (à un homme)
بدنا ناكل|badna nêkol|on veut manger
إن شا الله|nchalla|j'espère, si tout va bien|Mot à mot : si Dieu le veut. Peut aussi vouloir dire « n'y compte pas trop ».`],
['Inviter', `
شو رأيك؟|chou ra2yak ?|qu'en penses-tu ? (à un homme)
منلتقى بكرا|mnilta2a bokra|on se retrouve demain
عندك وقت؟|3andak wa2t ?|tu as le temps ? (à un homme)
عازمك عالعشا|3âzmak 3al 3acha|je t'invite à dîner (un homme à un homme)|Une femme dit : 3âzimtak.|m
تعا لعنّا|ta3a la 3anna|viens chez nous (à un homme)
بكرا ما فيني|bokra ma fîné|demain je ne peux pas
غير مرّة|ghêr marra|une autre fois
أكيد|akîd|bien sûr`],
['En ce moment, peut-être', `
عم باكل|3am bêkol|je suis en train de manger
شو عم تعمل؟|chou 3am ta3mol ?|qu'est-ce que tu fais, là ? (à un homme)
عم فتّش على بيت|3am fattich 3a bêt|je cherche un logement
يمكن|yimkin|peut-être
إذا الطقس حلو، منطلع عالجبل|iza ṭ-ṭa2s 7ilo, mniṭla3 3al jabal|s'il fait beau, on monte à la montagne
لمّا بوصل، بدقّلك|lamma bouṣal, bdi22illak|quand j'arrive, je t'appelle (à un homme)
خلّينا نروح|khallîna nrou7|allons-y
ما بعرف بعد|ma ba3rif ba3d|je ne sais pas encore`]],
dial: ['Un week-end à Sour', `
m|Rami|شو رح تعملي بالويك إند؟|chou ra7 ta3mlé bil wîkend ?|Tu vas faire quoi ce week-end ?
f|Dana|ما بعرف بعد. ليش؟|ma ba3rif ba3d. lêch ?|Je ne sais pas encore. Pourquoi ?
m|Rami|رح نروح على صور. بدّك تجي معنا؟|ra7 nrou7 3a ṣour. baddik tijé ma3na ?|On va à Sour. Tu veux venir avec nous ?
f|Dana|فكرة حلوة! شو في هونيك؟|fikra 7ilwé ! chou fî hônîk ?|Bonne idée ! Il y a quoi, là-bas ?
m|Rami|سمك، وبحر، وشمس|samak, w ba7r, w chams.|Du poisson, la mer et du soleil.
f|Dana|تمام. أيّا ساعة منمشي؟|tamêm. ayya sê3a mnimché ?|Parfait. On part à quelle heure ?
m|Rami|الساعة تمانة. رح دقّلك الصبح|s-sê3a tmêné. ra7 di22illik ṣ-ṣobo7.|À huit heures. Je t'appelle le matin.`],
fiche: { t: 'Un petit mot devant, un autre temps', p: ['Tout se joue devant le verbe. Après ra7, baddé et lêzim, il perd son b-.'],
 tab: [['Mot', 'Exemple', ''], ['(rien)', 'bêkol', 'je mange (en général)'], ['3am', '3am bêkol', 'je suis en train de manger'], ['ra7', 'ra7 êkol', 'je vais manger'], ['baddé', 'baddé êkol', 'je veux manger'], ['lêzim', 'lêzim êkol', 'je dois manger']] } });

U.push({ id: 'trablos', lieu: 'Tripoli', ville: 'Trablos', theme: 'Humeurs et avis', but: 'Dire ce que tu ressens et donner ton avis',
lecons: [['Comment je me sens', `
مبسوط|mabsouṭ|content||m
مبسوطة|mabsouṭa|contente||f
زعلان|za3lên|triste, fâché|Au féminin : za3lêné.
تعبان|ta3bên|fatigué|Au féminin : ta3bêné.
معصّب|m3aṣṣab|énervé
خايف|khâyif|j'ai peur (dit par un homme)||m
بردان|bardên|j'ai froid (dit par un homme)||m
مريض|marîḍ|malade`],
['Donner son avis', `
حلو|7ilo|beau, joli, sucré|Au féminin : 7ilwé.
بيجنّن|bijannin|magnifique, à tomber|Mot à mot : ça rend fou.
بشع|bichi3|moche
مهضوم|mahḍoum|drôle et attachant|Mot à mot : bien digéré. Le compliment libanais par excellence.
مش معقول|mich ma32oul|incroyable
عنجدّ؟|3anjad ?|sérieux ?
معك حقّ|ma3ak 7a22|tu as raison (à un homme)
مش ضروري|mich ḍarouré|pas la peine`],
['Prendre soin', `
شو بك؟|chou bak ?|qu'est-ce que tu as ? (à un homme)|À une femme : chou bik ?
ما في شي|ma fî chi|il n'y a rien
راسي عم يوجعني|râsé 3am youja3né|j'ai mal à la tête
اشتقتلك|chta2tillak|tu m'as manqué (à un homme)|À une femme : chta2tillik.
بحبّك|b7ibbak|je t'aime (à un homme)
بحبِّك|b7ibbik|je t'aime (à une femme)
ما تزعل|ma tiz3al|ne te fâche pas (à un homme)
معليه|ma3lê|ce n'est pas grave|On entend aussi ma3lêch.`]],
dial: ['Le remède de Tripoli', `
f|Lara|شو بك زياد؟ زعلان؟|chou bak ziyêd ? za3lên ?|Qu'est-ce que tu as, Ziad ? Tu es triste ?
m|Ziad|لأ، تعبان شوي. ما نمت منيح|la2, ta3bên chwayy. ma nimt mnî7.|Non, un peu fatigué. Je n'ai pas bien dormi.
f|Lara|يا حرام! تعا ناكل حلو|ya 7arâm ! ta3a nêkol 7ilo.|Le pauvre ! Viens, on va manger une douceur.
m|Ziad|حلاوة الجبن؟|7alêwit l-jibn ?|De la halawet el-jibn ?
f|Lara|أكيد! بطرابلس بتجنّن|akîd ! bi ṭrâblos bitjannin.|Évidemment ! À Tripoli, elle est à tomber.
m|Ziad|معك حقّ. هلّق صرت مبسوط!|ma3ik 7a22. halla2 ṣirt mabsouṭ !|Tu as raison. Là, je suis content !`],
fiche: { t: 'Accorder un adjectif', p: ['L\'adjectif suit le nom. Au féminin on ajoute -é, ou -a après un son de gorge ou une emphatique (7, 3, kh, gh, 2, r, ṣ, ṭ, ḍ). Au pluriel : -în.'],
 tab: [['Lui', 'Elle', 'Eux'], ['mabsouṭ', 'mabsouṭa', 'mabsouṭîn'], ['ta3bên', 'ta3bêné', 'ta3bênîn'], ['jou3ân', 'jou3âné', 'jou3ânîn'], ['mnî7', 'mnî7a', 'mnê7'], ['7ilo', '7ilwé', '7ilwîn']] } });

U.push({ id: 'arz', lieu: 'Les Cèdres', ville: 'Bcharré', theme: 'Parler comme là-bas', but: 'Les formules que les Libanais ont pour chaque moment de la vie',
lecons: [['Une formule pour tout', `
يعطيك العافية|ya3ṭîk l-3âfyé|bon courage, merci pour ton travail|Se dit à toute personne en train de travailler.
الله يعافيك|alla y3afîk|(réponse à ya3ṭîk l-3âfyé)
الحمدلله عالسلامة|l-7amdilla 3as salêmé|content que tu sois bien arrivé|Aussi après une maladie.
الله يسلّمك|alla ysallmak|(réponse à l-7amdilla 3as salêmé, à un homme)
نعيماً|na3îman|(à qui sort de la douche ou de chez le coiffeur)
مبروك|mabrouk|félicitations
سلامتك|salêmtak|bon rétablissement (à un homme)
كلّ سنة وإنت سالم|kill siné w inta sêlim|bonne fête, joyeux anniversaire (à un homme)`],
['Les mots tendres', `
تقبرني|to2borné|mon trésor (à un homme)|Mot à mot : enterre-moi, que je n'aie pas à vivre sans toi. À une femme : to2brîné.
يا حبيبي|ya 7abîbé|mon chéri|Se dit aussi à un ami, un client, un inconnu.
يا روحي|ya rou7é|mon âme
على راسي|3a râsé|avec grand plaisir|Mot à mot : sur ma tête.
ولو|walaw|mais voyons, je t'en prie
دخلك|dakhlak|dis-moi, s'il te plaît (à un homme)
يا حرام|ya 7arâm|le pauvre, la pauvre
يا عيني|ya 3ayné|oh, magnifique !|Mot à mot : ô mon œil.`],
['Avec du caractère', `
خلص|khalaṣ|ça suffit, c'est fini
يلا|yalla|allez !
طوّل بالك|ṭawwil bêlak|patience, calme-toi (à un homme)|Mot à mot : allonge ton esprit.
على كلّ حال|3a kill 7âl|en tout cas
شو هالحكي؟|chou hal 7aké ?|qu'est-ce que tu racontes ?
يخرب بيتك|yikhrib bêtak|sacré toi ! (à un homme)|Mot à mot : que ta maison s'écroule. Entre proches seulement.
بشوفك على خير|bchoufak 3a khêr|à la prochaine (à un homme)
كلّ عام وإنتو بخير|kill 3âm w into bi khêr|bonnes fêtes à vous`]],
dial: ['Un café sous les cèdres', `
m|Abou Élias|الحمدلله عالسلامة! كيف كانت الطريق؟|l-7amdilla 3as salêmé ! kîf kênit ṭ-ṭarî2 ?|Te voilà bien arrivée ! Comment était la route ?
f|Maya|الله يسلّمك عمّو. كلّا تلج، بتجنّن!|alla ysallmak 3ammo. killa talj, bitjannin !|Merci, monsieur. Toute enneigée, magnifique !
m|Abou Élias|تفضّلي، شربي قهوة|tfaḍḍalé, chrabé 2ahwé.|Je t'en prie, bois un café.
f|Maya|يسلمو إيديك. شو هالمنظر!|yislamo idêk. chou hal manẓar !|Merci beaucoup. Quelle vue !
m|Abou Élias|هيدا الأرز. عمرو ألف سنة وأكتر|hayda l-arz. 3omro alf siné w aktar.|Ce sont les cèdres. Ils ont plus de mille ans.
f|Maya|بدّي إرجع كلّ سنة|baddé irja3 kill siné.|Je veux revenir chaque année.
m|Abou Élias|على راسي! البيت بيتِك|3a râsé ! l-bêt bêtik.|Avec grand plaisir ! Tu es ici chez toi.`],
fiche: { t: 'Le libanais mélange, et c\'est normal', p: ['« Hi, kîfak, ça va ? » n\'est pas une blague : le français et l\'anglais font partie du parler quotidien. Si un mot te manque, dis-le en français, on te comprendra souvent.', 'Autre surprise : un grand-père appelle son petit-fils « jiddo », une mère son enfant « mama ». On nomme l\'autre par le lien qui vous unit.'],
 tab: [['Emprunt', 'Sens'], ['mersi ktîr', 'merci beaucoup'], ['bonjour, bonjourên !', 'bonjour, et deux fois bonjour'], ['sorry, ma 2aṣdé', 'désolé, je n\'ai pas fait exprès'], ['ok, tamêm', 'd\'accord, parfait']] } });

// Lexique hors parcours
const L = [
['Mots-outils', `
و|w|et
أو|aw|ou
بس|bass|mais, seulement
لأنّو|la2anno|parce que
مع|ma3|avec
بلا|bala|sans
كمان|kamên|aussi
كتير|ktîr|beaucoup, très
شوي|chwayy|un peu
هيك|hêk|comme ça
يعني|ya3né|c'est-à-dire, genre
شو|chou|quoi, que
مين|mîn|qui
كيف|kîf|comment
ليش|lêch|pourquoi
قبل|2abl|avant
فوق|fô2|au-dessus, en haut
تحت|ta7t|en dessous, en bas
جوّا|jouwwa|dedans
برّا|barra|dehors`],
['Contraires', `
كبير|kbîr|grand
زغير|zghîr|petit
جديد|jdîd|neuf
قديم|2adîm|ancien
سهل|sahl|facile
صعب|ṣa3b|difficile
قوي|2awé|fort
ضعيف|ḍ3îf|faible, maigre
فاضي|fâḍé|vide, libre
مليان|malyên|plein
نضيف|nḍîf|propre
وسخ|wisikh|sale`],
['Fruits et légumes', `
تفّاح|tiffâ7|des pommes
موز|môz|des bananes
ليمون|laymoun|des oranges|Faux ami : au Liban, laymoun veut dire orange.
حامض|7âmoḍ|du citron|Aussi : acide.
عنب|3inab|du raisin
بطّيخ|baṭṭîkh|de la pastèque
بندورة|banadoura|des tomates
خيار|khyâr|des concombres
باتنجان|batinjên|des aubergines
بطاطا|baṭâṭa|des pommes de terre
بصل|baṣal|des oignons
توم|toum|de l'ail
زيتون|zaytoun|des olives`],
['La maison', `
أوضة|ouḍa|une chambre, une pièce
مطبخ|maṭbakh|une cuisine
باب|bêb|une porte
شبّاك|chibbêk|une fenêtre
طاولة|ṭâwlé|une table
كرسي|kirsé|une chaise
تخت|takht|un lit
مفتاح|miftâ7|une clé
كهربا|kahraba|l'électricité
موتور|motêr|un générateur|Il prend le relais pendant les coupures de courant.`],
['Le corps', `
راس|râs|la tête
عين|3ên|un œil
إيد|îd|une main
إجر|ijir|un pied, une jambe
تمّ|timm|la bouche
منخار|minkhâr|le nez
دينة|dayné|une oreille
شعر|cha3r|les cheveux
بطن|baṭn|le ventre
ضهر|ḍahr|le dos`],
['Couleurs', `
أحمر|a7mar|rouge|Au féminin : 7amra, comme le quartier de Hamra.
أزرق|azra2|bleu
أخضر|akhḍar|vert
أصفر|aṣfar|jaune
أبيض|abyaḍ|blanc
أسود|aswad|noir
زهري|zahré|rose`],
['Vêtements', `
تياب|tyêb|des vêtements
قميص|2amîṣ|une chemise
بنطلون|banṭalôn|un pantalon
فستان|fistên|une robe
صبّاط|ṣobbâṭ|des chaussures
كبّوت|kabbout|un manteau
شنطة|chanṭa|un sac`],
['Nature et météo', `
شمس|chams|le soleil
شتي|chité|la pluie, l'hiver
تلج|talj|la neige
هوا|hawa|le vent, l'air
غيم|ghêm|des nuages
شوب|chôb|la chaleur
برد|bard|le froid
أرز|arz|un cèdre
نهر|nahr|un fleuve
قمر|2amar|la lune|Se dit aussi de quelqu'un de très beau.`],
['En cas de pépin', `
ساعدني|sê3idné|aide-moi (à un homme)
بدّي حكيم|baddé 7akîm|je veux voir un médecin
بدّي إسعاف|baddé is3âf|j'ai besoin d'une ambulance|Croix-Rouge libanaise : 140.
عم يوجعني هون|3am youja3né hôn|j'ai mal ici
عندي حساسية|3andé 7asêsiyyé|je suis allergique
ضيّعت الباسبور|ḍayya3t l-paspôr|j'ai perdu mon passeport
تلفوني ما عم يشتغل|talifôné ma 3am yichtighil|mon téléphone ne marche pas
انقطعت الكهربا|n2aṭa3it l-kahraba|le courant est coupé
وين السفارة الفرنسية؟|wên s-safâra l-fransiyyé ?|où est l'ambassade de France ?`]];

// Verbes : 8 personnes, arabe et transcription. Le subjonctif est dérivé du présent.
const V = [
['aller', 'rou7', 'بروح بتروح بتروحي بيروح بتروح منروح بتروحو بيروحو', 'brou7 bitrou7 bitrou7é biyrou7 bitrou7 minrou7 bitrou7o biyrou7o', 'رحت رحت رحتي راح راحت رحنا رحتو راحو', 'ri7t ri7t ri7té râ7 râ7it ri7na ri7to râ7o', 'rou7 ! rou7é ! rou7o !'],
['venir', 'ija', 'بجي بتجي بتجي بيجي بتجي منجي بتجو بيجو', 'bijé btijé btijé byijé btijé mnijé btijo byijo', 'جيت جيت جيتي إجا إجت جينا جيتو إجو', 'jît jît jîté ija ijit jîna jîto ijo', 'ta3a ! ta3é ! ta3o !'],
['faire', '3imil', 'بعمل بتعمل بتعملي بيعمل بتعمل منعمل بتعملو بيعملو', 'ba3mol bta3mol bta3mlé bya3mol bta3mol mna3mol bta3mlo bya3mlo', 'عملت عملت عملتي عمل عملت عملنا عملتو عملو', '3milt 3milt 3milté 3imil 3imlit 3milna 3milto 3imlo', '3mol ! 3milé ! 3milo !'],
['dire', '2âl', 'بقول بتقول بتقولي بيقول بتقول منقول بتقولو بيقولو', 'b2oul bit2oul bit2oulé biy2oul bit2oul min2oul bit2oulo biy2oulo', 'قلت قلت قلتي قال قالت قلنا قلتو قالو', '2ilt 2ilt 2ilté 2âl 2âlit 2ilna 2ilto 2âlo', '2oul ! 2oulé ! 2oulo !'],
['manger', 'akal', 'باكل بتاكل بتاكلي بياكل بتاكل مناكل بتاكلو بياكلو', 'bêkol btêkol btêklé byêkol btêkol mnêkol btêklo byêklo', 'أكلت أكلت أكلتي أكل أكلت أكلنا أكلتو أكلو', 'akalt akalt akalté akal aklit akalna akalto aklo', 'kôl ! kilé ! kilo !'],
['boire', 'chirib', 'بشرب بتشرب بتشربي بيشرب بتشرب منشرب بتشربو بيشربو', 'bichrab btichrab btichrabé byichrab btichrab mnichrab btichrabo byichrabo', 'شربت شربت شربتي شرب شربت شربنا شربتو شربو', 'chribt chribt chribté chirib chirbit chribna chribto chirbo', 'chrâb ! chrabé ! chrabo !'],
['voir', 'chêf', 'بشوف بتشوف بتشوفي بيشوف بتشوف منشوف بتشوفو بيشوفو', 'bchouf bitchouf bitchoufé biychouf bitchouf minchouf bitchoufo biychoufo', 'شفت شفت شفتي شاف شافت شفنا شفتو شافو', 'chift chift chifté chêf chêfit chifna chifto chêfo', 'chouf ! choufé ! choufo !'],
['savoir', '3irif', 'بعرف بتعرف بتعرفي بيعرف بتعرف منعرف بتعرفو بيعرفو', 'ba3rif bta3rif bta3rfé bya3rif bta3rif mna3rif bta3rfo bya3rfo', 'عرفت عرفت عرفتي عرف عرفت عرفنا عرفتو عرفو', '3rift 3rift 3rifté 3irif 3irfit 3rifna 3rifto 3irfo', '3râf ! 3rafé ! 3rafo !'],
['aimer', '7abb', 'بحبّ بتحبّ بتحبّي بيحبّ بتحبّ منحبّ بتحبّو بيحبّو', 'b7ibb bit7ibb bit7ibbé biy7ibb bit7ibb min7ibb bit7ibbo biy7ibbo', 'حبّيت حبّيت حبّيتي حبّ حبّت حبّينا حبّيتو حبّو', '7abbêt 7abbêt 7abbêté 7abb 7abbit 7abbêna 7abbêto 7abbo', ''],
['parler', '7iké', 'بحكي بتحكي بتحكي بيحكي بتحكي منحكي بتحكو بيحكو', 'bi7ké bti7ké bti7ké byi7ké bti7ké mni7ké bti7ko byi7ko', 'حكيت حكيت حكيتي حكي حكيت حكينا حكيتو حكيو', '7kît 7kît 7kîté 7iké 7ikyit 7kîna 7kîto 7ikyo', '7kî ! 7kî ! 7ko !'],
['dormir', 'nêm', 'بنام بتنام بتنامي بينام بتنام مننام بتنامو بينامو', 'bnêm bitnêm bitnêmé biynêm bitnêm minnêm bitnêmo biynêmo', 'نمت نمت نمتي نام نامت نمنا نمتو نامو', 'nimt nimt nimté nêm nêmit nimna nimto nêmo', 'nêm ! nêmé ! nêmo !'],
['travailler', 'chtaghal', 'بشتغل بتشتغل بتشتغلي بيشتغل بتشتغل منشتغل بتشتغلو بيشتغلو', 'bichtighil btichtighil btichtighlé byichtighil btichtighil mnichtighil btichtighlo byichtighlo', 'اشتغلت اشتغلت اشتغلتي اشتغل اشتغلت اشتغلنا اشتغلتو اشتغلو', 'chtaghalt chtaghalt chtaghalté chtaghal chtaghalit chtaghalna chtaghalto chtaghalo', 'chtighil ! chtighlé ! chtighlo !'],
['comprendre', 'fihim', 'بفهم بتفهم بتفهمي بيفهم بتفهم منفهم بتفهمو بيفهمو', 'bifham btifham btifhamé byifham btifham mnifham btifhamo byifhamo', 'فهمت فهمت فهمتي فهم فهمت فهمنا فهمتو فهمو', 'fhimt fhimt fhimté fihim fihmit fhimna fhimto fihmo', ''],
['donner', '3aṭa', 'بعطي بتعطي بتعطي بيعطي بتعطي منعطي بتعطو بيعطو', 'ba3ṭé bta3ṭé bta3ṭé bya3ṭé bta3ṭé mna3ṭé bta3ṭo bya3ṭo', 'عطيت عطيت عطيتي عطى عطت عطينا عطيتو عطو', '3aṭêt 3aṭêt 3aṭêté 3aṭa 3aṭit 3aṭêna 3aṭêto 3aṭo', '3ṭî ! 3ṭî ! 3ṭo !']];
// Pas de vrais verbes, mais ils se conjuguent : un seul tableau
const P = [
['être (au passé)', 'kên', 'كنت كنت كنتي كان كانت كنّا كنتو كانو', 'kint kint kinté kên kênit kinna kinto kêno', 'Au présent, on ne dit rien : ana hôn, je suis ici.'],
['vouloir', 'badd-', 'بدّي بدّك بدّك بدّو بدّا بدنا بدكن بدّن', 'baddé baddak baddik baddo badda badna badkon baddon', 'Suivi d\'un verbe sans b- : baddé rou7, je veux partir.'],
['avoir', '3and-', 'عندي عندك عندك عندو عندا عنّا عندكن عندن', '3andé 3andak 3andik 3ando 3anda 3anna 3andkon 3andon', 'Mot à mot : chez moi, chez toi… Au passé : kên 3andé, j\'avais.'],
['pouvoir', 'fî-', 'فيني فيك فيكي فيه فيا فينا فيكن فيون', 'fîné fîk fîké fî fiya fîna fîkon fiyon', 'Suivi d\'un verbe sans b- : fîk tijé ?, tu peux venir ?'],
['avec', 'ma3-', 'معي معك معك معو معا معنا معكن معن', 'ma3é ma3ak ma3ik ma3o ma3a ma3na ma3kon ma3on', 'Aussi pour ce qu\'on a sur soi : ma3é maṣâré, j\'ai de l\'argent sur moi.']];

// Sons : consigne, exemples (arabe|tr|fr), paires à distinguer
const S = [
{ k: '7', ar: 'ح', t: 'Le souffle chaud', d: 'Comme pour embuer une vitre, avec la gorge serrée. Pas de vibration, juste de l\'air.', ex: 'حبيبي|7abîbé|mon chéri;بحر|ba7r|mer;منيح|mnî7|bien', p: [['حال|7âl|état', 'خال|khâl|oncle'], ['فحم|fa7m|charbon', 'فهم|fahm|compréhension']] },
{ k: '3', ar: 'ع', t: 'La gorge qui se serre', d: 'Dis « a » en serrant le fond de la gorge, comme chez le médecin. Le son est voisé et un peu étranglé. C\'est le plus dur : laisse-toi des semaines.', ex: 'عين|3ên|œil;عربي|3arabé|arabe;مع|ma3|avec', p: [['عالي|3âlé|haut', 'غالي|ghâlé|cher'], ['عالي|3âlé|haut', 'خالي|khâlé|mon oncle']] },
{ k: 'gh', ar: 'غ', t: 'Ton r français', d: 'Tu l\'as déjà : c\'est le r de « Paris ». En libanais, ce son s\'écrit gh.', ex: 'غالي|ghâlé|cher;غيم|ghêm|nuages;شغل|chighil|travail', p: [['غالي|ghâlé|cher', 'خالي|khâlé|mon oncle'], ['غير|ghêr|autre', 'خير|khêr|bien']] },
{ k: 'kh', ar: 'خ', t: 'La jota espagnole', d: 'Comme un r français qu\'on racle sans la voix, ou le « ch » allemand de « Bach ».', ex: 'خبز|khibiz|pain;خمسة|khamsé|cinq;تخت|takht|lit', p: [['خال|khâl|oncle', 'حال|7âl|état'], ['خير|khêr|bien', 'غير|ghêr|autre']] },
{ k: '2', ar: 'ء ق', t: 'Le petit arrêt', d: 'L\'air se bloque une fraction de seconde, comme entre les deux « o » de « oh-oh ! ». En libanais, le ق se prononce presque toujours ainsi.', ex: 'قهوة|2ahwé|café;لأ|la2|non;هلّق|halla2|maintenant', p: [['قلب|2alb|cœur', 'كلب|kalb|chien'], ['قال|2âl|il a dit', 'حال|7âl|état']] },
{ k: 'r', ar: 'ر', t: 'Le r roulé', d: 'La pointe de la langue tape derrière les dents, comme en italien. Ne mets jamais un r français ici : ce serait un gh.', ex: 'راس|râs|tête;برّا|barra|dehors;كتير|ktîr|très', p: [['مرا|mara|femme', 'مرّة|marra|une fois']] },
{ k: 'ṣ ṭ ḍ ẓ', ar: 'ص ط ض ظ', t: 'Les emphatiques', d: 'Même consonne, mais la langue se creuse et la bouche devient grave. La voyelle voisine s\'assombrit : a devient presque « o ». C\'est elle qu\'il faut écouter.', ex: 'صيف|ṣêf|été;طيّب|ṭayyib|bon;ضيعة|ḍay3a|village', p: [['صبّ|ṣabb|il a versé', 'سبّ|sabb|il a insulté'], ['ضلّ|ḍall|il est resté', 'دلّ|dall|il a indiqué']] },
{ k: 'h', ar: 'ه', t: 'Le h soufflé', d: 'Un h anglais, léger : « hello ». Les francophones l\'oublient, or il change le mot.', ex: 'هون|hôn|ici;هوا|hawa|vent;قهوة|2ahwé|café', p: [['فهم|fahm|compréhension', 'فحم|fa7m|charbon']] },
{ k: 'ê', ar: 'ا', t: 'Le â qui penche', d: 'C\'est la signature du libanais : là où l\'arabe écrit un long â, on entend souvent ê. Liban se dit libnên, porte se dit bêb. Près d\'un son de gorge ou d\'une emphatique, le â reste â.', ex: 'لبنان|libnên|Liban;باب|bêb|porte;تلاتة|tlêté|trois', p: [] },
{ k: 'bb, mm…', ar: 'ّ', t: 'Les consonnes doubles', d: 'Appuie et tiens la consonne, comme en italien. Doubler ou non change le sens.', ex: 'بدّي|baddé|je veux;ستّة|sitté|six;سكّر|sikkar|sucre', p: [['حمام|7amêm|pigeons', 'حمّام|7ammêm|salle de bains'], ['كسر|kasar|il a cassé', 'كسّر|kassar|il a mis en morceaux']] }];

// Alphabet : lettre, nom, transcription, astuce, mot d'exemple, sa transcription, son sens
const A = `ا|alif|â, ê|Une barre droite. Porte les voyelles.|باب|bêb|porte
ب|bê|b|Un point dessous.|بيت|bêt|maison
ت|tê|t|Deux points dessus.|تلج|talj|neige
ث|sê|t ou s|Trois points. Rare à l'oral.|
ج|jîm|j|Le j français.|جبل|jabal|montagne
ح|7a|7|Même forme que jîm, sans point.|حلو|7ilo|joli, sucré
خ|kha|kh|Un point dessus.|خبز|khibiz|pain
د|dêl|d|Ne s'attache pas à la suivante.|دقيقة|d2î2a|minute
ذ|zêl|d ou z|Un point sur le dêl.|
ر|ra|r|Roulé. Ne s'attache pas.|راس|râs|tête
ز|zên|z|Un point sur le ra.|زيت|zêt|huile
س|sîn|s|Trois petites dents.|سمك|samak|poisson
ش|chîn|ch|Trois dents, trois points.|شمس|chams|soleil
ص|ṣâd|ṣ|S grave.|صحتين|ṣa7tên|bon appétit
ض|ḍâd|ḍ|D grave, un point.|ضهر|ḍahr|dos
ط|ṭa|ṭ|T grave.|طيّب|ṭayyib|bon
ظ|ẓa|ẓ|Z grave, un point.|منظر|manẓar|vue
ع|3ên|3|Le chiffre 3 en est le miroir.|عين|3ên|œil
غ|ghên|gh|3ên avec un point.|غالي|ghâlé|cher
ف|fê|f|Un point.|فوق|fô2|en haut
ق|2âf|2|Deux points. Prononcé 2 en libanais.|قلب|2alb|cœur
ك|kêf|k||كبير|kbîr|grand
ل|lêm|l||ليل|lêl|nuit
م|mîm|m||مي|mayy|eau
ن|noun|n|Un point au-dessus.|نهر|nahr|rivière
ه|hê|h||هون|hôn|ici
و|wêw|w, ou, ô|Ne s'attache pas.|وين|wên|où
ي|yê|y, î, ê|Deux points dessous.|يوم|yôm|jour
ة|tê marbouṭa|a, é|Seulement en fin de mot, marque du féminin.|قهوة|2ahwé|café
ء|hamzé|2|Le petit arrêt.|لأ|la2|non`;

// Leçons de départ : les sons et les lettres, avant les premiers mots. Tous les mots cités ont déjà un son enregistré.
const D = [
{ t: 'Ce que tu sais déjà', but: 'Douze lettres qui se lisent comme en français', sons: [], lettres: 'بتدفكلمنسزشج',
  note: { k: 'abc', ar: 'ا ب ت', t: 'Comment lire', d: 'Le libanais est écrit ici en lettres latines, un peu comme dans les SMS des Libanais. Ces lettres-ci se lisent comme en français : b, t, d, f, k, l, m, n, s, z, ch et j. Tout se prononce, même la dernière consonne.', ex: 'بيت|bêt|maison;شمس|chams|soleil;جبل|jabal|montagne' },
  mots: 'بيت|bêt|maison;شمس|chams|soleil;جبل|jabal|montagne', p: [] },
{ t: 'Les voyelles', but: 'Courtes, longues, et le ê libanais', sons: ['ê'], lettres: 'اوية',
  note: { k: 'a, â', ar: 'ا و ي', t: 'Courte ou longue', d: 'Le chapeau allonge la voyelle : â, ê, î, ô durent deux fois plus que a, é, i, o. « ou » est long lui aussi. En arabe, seules les longues s\'écrivent vraiment, avec alif, wêw ou yê.', ex: 'يوم|yôm|jour;وين|wên|où;كبير|kbîr|grand' },
  mots: 'لبنان|libnên|Liban;يوم|yôm|jour;باب|bêb|porte' },
{ t: 'Le souffle : 7 et h', but: 'Deux h que le français n\'a pas', sons: ['h', '7'], lettres: 'هح', mots: 'هون|hôn|ici;حبيبي|7abîbé|mon chéri;منيح|mnî7|bien' },
{ t: 'La gorge : 2 et 3', but: 'Le petit arrêt et le son le plus libanais', sons: ['2', '3'], lettres: 'ءقع', mots: 'قهوة|2ahwé|café;عربي|3arabé|arabe;هلّق|halla2|maintenant' },
{ t: 'kh, gh et r', but: 'Racler, vibrer, rouler', sons: ['kh', 'gh', 'r'], lettres: 'خغر', mots: 'خبز|khibiz|pain;غالي|ghâlé|cher;راس|râs|tête' },
{ t: 'Les sons graves', but: 'ṣ, ṭ, ḍ, ẓ : la voyelle s\'assombrit', sons: ['ṣ ṭ ḍ ẓ'], lettres: 'صطضظ', mots: 'صيف|ṣêf|été;طيّب|ṭayyib|bon;ضيعة|ḍay3a|village' },
{ t: 'Les consonnes doubles', but: 'Tenir la consonne, et deux lettres rares', sons: ['bb, mm…'], lettres: 'ثذ', mots: 'بدّي|baddé|je veux;ستّة|sitté|six;سكّر|sikkar|sucre' }];
module.exports = { U, L, V, P, S, A, D };
