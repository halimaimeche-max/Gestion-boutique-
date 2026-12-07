import { Composition } from 'remotion'
import { Captions } from './Captions'

export const Root = () => (
  <Composition id="Video" component={Captions} durationInFrames={304} fps={30} width={1080} height={1920} />
)
