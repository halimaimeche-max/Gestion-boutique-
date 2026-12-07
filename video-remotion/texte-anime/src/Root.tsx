import { Composition } from 'remotion'
import { Motion, TOTAL } from './Motion'
import { Showcase } from './Styles'

export const Root = () => (
  <>
    <Composition id="Motion" component={Motion} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="Styles" component={Showcase} durationInFrames={150} fps={30} width={1000} height={1176} />
  </>
)
