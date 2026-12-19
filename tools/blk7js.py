# erzeugt web/blk.js aus tmp/v07/plan.json (Straßenblock-Orte v0.7)
import json, re
P = json.load(open('tmp/v07/plan.json'))
CLUB = set('Eckkneipe Shisha-Bar Cocktailbar Kellerclub Hinterzimmer-Casino Automatenhalle Wettbüro Neon-Gasse Tanzbar Karaoke-Bar Hotelbar Casino-Lounge Nachtclub-Fassade Absinth-Bar Rooftop-Lounge Izakaya Mahjong-Stube Glücksspielkeller Seemannskneipe Werkskneipe Bahnhofsbar Weinbar Zigarrenlounge Salsa-Hinterhof Domino-Tisch Weinstube Ramen-Bar Gaming-Café'.split())
WOHN = set('Wohnblock Hinterhof Treppenhaus Dachterrasse Tiefgarage Unterführung Bushaltestelle Telefonzelle Baulücke Baustelle Müllgasse Garage Hostel Pension Plattenbau-Hof Müllschlucker-Hof Fachwerkhof Torbogen Basketballplatz-Ecke Jugendtreff Kapselhotel Billighotel Schließfach-Gang Strandhotel Beach-Motel Automatengasse Fahrradwerkstatt Lada-Garage Oldtimer-Werkstatt'.split())
OWN = {'Chinatown': 'Chen Wong Li Lau Tang Zhao Ho Leung Fong Mak Yip Kwan Lam Cheung Ng Hui Chu Tse Ma Lo Siu Kong Yan Pang Choi Mei Wu Liang Sun Hu'.split(),
 'Klein-Tokio': 'Tanaka Sato Ito Kimura Mori Ono Kato Abe Saito Ishii Ueda Fujii Goto Endo Arai Hara Sakai Kudo Nomura Kubo Ota Miura Hayashi Okada Yagi Kondo Murata'.split(),
 'Klein-Moskau': 'Petrow Iwanow Sokolow Popow Orlow Belkin Kusnezow Wolkow Morosow Lebedew Gromow Zaitsew Fedorow Kowaljow Smirnow Jegorow Nikitin Pawlow Titow Romanow Baranow Kirow Lasarew Markow'.split(),
 'Klein-Havanna': 'Díaz Pérez Castillo Morales Herrera Fuentes Rivera Ortega Vega Rojas Navarro Delgado Cruz Ramos Molina Suárez Ibarra Soto Valdés Cabrera Medina Paz Luna Reyes Cárdenas Lozano'.split(),
 'Nordblock': 'Kowalski Schulz Krüger Neumann Yilmaz Novak Weber Wolf Petersen Demir Horvat Lange Kaya Bauer Kraus Jansen Brandt Popescu Lorenz Arslan Vogel Kurz Haas Sommer Engel'.split(),
 'Altstadt': 'Hoffmann Becker Richter Lehmann Schmitt Graf Brenner Kessler Seidel Ritter Vogt Hahn Baumann Winter Albrecht Busch Kuhn Jäger Pohl Franke Böhm Stein Engelhardt Hartmann Moser'.split(),
 'Neon-Meile': 'Lola Rex Vegas Diamond Jade Ruby Velvet Ace Roxy Neon Lucky Cherry Marlowe Kitty Rio Blaze Sable Echo Vixen Opal Satin Lux Dash Fox'.split(),
 'Finanzviertel': 'Sterling Lindqvist Albers Carstens Wittgen Holm Falkenberg Thorsten Krafft Lambrecht Degenhardt Osterwald Wolfram Achterberg Brandstätter Rothmann Feldmann Gerlach Kranz Lindemann'.split(),
 'Bahnhofsviertel': 'Öztürk Kalinowski Haddad Rossi Dragan Benali Petrović Mansour Kaplan Amiri Jovanović Nowak Celik Faruk Szabo Rahimi Marić Toprak Khalil Lukić Sahin Aziz Popov'.split(),
 'Hafenviertel': 'Hansen Jensen Claasen Thießen Möller Lüders Brodersen Feddersen Paulsen Carstensen Harms Ehlers Behrens Martens Lorenzen Iversen Asmussen'.split(),
 'Industriegürtel': 'Krause Schmidt Ziegler Wagner Hofer Eisen Stahl Kohler Gruber Koch Fischer Huber Maurer'.split(),
 'Strandpromenade': 'Costa Silva Marino Bianchi Santos Moreau Duval Lopes Romano Ferreira Ricci Leclerc Dubois Mancini Gallo Bruno Esposito Fontaine Conti Barbieri Lemaire Carvalho Greco Rocha Martin'.split(),
 'Villenhügel': 'Brahms Lindau Rothenburg Ahlefeldt Reventlow Thurn Hohenau Waldeck'.split()}
FEM = re.compile(r'(halle|bar|stube|zelle|gasse|garage|ecke|lounge|bude|terrasse|werkstatt|küche|baustelle|lücke|fabrik|hütte|brücke|mauer|anlage|station|schule|bühne|wiese|voliere|rampe|bahn|halde|kneipe|bäckerei|schneiderei|pizzeria|bodega|cafetería|theke|villa|zentrale|lobby|plaza|botschaft|filiale|gießerei|ziegelei|brauerei|lackiererei|spedition|mühle|kajüte|bräterei|braterei|werft|seilerei|macherei|wache|treppe|unterführung|pension|tankstelle|eisdiele|fassade|orangerie|remise|lagerei|tanzfläche im park|sonnenuhr|kläranlage|halde)$', re.I)
AN = {'tankstelle':'an der','bushaltestelle':'an der','telefonzelle':'an der','kaimauer':'an der','ölpier':'am','anleger':'am','molenfeuer':'am','wellenbrecher':'am','kühlcontainer':'bei den','schiffsfriedhof':'auf dem','strandkörbe':'bei den','pontons':'auf den','spielplatz':'auf dem','rodelhügel':'auf dem','teich':'am','koi-teich':'am','seerosenteich':'am','brunnen':'am','denkmal':'am','portalkran':'am','werftkran':'am','silo':'am','zementsilo':'am','rohrbrücke':'an der','hafenbecken':'am','frachterkai':'am','kutterkai':'am','trockendock':'im','sonnenuhr':'an der','strand-eisdiele':'an der','domino-tisch':'am','arkaden':'in den','zwillingstürme':'bei den','containerstapel':'am','badehäuschen':'bei den','strandduschen':'an den','tretboote':'bei den','fischerboote':'bei den','sandburgen':'bei den','pfandautomat':'am','bolzplatz':'auf dem','schachplatz':'auf dem','picknickplatz':'auf dem','lagerfeuerplatz':'am','schrottplatz':'auf dem','strandparkplatz':'auf dem','beachvolleyball':'beim','minigolf':'beim','dünenweg':'auf dem','holzsteg':'auf dem','zollboot-steg':'am','hundewiese':'auf der','grillwiese':'auf der','obstwiese':'auf der','lampionwiese':'auf der','liegewiese':'auf der','kohlehalde':'an der','plaza':'auf der','dachterrasse':'auf der','kaianlage':'an der','palmenhain':'im','bambushain':'im','wasserspiel':'am','labyrinth':'im','kneippbecken':'am','skate-bowl':'in der','strandkiosk':'am','kiosk':'am','imbissbude':'an der','fischbrötchen-bude':'an der','kwas-stand':'am','fischstand':'am','muschelstand':'am','cafetería':'an der','saftbar':'an der','baulücke':'in der','plattenbau-kiosk':'am','strandbar-terrasse':'auf der','nachtmarkt':'auf dem','rettungsstation':'an der','surfshack':'am','cocktailhütte':'an der'}
def at(typ):
    low = typ.lower()
    if low in AN: return AN[low] + ' ' + typ
    return ('in der ' if FEM.search(low) else 'im ') + typ
out = {}
for t in P['tiles']:
    typ = t['typ'].replace(' III', '').replace(' II', '')
    sub = t['g'] if t['g'] != 'strasse' else ('club' if t['base'] in CLUB else 'wohn' if t['base'] in WOHN else 'markt')
    shop = t['g'] == 'strasse' and t['base'] not in WOHN
    out.setdefault(t['q'], []).append([t['k'], typ, sub, 1 if shop else 0, at(typ)])
js = '// v0.7: Straßenblock-Orte mit eigenem Bild (generiert von tools/blk7js.py)\n(function (root) { const B = ' + json.dumps({'tiles': out, 'own': OWN}, ensure_ascii=False, separators=(',', ':')) + ';\nroot.NS_BLK = B; if (typeof module !== "undefined" && module.exports) module.exports = B; })(typeof window !== "undefined" ? window : globalThis);\n'
open('web/blk.js', 'w').write(js)
from collections import Counter
print(sum(len(v) for v in out.values()), Counter(x[2] for v in out.values() for x in v))
