import re,sys,json
R='site/'
A={4:[[70,185,90,290,50,.35],[228,185,228,255,40,.35]],44:[[75,200,100,290,50,.35],[232,200,232,285,40,.35]],10:[[60,130,40,290,60,.25],[255,150,262,270,34,.25]],70:[[70,150,40,260,60,.3],[240,150,262,240,30,.3]],
14:[[112,235,112,295,28,.6],[249,235,249,263,18,.7],[80,120,10,30,60,.25],[255,70,240,5,34,.25]],18:[[215,110,115,20,70,.7]],24:[[140,50,30,180,70,.55,.7]],50:[[130,60,25,160,60,.55,.7]],28:[[190,60,250,110,40,.7]],
30:[[85,60,5,110,40,1,1.1],[80,80,50,180,40,1,1.1]],38:[[155,85,155,5,110,.25,1.2]],48:[[105,60,80,0,50,.35],[60,190,5,240,50,.4]],58:[[60,80,30,10,60,.25],[240,80,265,10,60,.25],[50,130,28,185,44,.5],[265,115,280,165,40,.5]],
60:[[75,150,5,218,45,.9,.9],[80,165,65,268,45,.9,.9]],64:[[35,120,12,25,20,.5],[245,60,245,10,18,.5]],68:[[70,190,60,285,80,.3],[230,190,220,285,80,.3],[150,50,150,0,120,.2]],
6:[[60,120,5,180,50,.35],[235,120,292,180,50,.35],[150,180,150,238,70,.4]],9:[[150,195,150,240,26,.7]],13:[[150,205,150,248,60,.3]],23:[[150,190,150,245,50,.4]],29:[[60,50,90,5,50,.5,1.1],[255,90,290,60,40,.5,1.1],[60,140,30,180,50,.5,1.1]],
39:[[95,60,30,30,40,.4,.7],[215,60,265,25,40,.4,.7],[150,150,150,210,40,.5]],53:[[205,150,207,245,46,.7]],56:[[150,200,150,245,180,.12]],59:[[130,90,130,5,110,.25,1.3],[60,120,15,70,50,.35,1.3],[240,110,285,60,50,.35,1.3]],
73:[[120,190,145,230,60,.3],[240,190,245,220,50,.3]],76:[[280,110,292,175,34,.6,1.6]],79:[[195,180,200,248,70,.2]],7:[[55,120,15,30,50,.35],[105,60,92,0,34,.35]],37:[[50,100,8,20,40,.35],[95,55,82,5,30,.35]],61:[[30,45,20,0,50,.3,1.4],[240,140,250,110,60,.3,1.4]]}
K={2:[.2,2.9,2,.42],5:[.22,2.5,1.8,.42],12:[.16,2.2,1.7,.36],15:[.08,1.7,1.4,.2],22:[.07,1.6,1.3,.18],25:[.24,2.6,2.2,.45],32:[.14,2.1,1.6,.32],35:[.24,2.4,1.8,.45],42:[.22,2.4,1.8,.42],45:[.07,1.7,1.4,.18],52:[.15,2,1.7,.34],55:[.24,2.4,1.8,.45],62:[.2,2,2.2,.38],65:[.26,2.6,1.9,.45],72:[.2,2.4,2.3,.42],75:[.24,2.3,2,.45]}
M=[1,4,7,8,9,10,15,20,21,22,23,24,33,36,37,40,44,45,46,50,57,64,66,69,70,74,76,79];N=[0,2,3,10,11,12,17,19,25,29,30,31,32,33,38,40,41,49,53,59,61,71,72,76]
f=R+'canlan.js';s=open(f).read();J=lambda v:json.dumps(v,separators=(',',':')).replace('0.','.')
s=re.sub(r"// yeni80\n.*?// yeni80 son\n",'',s,flags=re.S)
ek='// yeni80\nObject.assign(AEK,{'+',\n '.join(f'{k+86}:{J(v)}' for k,v in A.items())+'});\nObject.assign(KEK,{'+','.join(f'{k+86}:{J(v)}' for k,v in K.items())+'});\nfor(const n of['+','.join(str(k+86) for k in M)+'])METAL.add(n);for(const n of['+','.join(str(k+86) for k in N)+'])NABIZ.add(n);\n// yeni80 son\n'
i=s.index('const parilti=');s=s[:i]+ek+s[i:];open(f,'w').write(s)
f=R+'gfx.js';s=open(f).read();s=re.sub(r"// isik80\n.*?// isik80 son\n",'',s,flags=re.S)
ek=r'''// isik80
{const AL='#ffd76a',BZ='#a8ecff',ay=(col,b)=>(c,i,t)=>pir(c,t,col,AYK,b),yk=(col,N=[[78,240],[108,258],[134,254]])=>(c,i,t)=>pir(c,t,col,N,8),par=(col,x,y,r,a=.18)=>(c,i,t)=>gl_(c,col,x,y,r,a+a*.4*Math.sin(t*3.2)),
 tac=(c,i,t)=>tepe(i,(x,y)=>pir(c,t,BZ,[[x-62,y-44],[x+2,y-84],[x+66,y-46],[x+4,y-26]],11)),buh=(X,Y)=>(c,i,t)=>{for(let j=0;j<5;j++){const q=(t*.7+j/5)%1;gl_(c,'#dfe6f2',X-q*30+Math.sin(j*9)*6,Y-q*44,8+q*16,.32*(1-q))}},
 lav=(c,i,t)=>{gl_(c,'#ff5a1c',140,296,66,.16+.06*Math.sin(t*4));kor(c,t,76,300,128,40,'#ff7a1c',5)};
Object.assign(IS,{acc_buz_kristali_krampon_y:ay(BZ),acc_elmas_krampon_y:ay('#d8e4ff'),acc_sivri_buzul_krampon_y:ay(BZ),acc_kanatli_krampon_y:ay(AL),acc_altin_ejder_krampon_y:ay(AL),acc_yildizli_krampon_y:ay(AL,8),acc_yildiz_krampon_y:ay(AL,8),acc_gokkusagi_krampon_y:ay('#ffb0f0',8),
 acc_foton_krampon_y:par('#25d9ee',140,294,64),acc_neon_krampon_y:par('#6dffb0',140,294,60,.14),acc_catlak_lav_krampon_y:lav,acc_ates_krampon_y:lav,acc_zehirli_toksik_krampon_y(c,i,t){gl_(c,'#a6ee2a',140,300,62,.16);kab(c,t,76,296,120,60,'#a6ee2a')},
 acc_plazma_krampon_y(c,i,t){simsekCiz(c,t,70,262,130,34,'rgba(150,120,255,.6)','#fff')},
 acc_elmas_tac_y:tac,acc_kralice_taci_y:tac,acc_kraliyet_kaski_y(c,i,t){tepe(i,(x,y)=>pir(c,t,AL,[[x-30,y+6],[x+36,y-6],[x+4,y+34]],9))},acc_saray_sarigi_y(c,i,t){tepe(i,(x,y)=>pir(c,t,'#8ac8ff',[[x+22,y-26],[x-40,y-22]],10))},
 acc_siber_kabuto_y(c,i,t){tepe(i,(x,y)=>gl_(c,'#3fd8ff',x+14,y-2,58,.24+.08*Math.sin(t*3)))},acc_seytan_boynuzu_y(c,i,t){const k=KAFA[CH[i].no];kor(c,t,k[0]+34,k[1]-62,72,44,'#ff7a1c',5)},
 acc_buyulu_sapka_y(c,i,t){tepe(i,(x,y)=>{for(let j=0;j<7;j++){const a=t*.9+j*TAU/7,X=x+Math.cos(a)*78,Y=y-40+Math.sin(a)*15-(j%3)*13;gl_(c,j%2?'#c89aff':'#ffe27a',X,Y,7+2*Math.sin(t*5+j),.75)}})},
 acc_buharli_kask_y(c,i,t){const k=KAFA[CH[i].no];buh(k[0]-6,k[1]-34)(c,i,t)},acc_buharli_sapka_y(c,i,t){const k=KAFA[CH[i].no];buh(k[0]-4,k[1]-44)(c,i,t)},acc_buharli_kuyruk_y:buh(-26,186),
 acc_kizil_anka_kuyrugu_y(c,i,t){kor(c,t,-34,206,96,74,'#ff9a2a',7)},acc_volkan_kuyrugu_y(c,i,t){kor(c,t,-34,176,46,60,'#ff7a1c',6)},acc_alevli_ejder_kuyrugu_y(c,i,t){kor(c,t,-34,204,48,58,'#ff7a1c',5)},
 acc_simsekli_kaplan_kuyrugu_y(c,i,t){simsekCiz(c,t,-30,172,100,80,'rgba(255,220,110,.55)','#fff')},acc_kozmik_kuyruk_y:yk('#c89aff',[[-14,196],[22,236],[52,250]]),acc_kristal_kuyrugu_y:yk(BZ,[[-22,190],[8,214],[40,244]]),
 acc_isik_kuyrugu_y(c,i,t){gl_(c,'#bfefff',10,212,70,.2+.07*Math.sin(t*2.6));pir(c,t,BZ,[[-18,190],[14,220],[44,246]],8)},acc_golge_kuyrugu_y(c,i,t){for(let j=0;j<6;j++){const q=(t*.45+j/6)%1;gl_(c,'#6a5aff',-20+j*17+Math.sin(t*2+j)*5,284-q*62,9+q*9,.34*(1-q))}},
 acc_elmas_gerdanlik_y:yk('#d8e4ff'),acc_elmas_yaka_y:yk('#d8e4ff'),acc_elmas_kolye_y:yk(BZ),acc_buzul_yakasi_y:yk(BZ,[[54,232],[92,248],[146,236],[118,268]]),acc_altin_zincir_y:yk(AL),acc_antik_misir_yakasi_y:yk(AL,[[62,246],[104,272],[146,250]]),acc_altin_aslan_yakasi_y:yk(AL,[[100,262],[128,252]]),
 acc_gokkusagi_yakasi_y:yk('#ffb0f0'),acc_sihirli_yaka_y:yk('#d09aff',[[70,240],[112,280],[136,246]]),acc_doga_yakasi_y:yk('#9cff8a'),acc_buyucu_yakasi_y:yk('#d09aff'),
 acc_ates_yakasi_y(c,i,t){kor(c,t,52,246,96,46,'#ff9a2a',6)},acc_aura_yakasi_y:par('#9adcff',108,242,62),acc_matris_yaka_y:par('#25d9ee',112,252,46),acc_cyber_yaka_y:par('#58b8ff',112,256,50),acc_filament_yaka_y:par('#d05aff',116,252,46),
 acc_elektrikli_plazma_yakasi_y(c,i,t){gl_(c,'#58b8ff',118,240,70,.18+.08*Math.sin(t*3.4));simsekCiz(c,t,60,222,90,36,'rgba(90,190,255,.55)','#fff')},acc_roket_yakasi_y:par('#ff8a3a',116,252,40)})}
// isik80 son
'''
i=s.index('function aksIsik(');s=s[:i]+ek+s[i:];open(f,'w').write(s)
