import sys; sys.path.insert(0,'tools'); from sfx import *
start('public/vo.wav')
def pause(t, name='Time stops'):   # the signature sound: click, then the world is sucked away
    hit(t-.42,'reverse-whoosh-short-soft',-17,None); hit(t,'click-mouse-firm',-9,'Stopwatch click'); hit(t+.02,'bass-808-short',-14,name); hit(t+.04,'shimmer-short-soft',-24,None)
def go(t, name='Time runs again'): hit(t,'click-mouse-firm',-10,'Click'); hit(t+.02,'whoosh-fast-soft',-15,name); hit(t+.05,'pop-medium-in',-20,None)
# beds: they fall silent whenever time is paused
place(0,8.45,'chirping_birds_2',-29,'Morning birds'); place(1.36,8.45,'time-clock',-22,'Kitchen clock'); place(18.75,20.7,'chirping_birds_2',-29); place(18.75,20.7,'time-clock',-23)
place(20.72,23.66,'time-clock-fast',-25,'Test clock'); place(26.8,29.1,'chirping_birds_1',-27,'School yard'); place(30.74,31.5,'chirping_birds_1',-27)
place(31.52,35.1,'celebration-applause-big',-29,'Crowd'); place(38.7,39.55,'chirping_birds_3',-25,'Street'); place(39.95,40.35,'chirping_birds_3',-25); place(40.75,41.05,'chirping_birds_3',-25)
place(41.05,41.93,'rain_2',-19,'Rain',fo=.02); place(42.92,43.43,'chirping_birds_3',-26); place(44.72,45.33,'engine_3',-26,'Traffic',hi=2500)
place(47.98,57.4,'wind_1',-33,'Quiet street',a=0); place(57.4,70,'wind_1',-35,None); place(70,88.0,'chirping_birds_3',-31,'Home street')
place(88.2,94.4,'wind_3',-37,'Frozen world',hi=420,lo=40); place(95.2,104.1,'chirping_birds_2',-27,'Birds come back',fi=1.4)
place(104.12,108.48,'rain_2',-20,'Rain',fi=.3,fo=.02); place(108.6,116.2,'wind_3',-37,None,hi=420,lo=40,fo=.8)
# morning
hit(.02,'time-alarm',-19,'Alarm clock',b=.75,fo=.15); hit(.33,'foley-cloth-slide' if 'foley-cloth-slide' in FILES else 'swish-soft',-17,'Sits up'); steps(1.4,2.85,'wood',-17,'Runs in',dt=.22); hit(2.1,'foley-glass-slide',-17,'Toast slips'); hit(2.5,'whoosh-slow-soft',-19,'Falling'); hit(5.35,'mechanical-ratchet-light' if 'mechanical-ratchet-light' in FILES else 'mechanical-latch-heavy',-20,'Watch out of the pocket')
place(6.98,8.45,'time-stopwatch',-17,'Stopwatch ticks'); pause(8.45,'Everything stops'); hit(12.3,'time-clock',-20,'Last tick',b=.3,fo=.2); hit(14.9,'shimmer-medium-sparkle' if 'shimmer-medium-sparkle' in FILES else 'shimmer-short-soft',-25,'Hanging cat')
hit(17.6,'pop-small-bubble',-17,'Toast from the air'); go(18.7,'World moves'); hit(18.85,'props-splash',-16,'Milk lands'); hit(19.55,'impact-light-soft',-15,'Cat lands'); hit(19.6,'foley-paper-touch',-14,'Crunch',pitch=.8); hit(20.1,'foley-paper-touch',-15,None,pitch=.9)
# school
hit(20.8,'props-shop-bell',-22,'School bell'); hit(21.3,'writing-pencil-draw',-22,'Pencils',b=1.4); pause(23.68); steps(24.0,26.3,'wood',-17,'Walks round the class',dt=.4); hit(24.95,'pop-small-in',-20,'Answer'); hit(26.35,'pop-small-in',-20,None,pitch=1.15)
steps(27.9,28.9,'gravel',-19,'Bully comes',dt=.3); hit(28.6,'whoosh-fast-medium',-14,'Punch'); pause(29.12); steps(29.6,30.3,'gravel',-18,'Steps aside',dt=.3); go(30.7); hit(30.83,'impact-heavy-firm',-7,'Fist hits the wall'); hit(30.86,'mechanical-latch-heavy',-14,'Crack'); hit(31.0,'laughing_3',-22,'Laugh',b=.6,fo=.2)
# football
steps(31.6,32.9,'grass' if 0 else 'gravel',-22,'Runs up',dt=.21); hit(33.0,'impact-medium-firm',-10,'Kick'); hit(33.05,'whoosh-medium-medium',-16,'Ball flies'); pause(35.08); hit(35.9,'foley-wood-slide',-16,'Moves the keeper'); hit(36.75,'impact-light-soft',-15,'Sets him down'); go(37.02); hit(37.2,'celebration-applause-big',-14,'School cheers',b=1.6,fo=.4); hit(37.25,'celebration-popper',-19,None)
# best day
for a,b in ((39.55,39.95),(40.35,40.75)): hit(a,'click-mouse-firm',-13,'Click click' if a<40 else None); hit(a+.01,'reverse-whoosh-short-soft',-22,None); hit(b,'click-mouse-firm',-14,None,pitch=1.1)
steps(38.8,41.0,'stone' if 0 else 'gravel',-23,'Walks proudly',dt=.4); pause(41.95,'Rain stops in the air'); hit(42.3,'props-drip',-17,'Drops'); hit(42.6,'props-drip',-18,None,pitch=1.2); hit(42.85,'props-drip',-19,None,pitch=.9); pause(43.45,'Queue stops'); steps(43.6,44.35,'gravel',-20,'Walks to the front',dt=.3); hit(44.4,'pop-medium-bubble' if 'pop-medium-bubble' in FILES else 'pop-large-bubble',-17,'Ice cream'); pause(45.35,'City stops'); hit(46.2,'pop-large-bubble',-15,'Bed'); hit(46.4,'impact-light-soft',-17,'Lies down')
# old
hit(49.3,'foley-paper-slide',-20,'Sleeves'); hit(50.4,'notification-failure-pluck',-22,'Too short'); hit(52.5,'foley-wood-touch',-17,'Tight shoes'); hit(53.0,'foley-wood-touch',-17,None,pitch=.9); hit(53.45,'foley-wood-touch',-18,None); hit(55.0,'reverse-whoosh-medium-soft',-20,'Reflection'); hit(56.0,'props-drip',-20,'Grey hair',pitch=1.5); hit(56.45,'boom-hit-soft',-17,'Shock')
hit(58.05,'whoosh-medium-soft',-18,'Watch turns'); hit(59.4,'foley-glass-touch',-21,'Looks closer'); hit(61.0,'writing-pencil-draw',-23,'Words appear',b=1.9); hit(63.0,'boom-hit-soft',-14,'One year')
for i in range(8): hit(63.98+i*.17,'click-tap-firm',-18,'Counting' if i==0 else None,pitch=.9+.06*i)
hit(65.38,'bass-808-short',-13,'Sixty'); hit(66.65,'shimmer-long-soft',-24,'The boy in the glass'); 
steps(70.1,73.1,'gravel',-17,'Old knees run',dt=.33); hit(73.55,'door_wood_creaks_3',-19,'Door opens',b=.8,fo=.2)
# road
for i,t in enumerate((77.95,78.5,79.1,79.7,80.35,80.95,81.55,82.1)): hit(t,'impact-light-soft',-11-i*.6,'Ball bounces' if i==0 else None,pitch=1.35-.03*i)
steps(79.0,82.9,'gravel',-20,'Sister runs',dt=.2); place(82.6,84.78,'engine_7',-22,'Truck',hi=3000,env=[(0,-14),(2.0,0)]); hit(83.55,'notification-error-clear',-15,'Horn',pitch=.45,lo=90); hit(84.1,'notification-error-clear',-13,None,pitch=.45,lo=90)
place(84.78,86.7,'time-stopwatch',-15,'Last second ticks'); place(86.75,88.05,'engine_7',-17,'Truck is close',hi=3500,env=[(0,-6),(1.2,0)]); hit(86.8,'riser-1s-soft',-17,'Tension'); pause(88.08,'The last pause'); hit(88.1,'boom-hit-soft',-9,None)
steps(88.5,90.2,'gravel',-20,'Walks to her',dt=.42); steps(90.8,92.95,'gravel',-20,None,dt=.4); hit(93.5,'impact-light-soft',-18,'Sits down')
place(94.75,97.45,'time-stopwatch',-15,'Watch ticks backward'); hit(94.7,'reverse-whoosh-long-soft',-17,'Years turn back'); hit(96.75,'whoosh-medium-soft',-18,'Watch turns'); hit(99.0,'writing-pencil-draw',-23,'Second line',b=2.4); hit(101.9,'shimmer-long-soft',-19,'All come back')
for i,t in enumerate((103.12,103.38,103.6)): hit(t,'appear-poof',-13,'Younger' if i==0 else None,pitch=.9+.14*i)
hit(103.7,'notification-success-sparkle',-20,'Twelve again')
# ending
hit(104.85,'whoosh-fast-soft',-15,'Throws the watch'); hit(105.33,'impact-medium-soft',-10,'Into the bin'); hit(105.36,'mechanical-latch-heavy',-15,None); steps(105.6,107.7,'gravel',-21,'Walks home',dt=.38); pause(108.5,'The rain stops'); hit(109.3,'props-drip',-17,'One drop'); hit(110.25,'swish-soft',-18,'Turns round'); hit(111.4,'time-stopwatch',-18,'The watch ticks',b=1.4,fo=.3)
hit(113.95,'transform-grow',-14,'She grows'); hit(114.6,'click-mouse-firm',-12,'Click'); hit(114.75,'bass-808-short',-12,'The end',fo=.4)
finish()
