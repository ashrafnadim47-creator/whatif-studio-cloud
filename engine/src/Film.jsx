import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig, delayRender, continueRender} from 'remotion';
import {Stage, locate} from './engine/stage.js'; import {film} from './film/film.js'; import {loadAssets} from './engine/assets.js';
const ready = delayRender('pictures', {timeoutInMilliseconds: 280000}); const pics = loadAssets(Object.fromEntries((film.assets || []).map(n => [n, staticFile('assets/' + n + '.jpg')]))).then(() => continueRender(ready));
// SS: draw bigger than the video, then shrink. 1.0 = exact 1080x1920 (fast on CPU cloud runners).
const SS = film.ss || 1.0;
export const Film = () => { const ref = useRef(null), st = useRef(null), f = useCurrentFrame(), {width, height, fps} = useVideoConfig();
  useLayoutEffect(() => { const h = delayRender('frame ' + f, {timeoutInMilliseconds: 280000}); pics.then(() => { if (!st.current) st.current = new Stage(ref.current, width * SS, height * SS); const [s, t] = locate(film, f / fps); st.current.render(s, t); continueRender(h); }); }, [f]);
  return <AbsoluteFill style={{background: '#000'}}><canvas ref={ref} width={width * SS} height={height * SS} style={{width: '100%', height: '100%'}}/>{film.audio ? <Audio src={staticFile(film.audio)}/> : null}{film.sfx ? <Audio src={staticFile(film.sfx)} volume={film.sfxVolume ?? 1}/> : null}</AbsoluteFill>; };
