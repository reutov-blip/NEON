from PIL import Image
K = {
 'poi_1': 'weinkeller heliport auktionshaus schoenheitsklinik wellness privatbank autosalon barbershop doener waschsalon parkdeck graffitiwand jobcenter dachtreff revier_nb revier_fv',
 'poi_2': 'weinstube uhrmacher wachturm gewoelbe apotheke zunfthaus druckwerkstatt jadeladen dimsum loewentanz pagodenhof seidenschneider feuerwerk leihhaus revier_ct revier_hv',
 'poi_3': 'burlesque afterhour leuchtreklame nachtapotheke spaeti limoservice bowling gasometer stahlwerk chemiewerk kuehlhaus druckerei fabrikruine werkskantine revier_lh kolonialhotel',
 'poi_4': 'schliessfaecher bahnhofsmission wechselstube videothek billard taxistand stellwerk kongress rechenzentrum versicherung steakhouse herrenclub notariat atrium yachtclub musclebeach',
 'poi_5': 'souvenir jetski strandkapelle promenadencafe seebruecke reederei kutterhafen schleuse tanklager seemannsheim faehre lotsenhaus ikonen teestube festsaal pelzhandel',
 'poi_6': 'garagenkoop datscha restaurant_ru yakitori mangaladen hostclub driftgarage bonsai kimono sake rumdestille barberia mural bodega salsaschule kapelle_lh'}
import os
for sh, ks in K.items():
    im = Image.open(f'tmp/v06/sheets/{sh}.jpg').convert('RGB'); t = im.size[0] / 4
    for i, k in enumerate(ks.split()):
        r, c = divmod(i, 4); x0, y0 = c * t, r * t
        box = (x0 + 0.13 * t, y0 + 5, x0 + t - 5, y0 + 0.87 * t - 5 + 5) if sh == 'poi_4' else (x0 + 6, y0 + 6, x0 + t - 6, y0 + t - 6)
        box = tuple(int(v) for v in box)
        assert not os.path.exists(f'web/img/poi/{k}.webp'), k
        im.crop(box).resize((384, 384), Image.LANCZOS).save(f'web/img/poi/{k}.webp', 'WEBP', quality=70, method=6)
print('ok')
