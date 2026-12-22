"""Draws the "where our talent is" dot map into public/site/companies.html (between the <!--talentmap--> comments).
Edit CITIES to add, move or remove a city, then run: python3 scripts/site/talentmap.py, run_tr.py, finalize.py.
Schools are plain facts about each city, not partners of VOIDS. The dots are an illustration, not a count of students."""
import math,os,re
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PAGE=f'{ROOT}/public/site/companies.html'
# name, lon, lat, randstad?, schools (NL), schools (EN, only if different)
CITIES=[
 ('Amsterdam',4.90,52.37,1,'Universiteit van Amsterdam, Vrije Universiteit en Hogeschool van Amsterdam','University of Amsterdam, Vrije Universiteit and Amsterdam University of Applied Sciences'),
 ('Utrecht',5.12,52.09,1,'Universiteit Utrecht en Hogeschool Utrecht','Utrecht University and HU University of Applied Sciences'),
 ('Rotterdam',4.48,51.92,1,'Erasmus Universiteit en Hogeschool Rotterdam','Erasmus University and Rotterdam University of Applied Sciences'),
 ('Den Haag',4.31,52.075,1,'De Haagse Hogeschool en Universiteit Leiden, campus Den Haag','The Hague University of Applied Sciences and Leiden University, campus The Hague'),
 ('Leiden',4.49,52.16,1,'Universiteit Leiden en Hogeschool Leiden','Leiden University and Leiden University of Applied Sciences'),
 ('Delft',4.36,52.01,1,'TU Delft',''),
 ('Haarlem',4.64,52.38,1,'Hogeschool Inholland','Inholland University of Applied Sciences'),
 ('Groningen',6.57,53.22,0,'Rijksuniversiteit Groningen en Hanze','University of Groningen and Hanze'),
 ('Leeuwarden',5.80,53.20,0,'NHL Stenden en Van Hall Larenstein','NHL Stenden and Van Hall Larenstein'),
 ('Zwolle',6.09,52.51,0,'Hogeschool Windesheim','Windesheim University of Applied Sciences'),
 ('Deventer',6.16,52.25,0,'Hogeschool Saxion','Saxion University of Applied Sciences'),
 ('Enschede',6.87,52.22,0,'Universiteit Twente en Hogeschool Saxion','University of Twente and Saxion University of Applied Sciences'),
 ('Arnhem',5.91,51.98,0,'Hogeschool van Arnhem en Nijmegen','HAN University of Applied Sciences'),
 ('Nijmegen',5.86,51.84,0,'Radboud Universiteit en Hogeschool van Arnhem en Nijmegen','Radboud University and HAN University of Applied Sciences'),
 ('Wageningen',5.66,51.97,0,'Wageningen University',''),
 ('Den Bosch',5.30,51.69,0,'Avans Hogeschool en HAS green academy','Avans University of Applied Sciences and HAS green academy'),
 ('Breda',4.78,51.59,0,'Breda University of Applied Sciences en Avans Hogeschool','Breda University of Applied Sciences and Avans University of Applied Sciences'),
 ('Tilburg',5.08,51.56,0,'Tilburg University en Fontys','Tilburg University and Fontys'),
 ('Eindhoven',5.48,51.44,0,'TU Eindhoven en Fontys','Eindhoven University of Technology and Fontys'),
 ('Middelburg',3.61,51.50,0,'University College Roosevelt',''),
 ('Maastricht',5.70,50.85,0,'Maastricht University en Zuyd Hogeschool','Maastricht University and Zuyd University of Applied Sciences')]
LAND=[
 # mainland, clockwise from Hoek van Holland
 [(4.12,51.98),(4.27,52.11),(4.40,52.22),(4.53,52.37),(4.60,52.47),(4.63,52.62),(4.66,52.75),(4.71,52.87),(4.75,52.97),(4.85,52.92),(5.02,52.94),(5.10,52.79),(5.25,52.76),(5.31,52.70),(5.10,52.63),(5.03,52.52),(5.09,52.43),(5.00,52.37),(5.12,52.34),(5.13,52.40),(5.42,52.51),(5.55,52.60),(5.74,52.61),(5.60,52.66),(5.61,52.77),(5.72,52.84),(5.55,52.83),(5.37,52.88),(5.40,52.98),(5.41,53.09),(5.42,53.18),(5.55,53.27),(5.80,53.37),(5.98,53.40),(6.20,53.40),(6.50,53.43),(6.75,53.46),(6.87,53.44),(6.95,53.33),(7.08,53.28),(7.21,53.24),(7.21,53.00),(7.09,52.85),(7.07,52.65),(6.75,52.64),(6.70,52.55),(6.77,52.46),(6.98,52.46),(7.06,52.38),(7.06,52.24),(6.90,52.17),(6.86,52.12),(6.75,52.07),(6.83,51.97),(6.68,51.90),(6.40,51.84),(6.17,51.88),(5.97,51.81),(5.98,51.74),(6.09,51.60),(6.22,51.48),(6.22,51.36),(6.08,51.24),(6.07,51.17),(5.89,51.06),(5.97,51.03),(6.08,50.92),(6.02,50.75),(5.70,50.755),(5.64,50.85),(5.77,51.02),(5.85,51.15),(5.56,51.22),(5.50,51.29),(5.24,51.27),(5.10,51.35),(5.08,51.47),(4.92,51.40),(4.77,51.43),(4.77,51.50),(4.63,51.42),(4.48,51.47),(4.38,51.45),(4.38,51.35),(4.24,51.37),(4.24,51.42),(3.95,51.39),(3.70,51.44),(3.57,51.44),(3.44,51.54),(3.55,51.60),(3.75,51.61),(3.95,51.54),(4.20,51.50),(4.10,51.60),(4.22,51.66),(4.40,51.70),(4.60,51.70),(4.40,51.80),(4.15,51.85),(4.02,51.95)],
 [(3.68,51.70),(3.74,51.75),(3.88,51.75),(4.05,51.72),(4.12,51.66),(3.98,51.62),(3.85,51.66)],
 [(3.84,51.80),(3.92,51.85),(4.05,51.83),(4.30,51.73),(4.18,51.70),(3.98,51.77)],
 [(3.37,51.37),(3.52,51.41),(3.80,51.35),(4.00,51.37),(4.23,51.35),(4.23,51.26),(3.95,51.21),(3.80,51.21),(3.52,51.25),(3.38,51.28)],
 [(4.70,53.00),(4.71,53.08),(4.85,53.19),(4.92,53.11),(4.80,52.99)]]
ISLANDS=[((4.93,53.26),(5.09,53.30)),((5.20,53.38),(5.52,53.44)),((5.65,53.45),(5.93,53.455)),((6.13,53.48),(6.30,53.495))]
S=2.0;PAD=14                                   # px per km
KX=111.32*math.cos(math.radians(52.2))*S;KY=111.2*S
def xy(lon,lat): return PAD+(lon-3.36)*KX,PAD+(53.51-lat)*KY
W=round(xy(7.22,52)[0]+PAD);H=round(xy(5,50.74)[1]+PAD)
def inside(x,y,p):
    c=False;j=len(p)-1
    for i in range(len(p)):
        (a,b),(d,e)=p[i],p[j]
        if (b>y)!=(e>y) and x<(d-a)*(y-b)/(e-b)+a: c=not c
        j=i
    return c
polys=[[xy(*q) for q in p] for p in LAND]
step=11.5;dots=[]
row=0;y=PAD
while y<H:
    x=PAD+(step/2 if row%2 else 0)
    while x<W:
        if any(inside(x,y,p) for p in polys): dots.append((x,y))
        x+=step
    y+=step*.866;row+=1
for a,b in ISLANDS:
    (x0,y0),(x1,y1)=xy(*a),xy(*b);n=max(2,round(math.hypot(x1-x0,y1-y0)/step)+1)
    dots+=[(x0+(x1-x0)*i/(n-1),y0+(y1-y0)*i/(n-1)) for i in range(n)]
CITIES.sort(key=lambda c:-c[2])   # north to south, like the map
names=''.join(f'<button type="button" class="tm-city" data-c="{i}" data-nl="{c[4]}" data-en="{c[5] or c[4]}">{c[0]}</button>' for i,c in enumerate(CITIES))
pins=''
for i,c in enumerate(CITIES):
    x,y=xy(c[1],c[2])
    pins+=f'<i class="tm-pin{" l" if x>W*.62 else ""}" data-c="{i}" style="left:{x/W*100:.2f}%;top:{y/H*100:.2f}%"><span>{c[0]}</span></i>'
data=' '.join(f'{x:.0f} {y:.0f}' for x,y in dots)
a=CITIES[0]
out=f'''
    <div class="tm-stage" data-reveal>
      <div class="tm-map" data-w="{W}" data-h="{H}" data-dots="{data}"><canvas role="img" aria-label="Kaart van Nederland: talent in de Randstad en in studentensteden door het hele land"></canvas><div class="tm-pins" aria-hidden="true">{pins}</div></div>
      <div class="tm-side">
        <div class="tm-wall anton">{names}</div>
        <p class="tm-sch">{a[4]}</p>
      </div>
      <button type="button" class="tm-play" aria-label="Pauzeer" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path class="pa" d="M8 5v14M16 5v14"/><path class="pl" d="M8 5l11 7-11 7z"/></svg></button>
    </div>
    '''
s=open(PAGE,encoding='utf-8').read()
s,n=re.subn(r'<!--talentmap-->.*?<!--/talentmap-->',lambda m:'<!--talentmap-->'+out+'<!--/talentmap-->',s,flags=re.S)
assert n==1,'talentmap markers not found in companies.html'
open(PAGE,'w',encoding='utf-8').write(s)
print(len(dots),'dots',W,H)
