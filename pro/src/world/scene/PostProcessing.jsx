import PropTypes from 'prop-types';
import { Bloom, DepthOfField, EffectComposer } from '@react-three/postprocessing';
import { POSTPROCESSING_TIERS } from '../data/budgets';

export default function PostProcessing({ tier, reducedMotion }) {
  const config = POSTPROCESSING_TIERS[tier] ?? POSTPROCESSING_TIERS.low;

  if (reducedMotion || (!config.selectiveBloom && !config.tiltShiftDof)) {
    return null;
  }

  return (
    <EffectComposer multisampling={0}>
      {config.selectiveBloom ? (
        <Bloom
          intensity={0.42}
          luminanceThreshold={1.05}
          luminanceSmoothing={0.2}
          mipmapBlur
        />
      ) : null}
      {config.tiltShiftDof ? (
        <DepthOfField focusDistance={0.02} focalLength={0.045} bokehScale={1.35} />
      ) : null}
    </EffectComposer>
  );
}

PostProcessing.propTypes = {
  tier: PropTypes.oneOf(['high', 'medium', 'low']).isRequired,
  reducedMotion: PropTypes.bool,
};
