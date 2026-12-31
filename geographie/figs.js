/* Schémas dessinés pour l'app. p = [x numéro, y numéro, x cible, y cible, légende] */
(function(){
const R='#E9A9BC',B='#7A1F45',V='#C9B3EC',L='#EDE3FA',D='#6B4AA0',W='#fff',I='#4A1830',G='#CFE3CF',Y='#F8E3A8',O='#F3BFA5',S='#CFE0F5';
const st=(c=I,w=2)=>`stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
const ar='<defs><marker id="a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#7A1F45"/></marker></defs>';
const T=(x,y,t,a='middle',z=12)=>`<text x="${x}" y="${y}" text-anchor="${a}" font-size="${z}" fill="${I}">${t}</text>`;
const bio={
cellule:{t:'Cellule animale',h:250,s:`<ellipse cx="180" cy="125" rx="165" ry="112" fill="${L}" ${st(B,4)}/>
<circle cx="135" cy="120" r="48" fill="${V}" ${st(D)}/><circle cx="125" cy="112" r="15" fill="${D}"/>
<path d="M190 85q18 35 0 70M204 80q20 40 0 82M218 78q22 45 0 88" fill="none" ${st(B,5)}/>${[[186,92],[196,110],[186,148],[212,96],[222,122],[208,150]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="${I}"/>`).join('')}
<g fill="${O}" ${st(B)}><ellipse cx="265" cy="65" rx="34" ry="17" transform="rotate(18 265 65)"/></g><path d="M243 60l8 9 7-11 8 14 8-10 8 12" fill="none" ${st(B)}/>
<path d="M248 165q28 14 56 0M252 177q24 13 48 0M256 189q20 11 40 0" fill="none" ${st('#C07A2C',6)}/>
<circle cx="230" cy="200" r="8" fill="${W}" ${st(D)}/><circle cx="312" cy="196" r="7" fill="${W}" ${st(D)}/>
<circle cx="100" cy="198" r="17" fill="${S}" ${st(D)}/>${[[60,95],[70,150],[170,205],[180,45],[320,120]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="${I}"/>`).join('')}`,
p:[[40,30,64,44,'Membrane'],[135,150,135,150,'Noyau'],[238,130,224,122,'Réticulum rugueux'],[300,40,280,60,'Mitochondrie'],[335,165,304,170,'Appareil de Golgi'],[210,226,228,206,'Vésicule'],[60,215,88,202,'Vacuole'],[30,120,58,97,'Ribosome']]},
membrane:{t:'Les transports à travers la membrane',h:230,s:ar+`${T(180,18,'Extérieur')}${T(180,224,'Intérieur')}
${Array.from({length:30},(_,i)=>{const x=8+i*12;return `<circle cx="${x}" cy="85" r="5" fill="${R}"/><path d="M${x} 90v18M${x} 122v18" ${st('#D9B7C6',2)}/><circle cx="${x}" cy="145" r="5" fill="${R}"/>`}).join('')}
<path d="M45 45V185" ${st(B,3)} marker-end="url(#a)"/>
<rect x="112" y="76" width="14" height="78" rx="6" fill="${V}" ${st(D)}/><rect x="138" y="76" width="14" height="78" rx="6" fill="${V}" ${st(D)}/><path d="M132 45V185" ${st(B,3)} marker-end="url(#a)"/>
<path d="M205 76h52l-10 40 10 38h-52l10-38z" fill="${S}" ${st(D)}/><path d="M231 88l9 5v10l-9 5-9-5v-10z" fill="${Y}" ${st()}/><path d="M231 115V185" ${st(B,3)} marker-end="url(#a)"/>
<ellipse cx="315" cy="115" rx="26" ry="44" fill="${O}" ${st(B)}/>${T(315,119,'ATP')}<path d="M306 180V42" ${st(B,3)} marker-end="url(#a)"/><path d="M328 48V186" ${st(D,3)} marker-end="url(#a)"/>`,
p:[[45,32,45,32,'Diffusion simple'],[132,32,132,32,'Canal protéique'],[231,58,231,58,'Transporteur (glucose)'],[290,30,306,44,'Pompe : Na⁺ sort (contre le gradient)'],[344,205,330,190,'Pompe : K⁺ entre (contre le gradient)'],[80,115,80,115,'Bicouche de phospholipides']]},
adn:{t:"Quantité d'ADN pendant la méiose",h:220,s:`<path d="M40 15V185H350" fill="none" ${st(I,2)}/>${T(30,66,'4','end')}${T(30,114,'2','end')}${T(30,148,'1','end')}
<path d="M40 62H345M40 110H345M40 144H345" ${st('#E3D3DE',1)} stroke-dasharray="4 5"/><path d="M42 110H115L165 62H215L235 110H270L288 144H345" fill="none" ${st(B,4)}/>${T(195,206,'Temps')}`,
p:[[78,90,78,108,'G1 : croissance'],[128,72,138,86,'S : réplication de l\'ADN'],[190,42,190,60,'G2'],[250,72,228,92,'1re division (réductionnelle)'],[262,150,277,124,'2e division (équationnelle)'],[322,122,322,142,'Gamètes haploïdes']]},
coeur:{t:'Le cœur (vu de face)',h:270,s:ar+`<path d="M180 250C70 200 60 120 95 92c25-20 60-15 85 12 25-27 60-32 85-12 35 28 25 108-85 158z" fill="${L}" ${st(B,3)}/>
<path d="M105 100q30-14 62 8v44q-32 6-72-4-4-32 10-48z" fill="${V}" ${st(D)}/><path d="M97 160q34 10 70 2v62q-52-20-70-64z" fill="${V}" ${st(D)}/>
<path d="M255 100q-30-14-62 8v44q32 6 72-4 4-32-10-48z" fill="${R}" ${st(B)}/><path d="M263 160q-34 10-70 2v68q52-26 70-70z" fill="${R}" ${st(B)}/>
<path d="M60 60L112 118" ${st(D,12)}/><path d="M62 62L108 113" ${st(V,7)} marker-end=""/><path d="M160 175C158 110 150 70 118 30" fill="none" ${st(D,12)}/><path d="M160 172C158 110 150 70 119 33" fill="none" ${st(V,7)}/>
<path d="M200 178C196 100 200 60 235 28" fill="none" ${st(B,12)}/><path d="M200 175C196 100 200 60 234 31" fill="none" ${st(R,7)}/><path d="M318 90L250 124" ${st(B,12)}/><path d="M316 91L254 122" ${st(R,7)}/>`,
p:[[48,48,62,62,'Veine cave (arrive des organes)'],[122,122,122,122,'Oreillette droite'],[126,186,126,186,'Ventricule droit'],[105,18,120,34,'Artère pulmonaire'],[332,82,318,90,'Veine pulmonaire (arrive des poumons)'],[238,138,238,138,'Oreillette gauche'],[230,190,230,190,'Ventricule gauche'],[252,18,236,30,'Aorte']],n:'Violet : sang pauvre en O₂. Rose : sang riche en O₂.'},
digestif:{t:'Le système digestif',h:342,s:`<path d="M150 20q40-16 62 10 8 22-4 40l-14 8v16h-26V78q-30-10-18-58z" fill="#FBEDE6" ${st('#D9B7C6')}/><path d="M168 48h34" ${st(B,4)}/>
<path d="M181 56V140" ${st(B,11)}/><path d="M181 56V140" ${st(O,6)}/>
<path d="M181 138q34-14 48 14 6 34-30 44-26 4-28-12" fill="${R}" ${st(B)}/>
<path d="M95 142q40-22 80-4-6 36-60 40-24-6-20-36z" fill="#C98A7C" ${st(B)}/><ellipse cx="142" cy="178" rx="7" ry="11" fill="${G}" ${st('#5F8A5F')}/>
<path d="M168 200q30-10 62 2" ${st('#C07A2C',9)} fill="none"/>
<path d="M118 290V222h126v72" fill="none" ${st(D,20)}/><path d="M118 290V222h126v72" fill="none" ${st(V,14)}/>
<path d="M142 244h76q8 8 0 14h-72q-8 8 0 14h72q8 8 0 14h-38" fill="none" ${st(B,11)}/><path d="M142 244h76q8 8 0 14h-72q-8 8 0 14h72q8 8 0 14h-38" fill="none" ${st(O,6)}/>
<path d="M244 296q-4 18-60 14v14" fill="none" ${st(D,14)}/><path d="M244 296q-4 18-60 14v14" fill="none" ${st(V,8)}/>`,
p:[[120,48,166,48,'Bouche'],[215,105,186,105,'Œsophage'],[205,160,205,160,'Estomac'],[74,150,100,155,'Foie (fabrique la bile)'],[100,196,136,182,'Vésicule biliaire'],[272,196,232,202,'Pancréas'],[180,265,180,265,'Intestin grêle'],[286,250,250,250,'Gros intestin (côlon)'],[140,322,178,322,'Rectum']]},
neurone:{t:'Le neurone',h:200,s:`<path d="M70 100L30 60M70 100L22 100M70 100L34 146M70 100L74 46M70 100L78 158M30 60L16 62M30 60L30 42M34 146L18 144M34 146L36 162" ${st(D,7)}/>
<circle cx="72" cy="100" r="30" fill="${V}" ${st(D)}/><circle cx="72" cy="100" r="11" fill="${D}"/><path d="M100 100H300" ${st(D,6)}/>
${[118,170,222].map(x=>`<rect x="${x}" y="88" width="42" height="24" rx="12" fill="${Y}" ${st('#C07A2C')}/>`).join('')}
<path d="M300 100L334 62M300 100L342 100M300 100L334 140" ${st(D,5)}/><g fill="${R}" ${st(B)}><circle cx="336" cy="60" r="7"/><circle cx="345" cy="100" r="7"/><circle cx="336" cy="142" r="7"/></g>`,
p:[[60,24,32,54,'Dendrites'],[108,140,88,122,'Corps cellulaire (soma)'],[72,100,72,100,'Noyau'],[284,60,284,96,'Axone'],[139,62,139,86,'Gaine de myéline'],[215,140,216,104,'Nœud de Ranvier'],[310,172,332,148,'Terminaisons nerveuses']]},
cycle:{t:'Hormones du cycle menstruel',h:230,s:`<rect x="35" y="15" width="155" height="165" fill="#FDF1F5"/><rect x="190" y="15" width="155" height="165" fill="#F3ECFC"/><path d="M35 15V180H345" fill="none" ${st(I,2)}/><path d="M190 15V180" ${st(B,2)} stroke-dasharray="5 5"/>
<path d="M36 150C100 148 130 130 158 78 172 50 184 60 192 100 205 145 225 130 260 105 290 90 320 120 344 152" fill="none" ${st('#C07A2C',4)}/>
<path d="M36 170C120 170 180 170 200 158 225 135 240 72 270 68 300 70 320 130 344 168" fill="none" ${st(D,4)}/><path d="M36 160C130 160 168 160 176 120L185 30L194 120C204 160 280 160 344 162" fill="none" ${st(B,3)}/>
${T(38,198,'J1')}${T(190,198,'J14')}${T(340,198,'J28')}`,
p:[[128,100,146,102,'Œstrogène'],[290,48,276,68,'Progestérone'],[212,34,188,34,'Pic de LH'],[190,215,190,200,'Ovulation'],[90,36,90,36,'Phase folliculaire'],[320,36,320,36,'Phase lutéale']]},
oeil:{t:"L'œil humain (coupe)",h:250,s:`<circle cx="195" cy="125" r="100" fill="${W}" ${st('#D9B7C6',7)}/><path d="M195 35a90 90 0 0 1 0 180" fill="none" ${st(R,8)}/>
<path d="M110 72Q62 125 110 178" fill="${S}" ${st(D,4)}/><path d="M112 78q10 16 10 30M112 172q10-16 10-30" fill="none" ${st(B,9)}/>
<ellipse cx="142" cy="125" rx="15" ry="33" fill="${Y}" ${st('#C07A2C',3)}/><circle cx="285" cy="122" r="6" fill="${B}"/>
<path d="M280 160L345 192" ${st('#C07A2C',18)}/><path d="M280 160L345 192" ${st(Y,12)}/><path d="M20 118L280 122" ${st('#C07A2C',1.5)} stroke-dasharray="6 5"/>`,
p:[[72,90,86,104,'Cornée'],[100,45,114,84,'Iris'],[120,125,120,125,'Pupille'],[160,72,148,96,'Cristallin'],[235,52,250,52,'Rétine'],[256,122,280,122,'Fovéa'],[252,170,276,159,'Tache aveugle'],[332,222,328,190,'Nerf optique']]},
anticorps:{t:'Un anticorps',h:220,s:`<path d="M168 200V120L100 50M192 200V120L260 50" fill="none" ${st(D,16)}/><path d="M168 200V120L100 50M192 200V120L260 50" fill="none" ${st(V,10)}/>
<path d="M124 76L100 50M236 76L260 50" ${st(B,16)}/><path d="M124 76L100 50M236 76L260 50" ${st(R,10)}/>
<path d="M146 126L92 76M214 126L268 76" ${st('#C07A2C',12)}/><path d="M146 126L92 76M214 126L268 76" ${st(Y,7)}/>
<path d="M78 28l16-10 14 14-10 16-18-4z" fill="${G}" ${st('#5F8A5F')}/><path d="M282 28l-16-10-14 14 10 16 18-4z" fill="${G}" ${st('#5F8A5F')}/>`,
p:[[140,40,116,60,'Région variable (pointes du Y)'],[215,175,196,175,'Région constante (pied)'],[50,34,78,32,'Antigène']]},
tolerance:{t:'Courbe de tolérance',h:230,s:`<rect x="60" y="20" width="70" height="160" fill="#F6E9F0"/><rect x="130" y="20" width="110" height="160" fill="#E4D6F7"/><rect x="240" y="20" width="70" height="160" fill="#F6E9F0"/>
<path d="M35 15V180H350" fill="none" ${st(I,2)}/><path d="M60 180C110 175 120 40 185 38 250 40 260 175 310 180" fill="none" ${st(B,4)}/><path d="M185 38V180" ${st(B,1.5)} stroke-dasharray="4 5"/>${T(195,222,'Facteur (ex. température)')}`,
p:[[185,24,185,38,'Optimum'],[185,120,185,120,'Préférendum'],[90,100,90,100,'Pessimum'],[60,196,60,182,'Minimum'],[310,196,310,182,'Maximum']]},
carbone:{t:'Le cycle du carbone',h:260,s:ar+`<rect x="10" y="10" width="340" height="44" rx="14" fill="${S}"/>${T(180,37,'Atmosphère : CO₂')}
<rect x="10" y="150" width="215" height="46" fill="${G}"/><path d="M225 150h125v60H225z" fill="#A9C6EA"/><path d="M10 196h215v14h125v40H10z" fill="#D8C3AE"/>
<path d="M50 150v-26" ${st('#8A5A3A',7)}/><circle cx="50" cy="112" r="20" fill="#8DBB8D"/><path d="M130 150v-30h14v14h16v-20h10v36z" fill="${V}" ${st(D)}/>${T(287,186,'Océan')}
<path d="M36 58V90" ${st(B,3)} marker-end="url(#a)"/><path d="M78 118V62" ${st(B,3)} marker-end="url(#a)"/><path d="M165 108V62" ${st(B,3)} marker-end="url(#a)"/><path d="M270 60V144" ${st(B,3)} marker-end="url(#a)"/><path d="M150 226V156" ${st(B,3)} marker-end="url(#a)"/>`,
p:[[20,76,34,76,'Photosynthèse'],[96,88,80,88,'Respiration et décomposition'],[184,88,167,88,'Combustion (énergies fossiles)'],[290,102,272,102,'Dissolution dans l\'océan'],[170,212,152,212,'Extraction du carbone fossile'],[60,230,60,230,'Lithosphère : plus grand réservoir']]},
azote:{t:"Le cycle de l'azote",h:260,s:ar+`<rect x="110" y="10" width="140" height="40" rx="14" fill="${S}"/>${T(180,35,'N₂ (78 % de l\'air)')}
<rect x="10" y="110" width="110" height="40" rx="14" fill="${Y}"/>${T(65,135,'NH₃ / NH₄⁺')}<rect x="240" y="110" width="110" height="40" rx="14" fill="${R}"/>${T(295,135,'NO₂⁻ puis NO₃⁻')}<rect x="110" y="205" width="140" height="40" rx="14" fill="${G}"/>${T(180,230,'Plantes, animaux')}
<path d="M125 52L75 104" ${st(B,3)} marker-end="url(#a)"/><path d="M124 130H234" ${st(B,3)} marker-end="url(#a)"/><path d="M285 106L238 54" ${st(B,3)} marker-end="url(#a)"/><path d="M285 154L240 202" ${st(B,3)} marker-end="url(#a)"/><path d="M118 202L72 154" ${st(B,3)} marker-end="url(#a)"/>`,
p:[[84,72,98,78,'Fixation (bactéries)'],[180,112,180,128,'Nitrification (bactéries)'],[280,74,264,82,'Dénitrification (bactéries)'],[282,184,264,178,'Assimilation par les plantes'],[78,186,96,178,'Décomposition des déchets']]}
};
const geo={
durable:{t:'Le développement durable',h:270,s:`<g ${st(W,3)}><circle cx="180" cy="95" r="78" fill="#A9CBA9" fill-opacity=".75"/><circle cx="130" cy="175" r="78" fill="${O}" fill-opacity=".75"/><circle cx="230" cy="175" r="78" fill="${V}" fill-opacity=".8"/></g>`,
p:[[180,50,180,50,'Écologie'],[90,200,90,200,'Social'],[270,200,270,200,'Économie'],[130,122,130,122,'Vivable'],[230,122,230,122,'Viable'],[180,215,180,215,'Équitable'],[180,150,180,150,'Durable']]},
lignes:{t:'Les lignes remarquables (21 juin)',h:270,s:ar+`<clipPath id="g"><circle cx="150" cy="135" r="100"/></clipPath><circle cx="150" cy="135" r="100" fill="${S}"/><g clip-path="url(#g)"><path d="M50 30H150V240H50z" fill="${D}" opacity=".35"/></g>
<g transform="rotate(23.5 150 135)"><path d="M150 18V252" ${st(B,2.5)} stroke-dasharray="6 5"/><path d="M50 135H250" ${st(B,3.5)}/><path d="M58 95H242M58 175H242" ${st('#C07A2C',2.5)}/><path d="M110 43H190M110 227H190" ${st(D,2.5)}/></g><circle cx="150" cy="135" r="100" fill="none" ${st(I,2)}/>
${[70,115,160,205].map(y=>`<path d="M350 ${y}H275" ${st('#E0B040',4)} marker-end="url(#a)"/>`).join('')}${T(314,48,'Soleil')}`,
p:[[208,20,197,30,'Pôle Nord'],[86,40,150,36,'Cercle polaire arctique'],[30,58,82,64,'Tropique du Cancer'],[24,98,60,96,'Équateur'],[20,150,52,136,'Tropique du Capricorne'],[52,232,92,214,'Cercle polaire antarctique'],[90,258,103,241,'Pôle Sud']]},
globe:{t:'La structure interne de la Terre',h:235,s:`<g ${st(W,2)}><path d="M20 215a160 160 0 0 1 320 0z" fill="#8A5A3A"/><path d="M32 215a148 148 0 0 1 296 0z" fill="${R}"/><path d="M95 215a85 85 0 0 1 170 0z" fill="#E99A5B"/><path d="M140 215a40 40 0 0 1 80 0z" fill="${Y}"/></g>
<path d="M66 160q12-34 36-46M294 160q-12-34-36-46" fill="none" ${st(B,3)} stroke-dasharray="5 6"/>`,
p:[[180,60,180,60,'Croûte'],[180,98,180,98,'Manteau (convection)'],[180,150,180,150,'Noyau externe (liquide)'],[180,195,180,195,'Noyau interne (solide)']]},
plaques:{t:'Dorsale et subduction',h:230,s:ar+`<rect x="0" y="70" width="360" height="160" fill="#F6C9A2"/><path d="M0 62h225v20H0z" fill="${S}"/><path d="M0 92L98 84 110 70 122 84 225 92 310 190 296 204 214 112H0z" fill="${B}"/><path d="M222 92L240 70 262 66 280 30 298 66 360 62V120H250z" fill="#B7936F" ${st('#8A5A3A')}/>
<path d="M280 32L276 160" ${st('#D8432F',4)} stroke-dasharray="2 6"/><path d="M110 170V88" ${st('#D8432F',5)}/><path d="M92 150H40" ${st(B,3)} marker-end="url(#a)"/><path d="M128 150H182" ${st(B,3)} marker-end="url(#a)"/>`,
p:[[110,48,110,68,'Dorsale'],[55,102,55,102,'Croûte océanique'],[205,48,223,90,'Fosse océanique'],[262,178,286,184,'Plaque qui plonge (subduction)'],[310,24,284,32,'Volcan'],[330,92,330,92,'Croûte continentale'],[150,175,150,152,'Mouvements de convection'],[50,205,50,205,'Asthénosphère']]},
seisme:{t:"Naissance d'un séisme",h:220,s:`<path d="M20 70H340V205H20z" fill="#D8C3AE"/><path d="M20 62H340v14H20z" fill="#8DBB8D"/><path d="M225 62L150 205" ${st(B,4)}/>${[22,44,66,88].map(r=>`<circle cx="188" cy="133" r="${r}" fill="none" ${st('#D8432F',2)} opacity="${1-r/110}"/>`).join('')}<circle cx="188" cy="133" r="7" fill="#D8432F"/><circle cx="188" cy="64" r="7" fill="${B}"/><path d="M188 70V126" ${st(I,1.5)} stroke-dasharray="4 4"/>`,
p:[[188,36,188,60,'Épicentre'],[226,140,194,134,'Hypocentre (foyer)'],[130,190,156,192,'Faille'],[90,130,104,130,'Ondes sismiques']]},
volcan:{t:"Coupe d'un volcan",h:270,s:`<g fill="#CDBCC8"><circle cx="150" cy="34" r="20"/><circle cx="180" cy="26" r="25"/><circle cx="210" cy="36" r="19"/></g><path d="M20 170L165 62h30L340 170z" fill="#A98B9B" ${st(I)}/><path d="M60 170L170 78M300 170L190 78M100 170L174 100M260 170L186 100" ${st('#7D6070',2)}/><path d="M0 170H360V270H0z" fill="#D8C3AE"/>
<path d="M180 230V62M180 150L112 112" ${st('#D8432F',9)}/><ellipse cx="180" cy="236" rx="75" ry="26" fill="#D8432F"/><path d="M190 64Q240 90 282 128" fill="none" ${st('#E9743B',7)}/><circle cx="120" cy="50" r="5" fill="${I}"/><circle cx="245" cy="42" r="6" fill="${I}"/><circle cx="235" cy="68" r="4" fill="${I}"/>`,
p:[[180,238,180,238,'Chambre magmatique'],[204,180,184,180,'Cheminée principale'],[150,72,172,64,'Cratère'],[86,92,110,110,'Cône secondaire'],[300,108,272,118,'Coulée de lave'],[180,26,180,26,'Nuage de gaz et de cendres'],[270,36,250,40,'Bombe volcanique']]},
sol:{t:"Les horizons d'un sol",h:250,s:`<rect x="60" y="30" width="240" height="18" fill="#C9853F"/><rect x="60" y="48" width="240" height="46" fill="#5E3A2A"/><rect x="60" y="94" width="240" height="56" fill="#A5673F"/><path d="M60 150H300V196H60z" fill="#C9A98A"/><path d="M60 196H300V240H60z" fill="#A9A2A8"/><g fill="#A9A2A8">${[[85,170],[130,180],[175,165],[220,182],[265,170],[110,128],[240,134]].map(p=>`<path d="M${p[0]} ${p[1]}l12-9 13 5-3 12-15 3z"/>`).join('')}</g><path d="M95 30q-6-14 4-22M150 30v-20M210 30q8-10 2-20" ${st('#6E9A6E',4)} fill="none"/><path d="M150 40q-8 26 4 50M210 40q8 20-6 44" fill="none" ${st('#E9D8C4',2)}/>`,
p:[[40,38,64,38,'Litière'],[320,70,296,70,'Horizon A (humus)'],[40,120,64,120,'Horizon B (accumulation)'],[320,172,296,172,'Horizon C (roche-mère altérée)'],[40,220,64,220,'Roche-mère']]},
plis:{t:'Un relief plissé (type Jura)',h:210,s:`<rect x="0" y="165" width="360" height="45" fill="${O}"/>${[[0,'#A9C6EA'],[18,Y],[36,'#C9B3EC']].map(([d,c])=>`<path d="M0 ${95+d}C40 ${95+d} 50 ${40+d} 90 ${40+d}S140 ${115+d} 180 ${115+d} 230 ${40+d} 270 ${40+d} 320 ${95+d} 360 ${95+d}V${165}H0z" fill="${c}" ${st(W,2)}/>`).join('')}<path d="M262 40l8 60 8-60z" fill="#fff" ${st(B)}/>`,
p:[[90,24,90,42,'Anticlinal (mont)'],[180,92,180,114,'Synclinal (val)'],[298,30,274,52,'Cluse (coupe l\'anticlinal)'],[60,188,60,188,'Socle']]},
eau:{t:"Le cycle de l'eau",h:240,s:ar+`<rect width="360" height="240" rx="14" fill="#F3F7FD"/><path d="M0 175H175L150 240H0z" fill="#A9C6EA"/><path d="M175 175Q230 165 260 120L300 62 360 130V240H150z" fill="#A9CBA9"/>
<g fill="#CDBCC8"><circle cx="70" cy="50" r="17"/><circle cx="95" cy="42" r="21"/><circle cx="122" cy="52" r="15"/><circle cx="262" cy="40" r="15"/><circle cx="285" cy="32" r="19"/><circle cx="310" cy="40" r="14"/></g>
<path d="M45 165V78" ${st('#D8432F',4)} marker-end="url(#a)"/><path d="M115 78V162" ${st(D,4)} marker-end="url(#a)"/><path d="M150 40H236" ${st('#5F8A5F',4)} marker-end="url(#a)"/><path d="M322 58L340 96" ${st(D,4)} marker-end="url(#a)"/><path d="M225 148V78" ${st('#D8432F',4)} marker-end="url(#a)"/><path d="M268 142Q230 190 178 192" fill="none" ${st('#4C82C4',5)} marker-end="url(#a)"/>`,
p:[[25,120,43,120,'Évaporation des océans (85 %)'],[136,120,118,120,'Pluie sur les océans (75 %)'],[192,22,192,38,'Transport par les vents'],[205,112,223,112,'Évaporation des continents (15 %)'],[345,62,330,76,'Pluie sur les continents (25 %)'],[258,196,232,180,"Retour par les cours d'eau"]]},
montagne:{t:"Étagement d'une montagne tempérée",h:240,s:`<clipPath id="m"><path d="M20 225L180 15 340 225z"/></clipPath><g clip-path="url(#m)"><rect width="360" height="70" fill="#EAF3FD"/><rect y="70" width="360" height="38" fill="#BFE0C2"/><rect y="108" width="360" height="40" fill="#5F8A5F"/><rect y="148" width="360" height="38" fill="#93B77A"/><rect y="186" width="360" height="44" fill="#D9C46A"/></g><path d="M20 225L180 15 340 225z" fill="none" ${st(I,2)}/>`,
p:[[180,52,180,52,'Neiges éternelles'],[180,90,180,90,'Prairies alpines'],[180,128,180,128,'Forêts de conifères'],[180,167,180,167,'Forêts mixtes'],[180,206,180,206,'Forêts de feuillus']]},
transition:{t:'La transition démographique',h:240,s:`<path d="M35 15V195H350" fill="none" ${st(I,2)}/><path d="M105 20V195M185 20V195M265 20V195" ${st('#CDB3C6',1.5)} stroke-dasharray="5 5"/>
<path d="M37 48H195C225 48 228 150 268 158L345 162" fill="none" ${st('#5F8A5F',4)}/><path d="M37 52H95C135 52 125 160 185 164H345" fill="none" ${st('#D8432F',4)}/><path d="M37 190H95C130 188 150 82 195 78 225 82 235 186 275 190H345" fill="none" ${st(D,3)} stroke-dasharray="7 5"/>${T(70,214,'Phase 1')}${T(145,214,'Phase 2')}${T(225,214,'Phase 3')}${T(306,214,'Phase 4')}`,
p:[[205,30,195,46,'Natalité'],[92,108,130,108,'Mortalité'],[164,130,152,120,'Accroissement naturel']]}
};
window.FIGS={bio,geo};
window.figSvg=function(f,mode,cur){ // mode: 'leg' | 'quiz'
  const n=f.p.map((p,i)=>{const on=mode==='quiz'&&i===cur,dim=mode==='quiz'&&!on;
    const line=(Math.abs(p[0]-p[2])+Math.abs(p[1]-p[3])>14)?`<line x1="${p[0]}" y1="${p[1]}" x2="${p[2]}" y2="${p[3]}" stroke="#4A1830" stroke-width="1.6"/><circle cx="${p[2]}" cy="${p[3]}" r="2.6" fill="#4A1830"/>`:'';
    return `<g opacity="${dim?.35:1}">${line}<circle cx="${p[0]}" cy="${p[1]}" r="${on?14:10.5}" fill="${on?'#7A1F45':'#fff'}" stroke="#7A1F45" stroke-width="2"/><text x="${p[0]}" y="${p[1]+4.5}" text-anchor="middle" font-size="${on?15:12.5}" font-weight="700" fill="${on?'#fff':'#7A1F45'}">${i+1}</text></g>`}).join('');
  return `<svg class="fig" viewBox="0 0 360 ${f.h}" role="img" aria-label="${f.t}">${f.s}${n}</svg>`;
};
/* Stickers */
const F=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><circle cx="-8" r="2.6" fill="#4A1830"/><circle cx="8" r="2.6" fill="#4A1830"/><path d="M-4 5q4 5 8 0" fill="none" stroke="#4A1830" stroke-width="2" stroke-linecap="round"/><circle cx="-14" cy="6" r="3.6" fill="#F08FA8" opacity=".7"/><circle cx="14" cy="6" r="3.6" fill="#F08FA8" opacity=".7"/></g>`;
const K={
noeud:`<path d="M46 52C20 24 8 38 12 56s22 18 34 4zM54 52C80 24 92 38 88 56s-22 18-34 4z" fill="#8E2450"/><path d="M44 60L30 90l12-4 6 8 4-32zM56 60l14 30-12-4-6 8-4-32z" fill="#7A1F45"/><rect x="42" y="44" width="16" height="20" rx="7" fill="#A93A66"/><path d="M20 44q8 4 18 12M80 44q-8 4-18 12" stroke="#C46A8C" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
livre:`<path d="M50 28C38 18 20 18 12 24v52c10-6 26-5 38 4 12-9 28-10 38-4V24c-8-6-26-6-38 4z" fill="#fff" stroke="#6B4AA0" stroke-width="4" stroke-linejoin="round"/><path d="M50 28v52" stroke="#6B4AA0" stroke-width="3"/><path d="M21 36q12-3 20 3M21 47q12-3 20 3M60 39q8-6 20-3M60 50q8-6 20-3" stroke="#C9B3EC" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M66 66c-7-6-3-12 1-9 4-3 8 3-1 9z" fill="#A93A66"/>`,
cerise:`<path d="M34 62C38 38 50 24 66 16M66 62C66 42 66 30 66 16" stroke="#5F8A5F" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M66 18c10-12 24-8 28-2-8 8-20 10-28 2z" fill="#8DBB8D"/><circle cx="32" cy="70" r="19" fill="#8E2450"/><circle cx="68" cy="70" r="19" fill="#A93A66"/>${F(32,70,.75)}${F(68,70,.75)}`,
papillon:`<path d="M48 50C30 14 6 20 10 42c2 14 22 16 38 10zM52 50c18-36 42-30 38-8-2 14-22 16-38 10z" fill="#C9B3EC" stroke="#6B4AA0" stroke-width="3"/><path d="M48 54C28 54 18 66 24 78c8 10 22-4 24-22zM52 54c20 0 30 12 24 24-8 10-22-4-24-22z" fill="#EDC3D2" stroke="#8E2450" stroke-width="3"/><rect x="46.5" y="36" width="7" height="42" rx="3.5" fill="#4A1830"/><path d="M48 38q-4-14-12-16M52 38q4-14 12-16" stroke="#4A1830" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
etoile:`<path d="M50 10l12 25 27 4-20 19 5 28-24-13-24 13 5-28-20-19 27-4z" fill="#F8D98A" stroke="#D9A83C" stroke-width="3" stroke-linejoin="round"/>${F(50,52)}`,
latte:`<path d="M26 34h48l-6 54H32z" fill="#F3D9C6" stroke="#8A5A3A" stroke-width="3" stroke-linejoin="round"/><path d="M29 52h42l-3 34H32z" fill="#C99A7A"/><rect x="21" y="24" width="58" height="11" rx="5" fill="#8E2450"/><path d="M56 24L64 6" stroke="#6B4AA0" stroke-width="5" stroke-linecap="round"/>${F(50,68)}`,
couronne:`<path d="M14 74L10 32l22 18 18-30 18 30 22-18-4 42z" fill="#F8D98A" stroke="#D9A83C" stroke-width="3" stroke-linejoin="round"/><rect x="14" y="72" width="72" height="11" rx="5" fill="#8E2450"/><circle cx="50" cy="20" r="5" fill="#A93A66"/><circle cx="10" cy="32" r="4.5" fill="#C9B3EC"/><circle cx="90" cy="32" r="4.5" fill="#C9B3EC"/>`,
fleur:`<g fill="#EDC3D2" stroke="#C46A8C" stroke-width="2.5">${[0,72,144,216,288].map(a=>`<ellipse cx="50" cy="26" rx="16" ry="19" transform="rotate(${a} 50 50)"/>`).join('')}</g><circle cx="50" cy="50" r="18" fill="#F8D98A"/>${F(50,49,.85)}`,
lune:`<path d="M62 10A42 42 0 1 0 90 66 34 34 0 1 1 62 10z" fill="#C9B3EC" stroke="#6B4AA0" stroke-width="3" stroke-linejoin="round"/><path d="M78 22l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#F8D98A"/><path d="M25 58q4 4 8 0M42 66q4 4 8 0" stroke="#4A1830" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
lettre:`<rect x="12" y="26" width="76" height="52" rx="6" fill="#FFF6F9" stroke="#8E2450" stroke-width="3.5"/><path d="M14 30l36 28 36-28" fill="none" stroke="#8E2450" stroke-width="3.5" stroke-linejoin="round"/><path d="M50 72c-18-13-10-26 0-18 10-8 18 5 0 18z" fill="#A93A66"/>`,
mito:`<ellipse cx="50" cy="52" rx="42" ry="27" fill="#EDC3D2" stroke="#8E2450" stroke-width="4" transform="rotate(-12 50 52)"/><path d="M16 60l8-14 8 16 8-18M62 60l8-18 6 14 8-16" fill="none" stroke="#C46A8C" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>${F(50,52,1.1)}`,
helice:`<path d="M34 10C34 34 66 34 66 52S34 70 34 92" fill="none" stroke="#8E2450" stroke-width="7" stroke-linecap="round"/><path d="M66 10C66 34 34 34 34 52S66 70 66 92" fill="none" stroke="#9B7BD0" stroke-width="7" stroke-linecap="round"/><path d="M39 20h22M43 62h14M39 82h22M41 42h18" stroke="#F0A9BE" stroke-width="5" stroke-linecap="round"/>`,
champi:`<path d="M34 54h32l4 30q-20 10-40 0z" fill="#FFF3E6" stroke="#8A5A3A" stroke-width="3" stroke-linejoin="round"/><path d="M8 56C8 26 28 12 50 12s42 14 42 44c-24 8-60 8-84 0z" fill="#8E2450"/><g fill="#fff"><circle cx="34" cy="34" r="7"/><circle cx="60" cy="26" r="5.5"/><circle cx="74" cy="44" r="6.5"/><circle cx="50" cy="46" r="4"/></g>${F(50,70,.9)}`,
terre:`<circle cx="50" cy="50" r="39" fill="#BBD3F2" stroke="#6B4AA0" stroke-width="4"/><path d="M18 34c12-18 30-10 28 0s-18 4-16 16-8 8-16 0c0-6 1-11 4-16zM62 18c14 2 22 14 25 26-10 4-20-2-24-10s-6-12-1-16zM60 88c0-12 8-20 24-18-4 8-14 16-24 18z" fill="#A9CBA9"/>${F(50,54,1.15)}`,
volcan:`<path d="M10 86L36 34h28l26 52z" fill="#B79AD9" stroke="#6B4AA0" stroke-width="3.5" stroke-linejoin="round"/><path d="M36 34h28l5 11c-4 8-9 0-12 5s-8 9-11 1-9 1-15-6z" fill="#D8567A"/><path d="M42 26q-8-12 2-16 6-8 14 0 12 2 4 16z" fill="#F5D6E0"/>${F(50,68)}`,
montagne:`<path d="M6 84L38 26l16 26 10-14 30 46z" fill="#A98FD0" stroke="#6B4AA0" stroke-width="3.5" stroke-linejoin="round"/><path d="M38 26l10 16-7 5-6-5-6 7-4-1z" fill="#fff"/>${F(46,68,.95)}`,
nuage:`<path d="M26 72a18 18 0 0 1-2-36 24 24 0 0 1 45-6 21 21 0 0 1 7 42z" fill="#fff" stroke="#9B7BD0" stroke-width="3.5"/>${F(49,54)}<path d="M34 80l-3 9M50 80l-3 9M66 80l-3 9" stroke="#9BBDE8" stroke-width="4" stroke-linecap="round"/>`
};
window.sticker=(id,cls='')=>`<svg class="stk ${cls}" viewBox="0 0 100 100" aria-hidden="true">${K[id]||''}</svg>`;
window.STK=K;
})();
