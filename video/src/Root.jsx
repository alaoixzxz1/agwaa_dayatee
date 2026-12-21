import { Composition, getStaticFiles } from 'remotion';
import { Promo, TOTAL } from './Promo';
import { Ad, AD_TOTAL } from './Ad';
import { Story, STORY_TOTAL } from './Story';
import { Slides, SLIDES_TOTAL } from './Slides';

const has = (n) => getStaticFiles().some((f) => f.name === n);

export const Root = () => (
  <>
    <Composition id="Promo" component={Promo} durationInFrames={TOTAL} fps={30} width={1080} height={1920}
      defaultProps={{ voice: has('voiceover.mp3') }} />
    <Composition id="Ad" component={Ad} durationInFrames={AD_TOTAL} fps={30} width={1080} height={1920}
      defaultProps={{ voice: has('ad-voice.mp3') }} />
    <Composition id="Story" component={Story} durationInFrames={STORY_TOTAL} fps={30} width={1080} height={1920}
      defaultProps={{ voice: has('story-voice.mp3') }} />
    <Composition id="Slides" component={Slides} durationInFrames={SLIDES_TOTAL} fps={30} width={1080} height={1920}
      defaultProps={{ voice: has('slides-narr.wav') }} />
  </>
);
