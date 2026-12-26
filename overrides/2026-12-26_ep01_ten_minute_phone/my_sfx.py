import sys
sys.path.insert(0, 'tools')
from sfx import start, place, hit, silence, finish

start('public/vo.wav')

# Soft room/exterior beds changing cleanly on cuts (real CC0 sounds from sounds/index.json)
place(0.0, 24.9, 'clock_tick_1', -26, 'Bedroom clock bed')
place(24.9, 34.3, 'chirping_birds_2', -28, 'Morning kitchen birds')
place(34.3, 40.9, 'clock_tick_2', -26, 'Next day clock bed')
place(40.9, 50.85, 'chirping_birds_1', -25, 'Street morning birds')
place(50.85, 55.6, 'crickets_2', -27, 'Evening crickets')
silence(55.6, 58.2)  # Dead silence right before the twist!
place(58.2, 63.07, 'wind_2', -22, 'Snowy night wind')

# Exact action SFX mapped to film.js timestamps
hit(7.8, 'phone-ring-modern', -10, 'Phone rings (Monday)')
hit(12.1, 'notification-attention-soft', -13, 'Caller ID reveal')
hit(14.7, 'pop-small-out', -15, 'Pickup phone')
hit(25.1, 'footsteps_2', -16, 'Walk into kitchen', a=0.33, b=1.9)
hit(29.8, 'door_wood_creaks_5', -13, 'Door creaks open', a=0, b=0.95)
hit(30.2, 'impact-heavy-firm', -8, 'Door slam / spill')
hit(33.1, 'cinematic-drum-big', -11, 'Shock beat')
hit(34.4, 'phone-ring-modern', -10, 'Phone rings (Tuesday)')
hit(41.0, 'door_wood_creaks_1', -14, 'Leave house door', a=0.75, b=1.5)
hit(43.6, 'footsteps_1', -16, 'Street footsteps', a=0.4, b=2.0)
hit(46.6, 'shimmer-short-sparkle', -13, 'Key reveal shimmer')
hit(51.0, 'phone-ring-classic', -10, 'Evening phone ring')
hit(59.8, 'door_wood_knock_8', -6, 'Twist knock at door', a=0.02, b=0.24)
hit(61.1, 'boom-drop-medium', -7, 'Cliffhanger boom')

finish(title='EP01: Ten Minute Future Phone SFX')
