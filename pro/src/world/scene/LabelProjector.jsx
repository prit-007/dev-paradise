import PropTypes from 'prop-types';
import { useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Vector3 } from 'three';
import { LABEL_ANCHORS } from '../data/labels';
import { publishLabels } from '../ui/labelStore';

const projected = new Vector3();

export default function LabelProjector({ anchors = LABEL_ANCHORS }) {
  const { camera, size } = useThree();
  const vectors = useMemo(
    () => anchors.map((anchor) => new Vector3(...anchor.position)),
    [anchors]
  );

  useFrame(() => {
    const labels = anchors.map((anchor, index) => {
      projected.copy(vectors[index]).project(camera);

      const x = (projected.x * 0.5 + 0.5) * size.width;
      const y = (-projected.y * 0.5 + 0.5) * size.height;
      const inFront = projected.z < 1;

      return {
        id: anchor.id,
        zone: anchor.zone,
        text: anchor.text,
        hoverText: anchor.hoverText ?? anchor.text,
        x,
        y,
        visible: inFront && x > -120 && x < size.width + 120 && y > -80 && y < size.height + 80,
        opacity: inFront ? 1 : 0,
      };
    });

    publishLabels(labels);
  });

  return null;
}

LabelProjector.propTypes = {
  anchors: PropTypes.arrayOf(PropTypes.object),
};
