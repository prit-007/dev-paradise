import { Canvas } from '@react-three/fiber';

export default function WorldCanvas() {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [8, 8, 8], fov: 45, near: 0.1, far: 100 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
    />
  );
}
