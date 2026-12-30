import { Component, useEffect, useState, type ReactNode } from 'react';
import { bindInput, goToStop, initialStop } from './lib/journey';
import Experience from './three/Experience';
import HomeOverlay from './ui/HomeOverlay';
import Hotspots from './ui/Hotspots';
import Nav from './ui/Nav';
import PageContent from './ui/PageContent';
import CardDetail from './ui/CardDetail';
import ProjectDetail from './ui/ProjectDetail';
import QualityToggle from './ui/QualityToggle';

const hasWebGL = () => {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
};

class SceneBoundary extends Component<{ onFail: () => void; children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function App() {
  const [scene, setScene] = useState(hasWebGL);

  useEffect(() => {
    goToStop(initialStop, false);
    return scene ? bindInput() : undefined;
  }, [scene]);

  return (
    <>
      {scene && (
        <SceneBoundary onFail={() => setScene(false)}>
          <Experience />
        </SceneBoundary>
      )}
      <Nav />
      <PageContent plain={!scene} />
      {scene && (
        <>
          <HomeOverlay />
          <Hotspots />
          <CardDetail />
          <ProjectDetail />
          <QualityToggle />
        </>
      )}
    </>
  );
}
