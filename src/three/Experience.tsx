import { Canvas } from '@react-three/fiber';
import { useStore } from '../lib/store';
import AboutCards from './AboutCards';
import Backdrop from './Backdrop';
import ContactPanels from './ContactPanels';
import Driver from './Driver';
import Particles from './Particles';
import Pipeline from './Pipeline';
import WorkTunnel from './WorkTunnel';

/** The single WebGL canvas behind every page. Remove or add scene parts here. */
export default function Experience() {
  const quality = useStore((s) => s.quality);
  return (
    <div className="pointer-events-none fixed inset-0" aria-hidden="true">
      <Canvas
        flat
        linear
        dpr={quality === 'high' ? [1, 1.5] : 1}
        gl={{ antialias: false, depth: false, powerPreference: 'high-performance' }}
        camera={{ fov: 50, near: 0.1, far: 90, position: [0, 0, 10] }}
      >
        <Driver />
        <Backdrop />
        <Particles />
        <WorkTunnel />
        <AboutCards />
        <ContactPanels />
        <Pipeline />
      </Canvas>
    </div>
  );
}
