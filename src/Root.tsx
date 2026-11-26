import {Composition} from 'remotion';
import {Reel} from './Reel';
import {Reel2, REEL2_SECONDS} from './Reel2';
import {FPS, TOTAL_FRAMES} from './timeline';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="CanariasReel" component={Reel} width={1080} height={1920} fps={FPS} durationInFrames={TOTAL_FRAMES} />
      <Composition id="Reel2Comic" component={Reel2} width={1080} height={1920} fps={30} durationInFrames={Math.round(REEL2_SECONDS * 30)} />
    </>
  );
};
