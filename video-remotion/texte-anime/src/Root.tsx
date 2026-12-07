import { Composition } from 'remotion'
import { Motion, TOTAL } from './Motion'

export const Root = () => (
  <Composition id="Motion" component={Motion} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
)
