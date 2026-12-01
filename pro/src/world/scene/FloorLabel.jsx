import PropTypes from 'prop-types';
import { useMemo } from 'react';
import { CanvasTexture, Color, SRGBColorSpace, LinearFilter } from 'three';

const makeLabelTexture = (text, color) => {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const context = canvas.getContext('2d');

  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = color;
  context.globalAlpha = 0.9;
  context.font = '700 58px ui-sans-serif, system-ui, sans-serif';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(text.toUpperCase(), canvas.width / 2, canvas.height / 2);

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearFilter;
  texture.anisotropy = 4;
  return texture;
};

export function FloorLabel({ text, color, position, width = 4.4, rotation = 0 }) {
  const texture = useMemo(() => makeLabelTexture(text, color), [text, color]);

  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, rotation]}>
      <planeGeometry args={[width, width / 4]} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

export function useBlockoutColor(color, intensity = 1) {
  return useMemo(() => new Color(color).multiplyScalar(intensity), [color, intensity]);
}

FloorLabel.propTypes = {
  text: PropTypes.string.isRequired,
  color: PropTypes.string.isRequired,
  position: PropTypes.arrayOf(PropTypes.number).isRequired,
  width: PropTypes.number,
  rotation: PropTypes.number,
};
