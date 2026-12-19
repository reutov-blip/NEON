# v0.7: Plan für ~736 Straßenblock-Orte (je eigenes Bild). Erzeugt tmp/v07/plan.json
import json, random
random.seed(7)
ALLOC = {('Chinatown','strasse'):56,('Villenhügel','villa'):33,('Villenhügel','strasse'):7,('Villenhügel','park'):9,('Nordblock','strasse'):49,('Nordblock','park'):2,
 ('Altstadt','strasse'):43,('Altstadt','park'):5,('Neon-Meile','strasse'):37,('Neon-Meile','park'):2,('Klein-Tokio','strasse'):50,('Klein-Tokio','park'):6,
 ('Klein-Moskau','strasse'):50,('Klein-Moskau','industrie'):6,('Klein-Moskau','park'):2,('Finanzviertel','strasse'):23,('Finanzviertel','turm'):59,('Finanzviertel','park'):2,
 ('Bahnhofsviertel','strasse'):63,('Hafenviertel','strasse'):13,('Hafenviertel','industrie'):22,('Hafenviertel','hafen'):29,('Industriegürtel','strasse'):18,('Industriegürtel','industrie'):29,('Industriegürtel','park'):2,
 ('Strandpromenade','strasse'):45,('Strandpromenade','strand'):27,('Klein-Havanna','strasse'):59,('Klein-Havanna','park'):4}
FLAV = {'Chinatown':'Chinatown street with red paper lanterns and Chinese-style signs','Villenhügel':'wealthy hillside villa district with old trees','Nordblock':'grey socialist prefab housing estate with green neon accents',
 'Altstadt':'old town with cobblestones and 19th-century facades','Neon-Meile':'nightlife strip drenched in pink and purple neon','Klein-Tokio':'Japanese-style alley with paper lanterns and vending machines',
 'Klein-Moskau':'Russian-style district with soviet buildings and golden onion domes in the distance','Finanzviertel':'financial district with glass and steel','Bahnhofsviertel':'gritty train station district with tracks and cheap neon',
 'Hafenviertel':'harbour district with red brick warehouses and cranes','Industriegürtel':'industrial belt with smokestacks and sodium lights','Strandpromenade':'beach promenade with palm trees and pastel neon','Klein-Havanna':'Cuban-style pastel colonial street with old American cars'}
STREET = [('Späti','late-night corner shop with glowing drinks fridge'),('Kiosk','tiny street kiosk with magazines'),('Hinterhof','backyard courtyard with bins and fire escapes'),('Waschsalon','laundromat with rows of washing machines'),
 ('Garage','garage with half-open roller door and a car inside'),('Tattoo-Studio','tattoo parlour storefront'),('Imbissbude','snack stand with steaming grill'),('Wohnblock','apartment block facade with many lit windows'),
 ('Eckkneipe','corner pub with smoky windows'),('Friseursalon','barber shop with striped pole'),('Handyladen','phone repair shop full of screens'),('Wettbüro','betting shop with TV screens'),('Second-Hand-Laden','thrift store with clothes racks'),
 ('Automatenhalle','slot machine arcade'),('Shisha-Bar','shisha lounge with smoke'),('Nagelstudio','nail salon'),('Fahrradwerkstatt','bicycle repair workshop'),('Treppenhaus','graffiti-covered tenement stairwell'),
 ('Dachterrasse','rooftop with water tanks and antennas'),('Tiefgarage','underground parking garage entrance'),('Unterführung','pedestrian underpass tunnel'),('Bushaltestelle','lonely bus stop shelter'),('Telefonzelle','old phone booth on a corner'),
 ('Copyshop','copy shop with photocopiers'),('Bäckerei','small bakery at dawn'),('Gemüseladen','fruit and vegetable shop with crates outside'),('Plattenladen','vinyl record store'),('Pizzeria','small pizzeria with wood oven'),
 ('Cocktailbar','tiny cocktail bar'),('Hostel','budget hostel entrance'),('Pension','small guesthouse'),('Baulücke','vacant lot between buildings with graffiti walls'),('Baustelle','construction site with scaffolding'),
 ('Müllgasse','alley with dumpsters and steam'),('Neon-Gasse','narrow alley full of neon signs'),('Kellerclub','basement club entrance with steel door'),('Tankstelle','gas station at night'),('Autowaschanlage','car wash'),
 ('Gaming-Café','gaming cafe with glowing monitors'),('Fitnessstudio','small gym with weights'),('Blumenladen','flower shop'),('Juwelier','small jewellery store with barred windows'),('Lieferdienst','delivery scooter depot'),
 ('Schlüsseldienst','locksmith shop'),('Reisebüro','travel agency'),('Schneiderei','tailor shop with mannequins'),('Hinterzimmer-Casino','back-room card game under a lamp'),('Goldankauf','cash-for-gold shop'),('Café','small corner cafe'),('Videoverleih','old video rental store')]
EXTRA = {'Chinatown':[('Teehaus','tea house'),('Kräuterladen','herbal medicine shop'),('Mahjong-Stube','mahjong parlour'),('Nudelküche','noodle kitchen'),('Fischstand','fish market stall'),('Glücksspielkeller','underground gambling den'),('Entenbraterei','roast duck shop window')],
 'Klein-Tokio':[('Ramen-Bar','ramen bar'),('Izakaya','izakaya pub'),('Automatengasse','alley of vending machines'),('Kapselhotel','capsule hotel'),('Manga-Café','manga cafe'),('Sushi-Theke','sushi counter'),('Gacha-Laden','capsule toy shop')],
 'Klein-Moskau':[('Pelmeni-Stube','dumpling eatery'),('Kwas-Stand','kvass street stand'),('Lada-Garage','garage with old Lada cars'),('Schachclub','chess club'),('Matrjoschka-Laden','souvenir shop with nesting dolls'),('Samowar-Café','samovar cafe'),('Plattenbau-Hof','soviet housing courtyard')],
 'Klein-Havanna':[('Cafetería','cuban coffee window'),('Zigarrenroller','cigar rolling workshop'),('Domino-Tisch','street domino table'),('Salsa-Hinterhof','salsa backyard party'),('Oldtimer-Werkstatt','classic car garage'),('Saftbar','fruit juice bar'),('Bodega-Ecke','corner bodega')],
 'Neon-Meile':[('Tanzbar','dance bar'),('Karaoke-Bar','karaoke bar'),('Hotelbar','hotel bar'),('Casino-Lounge','casino lounge'),('Nachtclub-Fassade','nightclub facade with blacked windows and velvet rope'),('Absinth-Bar','absinthe bar'),('Rooftop-Lounge','rooftop lounge')],
 'Finanzviertel':[('Bistro','upscale bistro'),('Sushi-Bar','sleek sushi bar'),('Weinbar','wine bar'),('Galerie','art gallery'),('Boutique','luxury boutique'),('Zigarrenlounge','cigar lounge'),('Espressobar','espresso bar')],
 'Strandpromenade':[('Eisdiele','ice cream parlour'),('Strandhotel','beach hotel'),('Surfladen','surf shop'),('Fischbrötchen-Bude','fish sandwich stand'),('Souvenirladen','souvenir shop'),('Rollschuhverleih','roller skate rental'),('Beach-Motel','pastel motel')],
 'Bahnhofsviertel':[('Stehcafé','standing coffee bar'),('Billighotel','cheap hotel'),('Schließfach-Gang','locker corridor'),('Pfandautomat','bottle return corner'),('Döner-Ecke','kebab corner'),('Wechselstube','currency exchange booth'),('Bahnhofsbar','station bar')],
 'Hafenviertel':[('Seemannskneipe','sailors pub'),('Tattoo-Kajüte','harbour tattoo shop'),('Fischbräterei','fish fry shop')],'Industriegürtel':[('Werkskneipe','workers pub'),('Trucker-Imbiss','trucker diner')],
 'Nordblock':[('Plattenbau-Kiosk','kiosk at prefab tower'),('Basketballplatz-Ecke','street basketball corner'),('Jugendtreff','youth club'),('Müllschlucker-Hof','courtyard of tower blocks')],
 'Altstadt':[('Weinstube','wine tavern'),('Antiquariat','antique bookshop'),('Torbogen','old gate arch'),('Fachwerkhof','half-timbered courtyard')],'Villenhügel':[('Feinkost','delicatessen'),('Golfshop','golf shop')]}
VILLA = [('Poolvilla','villa with turquoise pool'),('Bauhaus-Villa','white bauhaus villa'),('Gründerzeitvilla','ornate old villa'),('Glasvilla','modern glass villa'),('Landhaus','country house'),('Tennisanwesen','estate with tennis court'),
 ('Toskana-Villa','tuscan style villa'),('Pförtnerhaus','gatehouse with iron gate'),('Gästehaus','guest house in a garden'),('Weinbergvilla','villa above vineyard terraces'),('Orangerie','glass orangery'),('Klinkervilla','red brick villa'),
 ('Jugendstilvilla','art nouveau villa'),('Hangvilla','cliffside villa'),('Bungalow','flat modernist bungalow'),('Stadtpalais','small palace'),('Remise','old carriage house'),('Turmvilla','villa with tower'),('Atriumhaus','atrium house'),
 ('Parkvilla','villa in a park'),('Golfvilla','villa next to golf green'),('Kutscherhaus','coach house'),('Spa-Villa','villa with indoor spa'),('Betonvilla','brutalist concrete villa'),('Kolonialvilla','colonial veranda villa'),
 ('Landsitz','manor with long driveway'),('Gartenvilla','villa with sculpture garden'),('Teichvilla','villa with koi pond'),('Waldvilla','villa at forest edge'),('Garagenvilla','villa with car collection garage'),('Dachgartenvilla','villa with roof garden'),
 ('Sicherheitsvilla','villa behind high walls and cameras'),('Fachwerkvilla','half-timbered villa'),('Villa am Teich','villa with boathouse on a pond')]
TURM = [('Bürohochhaus','office tower'),('Glasturm','glass skyscraper'),('Hotelturm','hotel tower'),('Wohnturm','residential high-rise'),('Konzernzentrale','corporate headquarters'),('Skybar','skybar on top floor'),
 ('Atrium-Lobby','marble atrium lobby'),('Parkhausturm','multi-storey car park'),('Medienhaus','media building with screens'),('Kanzleiturm','law firm tower'),('Börsenturm','stock exchange tower with ticker'),('Versicherungsturm','insurance tower'),
 ('Coworking-Turm','coworking building'),('Spiegelturm','mirrored tower'),('Zwillingstürme','twin towers'),('Penthouse-Turm','tower with penthouse'),('Helipad-Turm','tower with helipad'),('Rohbau','unfinished tower with cranes'),
 ('Plaza','plaza with fountain'),('Arkaden','shopping arcades'),('Messeturm','trade fair tower'),('Brückenhaus','skybridge between towers'),('Datenturm','data center tower'),('Botschaft','embassy building'),('Ministerium','ministry building'),
 ('Hochhausgarten','tower with vertical garden'),('Glasfoyer','glass foyer at night'),('Konferenzturm','conference tower'),('Reklameturm','tower with giant ad screens'),('Bankfiliale','bank branch at tower foot')]
INDU = [('Lagerhalle','warehouse'),('Schrottplatz','scrapyard'),('Spedition','trucking depot'),('Betonwerk','concrete plant'),('Ziegelei','brick works'),('Werkhalle','factory hall'),('Schornsteinhof','yard with tall chimney'),
 ('Recyclinghof','recycling yard'),('Gießerei','foundry'),('Sägewerk','sawmill'),('Busdepot','bus depot'),('Kläranlage','water treatment basins'),('Umspannwerk','electrical substation'),('Silo','grain silos'),('Brauerei','brewery'),
 ('Autoverwertung','car wrecking yard'),('Lackiererei','paint shop'),('Gaswerk','gas works'),('Kohlehalde','coal heap'),('Reifenlager','tyre storage'),('Kieswerk','gravel works'),('Asphaltwerk','asphalt plant'),('Textilfabrik','old textile mill'),
 ('Konservenfabrik','cannery'),('Papierfabrik','paper mill'),('Glashütte','glass works'),('Werkstor','factory gate with guard hut'),('Rohrbrücke','pipe bridge'),('Containerdepot','container depot'),('Zementsilo','cement silo'),('Ölmühle','oil mill')]
HAFEN = [('Kaimauer','quay wall with bollards'),('Containerstapel','stacked containers'),('Portalkran','gantry crane'),('Trockendock','dry dock'),('Fischhalle','fish hall'),('Bootswerft','boat yard'),('Zollhaus','customs house'),
 ('Lagerschuppen','harbour shed'),('Anleger','ferry pier'),('Hafenbunker','old harbour bunker'),('Molenfeuer','pier light'),('Schlepper-Liegeplatz','tugboat berth'),('Ölpier','oil pier'),('Getreidespeicher','grain store'),('Kühlcontainer','reefer container row'),
 ('Kutterkai','fishing boat quay'),('Seilerei','rope works'),('Hafenbecken','harbour basin'),('Frachterkai','cargo ship at quay'),('Ro-Ro-Rampe','ro-ro ramp'),('Hafenbahn','harbour railway'),('Netzmacherei','net mending shed'),
 ('Hafenwache','harbour guard post'),('Zollboot-Steg','customs boat jetty'),('Werftkran','shipyard crane'),('Schiffsfriedhof','rusting ship wrecks'),('Speicherhaus','old storehouse'),('Bootshalle','boat hall'),('Pontons','floating pontoons')]
STRAND = [('Strandkörbe','row of beach chairs'),('Beachvolleyball','beach volleyball court'),('Surfshack','surf shack'),('Strand-Eisdiele','beach ice cream stand'),('Bootsverleih','boat rental'),('Dünenweg','dune path'),('Strandkiosk','beach kiosk'),
 ('Muschelstand','seashell stand'),('Holzsteg','wooden jetty'),('Lagerfeuerplatz','bonfire spot'),('Minigolf','mini golf'),('Liegestuhlverleih','deck chair rental'),('Strandduschen','beach showers'),('Skate-Bowl','skate bowl by the beach'),
 ('Tretboote','pedal boats'),('Cocktailhütte','tiki cocktail hut'),('Strandparkplatz','beach parking lot with cars'),('Strandbühne','beach stage'),('Badehäuschen','beach huts'),('Surfschule','surf school'),('Wellenbrecher','breakwater rocks'),
 ('Rettungsstation','lifeboat station'),('Fischerboote','fishing boats on sand'),('Strandbar-Terrasse','beach bar terrace'),('Palmenhain','palm grove'),('Sandburgen','sand castles'),('Nachtmarkt','beach night market')]
PARK = [('Spielplatz','playground'),('Teich','pond'),('Pavillon','pavilion'),('Rosengarten','rose garden'),('Hundewiese','dog meadow'),('Bolzplatz','football cage'),('Kleingarten','allotment garden'),('Brunnen','fountain'),('Skatepark','skatepark'),
 ('Bonsaigarten','bonsai garden'),('Zen-Garten','zen rock garden'),('Koi-Teich','koi pond'),('Gewächshaus','greenhouse'),('Musikpavillon','bandstand'),('Grillwiese','barbecue lawn'),('Laubengang','pergola walkway'),('Obstwiese','orchard'),
 ('Picknickplatz','picnic area'),('Denkmal','monument'),('Teegarten','tea garden'),('Schachplatz','outdoor chess'),('Bambushain','bamboo grove'),('Palmengarten','palm garden'),('Seerosenteich','lily pond'),('Baumhaus','tree house'),
 ('Vogelvoliere','aviary'),('Wasserspiel','water fountain play area'),('Labyrinth','hedge maze'),('Kneippbecken','foot bath'),('Rodelhügel','sledding hill'),('Lampionwiese','lantern meadow'),('Sonnenuhr','sundial plaza'),('Steingarten','rock garden'),('Tanzfläche im Park','open air dance floor')]
GROUPS = {'villa':VILLA,'turm':TURM,'industrie':INDU,'hafen':HAFEN,'strand':STRAND,'park':PARK}
TYPES = {'strasse':['wohn','markt','club'],'villa':['villa'],'turm':['turm'],'industrie':['industrie'],'hafen':['hafen'],'strand':['strand'],'park':['park']}
QA = {'Chinatown':'ct','Villenhügel':'vh','Nordblock':'nb','Altstadt':'as','Neon-Meile':'nm','Klein-Tokio':'kt','Klein-Moskau':'km','Finanzviertel':'fv','Bahnhofsviertel':'bv','Hafenviertel':'hv','Industriegürtel':'ig','Strandpromenade':'sp','Klein-Havanna':'lh'}
MODS = ['bird\'s-eye view from above', 'close-up of the entrance', 'distant view across the street', 'low angle looking up', 'side view from an alley', 'view through a fence', 'dawn light version']
tiles = []; gcount = {}
for (q, g), n in ALLOC.items():
    if g == 'strasse': base = EXTRA.get(q, []) + STREET[:]
    else: base = GROUPS[g][:]
    if g == 'strasse' and q != 'Chinatown':
        rest = base[len(EXTRA.get(q, [])):]; random.Random(q).shuffle(rest); base = base[:len(EXTRA.get(q, []))] + rest
    off = gcount.get(g, 0) if g != 'strasse' else 0
    seq = base[off:] + base[:off]  # andere Viertel derselben Gruppe beginnen versetzt
    gcount[g] = gcount.get(g, 0) + n
    for i in range(n):
        de, en = seq[i % len(seq)]; v = i // len(seq)
        tiles.append({'q': q, 'g': g, 'typ': de + (' II' if v == 1 else ' III' if v >= 2 else ''), 'base': de, 'en': en + ((' (' + MODS[(i + v) % len(MODS)] + ')') if v else ''), 't': TYPES[g], 'k': 'bk_%s_%s_%03d' % (QA[q], g, i)})
while len(tiles) % 16: tiles.append(dict(tiles[-1], k=tiles[-1]['k'] + 'x', typ=tiles[-1]['typ'], en=tiles[-1]['en'] + ', close-up'))
sheets = []
for s in range(len(tiles) // 16):
    tt = tiles[s * 16:(s + 1) * 16]
    for j, t in enumerate(tt): t['sheet'] = 'blk_%02d' % s; t['i'] = j
    sc = '; '.join('%d) %s' % (j + 1, t['en']) for j, t in enumerate(tt))
    runs = []
    for j, t in enumerate(tt):
        if runs and runs[-1][2] == t['q']: runs[-1][1] = j + 1
        else: runs.append([j + 1, j + 1, t['q']])
    sc += '. Setting: ' + '; '.join('tiles %d-%d in %s' % (a, b, ('an ' if FLAV[q][0] in 'aeiou' else 'a ') + FLAV[q]) for a, b, q in runs)
    sheets.append({'name': 'blk_%02d' % s, 'prompt': 'A 4x4 grid of 16 separate square illustrations separated by thin black gutters, no text, no letters, no numbers, no watermarks; all shop signs are wordless glowing neon symbols or pictograms, never readable words. Each tile is a different night-time scene in a neon-noir crime game city, cinematic painterly digital art, moody blue and magenta neon light, dry streets, no rain, empty of close-up people, consistent style. Tiles left-to-right, top-to-bottom: ' + sc + '.'})
json.dump({'tiles': tiles, 'sheets': sheets}, open('tmp/v07/plan.json', 'w'), ensure_ascii=False, indent=0)
print(len(tiles), 'tiles', len(sheets), 'sheets'); print(sheets[0]['prompt'][:1500])
