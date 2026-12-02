import PropTypes from 'prop-types';
import { useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Fog } from 'three';

export default function DayFog({ params }) {
  const { scene } = useThree();

  useEffect(() => {
    if (!scene.fog) {
      scene.fog = new Fog(params.fog.color, params.fog.near, params.fog.far);
    }
  }, [params, scene]);

  useFrame(() => {
    if (!scene.fog) {
      return;
    }

    scene.fog.color.set(params.fog.color);
    scene.fog.near = params.fog.near;
    scene.fog.far = params.fog.far;
  });

  return null;
}

DayFog.propTypes = {
  params: PropTypes.object.isRequired,
};
