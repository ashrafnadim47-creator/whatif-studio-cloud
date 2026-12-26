import sys; sys.path.insert(0,'tools'); from sfx import *
start('public/vo.wav')
def skip(t, name='Skip button', g=0):   # the signature: soft click, small power-down, air
    hit(t,'click-button-firm',-9+g,name); hit(t+.03,'faller-1s-soft',-19+g,None,b=.7,fo=.3); hit(t+.05,'pop-small-out',-20+g,None)
def blink(t): hit(t,'whoosh-fast-soft',-16,'Blink'); hit(t+.36,'reverse-whoosh-short-soft',-22,None)
def back(t, name): hit(t,'digital-power-up',-22,name,b=1.2,fo=.3); hit(t+.05,'shimmer-short-soft',-20,None)
# the button
place(0,3.3,'chirping_birds_2',-30,'Morning birds'); hit(.35,'shimmer-medium-soft',-24,'New baby'); hit(2.14,'zip-in-soft',-20,'Close look'); hit(2.35,'tone-ding-mid',-22,'Button glows'); skip(3.76)
place(4.2,8.9,'time-clock',-26,'Kitchen clock'); 
for i in range(5): hit(4.35+i*.92,'foley-fabric-slide',-19,'Mopping' if i==0 else None,pitch=.8+.06*(i%2))
hit(6.88,'shimmer-long-soft',-21,'He floats away'); hit(6.9,'whoosh-slow-soft',-20,None)
# one day
place(8.95,10.85,'engine_3',-23,'Bus',hi=1800); skip(10.24); blink(10.74); hit(11.2,'props-shop-bell',-22,'School bell')
hit(12.7,'writing-chalk-write',-22,'Teacher writes',b=1.0); place(11.4,14.3,'time-clock',-26,'Class clock'); skip(13.78); blink(14.3); place(14.75,16,'chirping_birds_1',-27,'School yard'); hit(15.1,'foley-paper-touch',-19,'Bites his lunch')
place(16.0,16.95,'mechanical-ratchet-light',-23,'Dentist drill',hi=6000); skip(16.95); place(17.52,18.42,'rain_2',-18,'Rain',fi=.03,fo=.05); skip(17.98,None); place(18.42,19.95,'chirping_birds_3',-27,'Street')
for i,t in enumerate((19.0,19.15,19.3,19.45,19.55)): hit(t,'click-button-medium',-13,'Everyone skips' if i==0 else None,pitch=.9+.07*i)
place(19.95,20.95,'celebration-applause-big',-23,'Goal, the crowd cheers',fi=.03,fo=.06); hit(20.9,'whoosh-fast-soft',-19,None); hit(21.2,'chirping_birds_3',-24,'Ice cream',b=.8); hit(21.9,'whoosh-fast-soft',-19,None)
for t in (22.05,22.68): hit(t,'move-spring',-17,'Bed jumps' if t<22.1 else None)
steps(23.0,26.0,'gravel',-16,'Runs through his life',dt=.19); hit(23.0,'whoosh-medium-medium',-16,'Life rushes by'); hit(24.3,'whoosh-medium-soft',-17,None); hit(25.3,'whoosh-fast-medium',-17,None)
# the joke
place(26.2,31.65,'chirping_birds_1',-28,'School yard'); hit(28.25,'pop-medium-in',-19,'Funny part'); hit(29.05,'laughing_3',-23,'He laughs at his own joke',b=1.2,fo=.3); skip(31.62,'His friend skips'); hit(31.75,'bass-808-short',-17,'Empty eyes')
place(31.8,39.05,'wind_1',-31,'Nobody there'); hit(36.75,'swish-soft',-18,'Waves a hand'); hit(37.1,'swish-soft',-19,None,pitch=1.1); hit(37.95,'notification-failure-deflate',-21,'Skipped')
# mum and dinner
steps(39.15,40.95,'gravel',-15,'Runs home',dt=.21); place(41.0,42.95,'time-clock',-26,'Kitchen'); steps(40.98,41.5,'wood',-17,None,dt=.2)
for i in range(5): hit(41.2+i*.63,'foley-glass-touch',-22,'Stirs the bowl' if i==0 else None,pitch=.85+.05*(i%2))
hit(43.05,'whoosh-medium-soft',-17,'She turns'); hit(43.6,'bass-808-short',-14,'Empty eyes')
place(44.8,51.95,'clock_tick_1',-22,'The only sound at dinner'); 
for i,t in enumerate((45.3,46.5,47.3,48.0,49.2,50.6,51.4)): hit(t,'foley-glass-touch',-19,'Forks' if i==0 else None,pitch=1.0+.06*(i%3))
skip(50.12,'He skips too'); hit(50.45,'bass-rumble-short',-19,'Nobody is home')
# street and grandpa
steps(52.05,57.3,'gravel',-20,'Many feet, no voices',dt=.27); place(52,57.35,'wind_2',-29,'Empty street'); hit(55.5,'faller-2s-soft',-23,'Camera rises')
hit(57.45,'door_wood_creaks_3',-20,'Grandpa\'s door',b=.8,fo=.2); steps(57.5,58.5,'wood',-17,'Walks in',dt=.33); place(57.45,65.5,'crackling_fire_1',-32,'Warm room'); hit(59.7,'foley-fabric-touch',-15,'Sits down'); hit(61.6,'sea_waves_1',-27,'The old boat',b=2.0,fi=.4,fo=.7)
place(63.5,65.5,'time-clock-fast',-20,'The clock races')
for i in range(11): hit(65.72+i*.172,'click-button-firm',-12+.3*i,'Eleven times' if i==0 else None,pitch=.88+.03*i)
hit(68.75,'foley-fabric-slide',-19,'Hand moves'); place(68.1,70.75,'clock_tick_1',-24,'Slow clock'); hit(69.8,'riser-1s-soft',-19,'Finger comes down'); hit(71.2,'swish-soft',-17,'He stops')
# the sea
place(72.05,75.38,'sea_waves_1',-19,'Night sea',fi=.05); hit(72.1,'thunderstorm_1',-20,'Far thunder',b=3,fo=1); hit(72.45,'door_wood_creaks_5',-17,'The boat breaks',b=.9,fo=.2); hit(73.05,'props-splash',-12,'It goes under',pitch=.7)
for i,t in enumerate((73.75,74.45,75.0)): hit(t,'props-splash',-17,'Swims' if i==0 else None,pitch=1+.08*i)
place(75.4,77.7,'crackling_fire_1',-32,None); place(77.75,82.08,'sea_waves_2',-22,'Alone in the dark',fi=.05); hit(80.25,'shimmer-medium-soft',-20,'The light of home')
hit(82.15,'door_wood_creaks_3',-20,'He comes home',b=.8,fo=.2); steps(82.2,82.8,'wood',-17,None,dt=.3); hit(83.6,'shimmer-short-soft',-22,'The baby')
# no button
place(84,88.7,'crackling_fire_1',-32,'Warm room'); hit(85.38,'zip-in-soft',-20,'Close look'); hit(86.75,'tone-ding-low',-21,'An old mark'); hit(89.35,'click-clip-firm',-13,'Takes it off'); place(88.75,91.15,'chirping_birds_2',-28,'That morning'); place(91.2,93.45,'crackling_fire_1',-32,None)
# the table
place(93.5,101.1,'clock_tick_1',-24,'Silent dinner'); hit(95.2,'foley-fabric-slide',-19,'Reaches out'); hit(95.96,'impact-light-firm',-11,'Button on the table'); hit(97.95,'pop-medium-in',-20,'The joke'); hit(99.1,'laughing_3',-23,'Laughs alone',b=.9,fo=.2); place(99.95,100.6,'crickets_1',-18,'Crickets',fi=.03)
hit(101.2,'click-hover-firm',-15,'Blink'); back(101.36,'Mum is back'); hit(102.72,'foley-glass-touch',-15,'Fork stops'); back(103.3,'Dad is back')
for i,t in enumerate((104.55,105.5,106.45)): hit(t,'impact-light-firm',-10,'Buttons land' if i==0 else None,pitch=1+.09*i); hit(t+.02,f'tone-step-{i+2}',-19,None)
hit(106.75,'laughing_5',-20,'Everyone laughs',b=1.15,fo=.35)
# again
place(107.92,111.0,'crackling_fire_1',-31,'Warm room'); hit(109.0,'sea_waves_1',-28,'The boat again',b=2,fi=.4,fo=.7); place(111.05,112.95,'time-clock-fast',-20,'Hours pass'); place(113.05,116.25,'crackling_fire_1',-31,None,fo=.8); hit(114.95,'laughing_2',-23,'Grandpa laughs',b=1.0,fo=.4); hit(115.1,'shimmer-long-soft',-23,'The end',fo=.6)
import sfx as m; m.sfx *= 1.26; m.bed *= 1.2; finish()
