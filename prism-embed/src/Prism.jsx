import { useEffect, useRef } from 'react';
import { Renderer, Triangle, Program, Mesh } from 'ogl';

const Prism = ({
    height = 3.5,
    baseWidth = 5.5,
    animationType = 'rotate',
    glow = 1,
    offset = { x: 0, y: 0 },
    noise = 0.5,
    transparent = true,
    scale = 3.6,
    hueShift = 0,
    colorFrequency = 1,
    hoverStrength = 2,
    inertia = 0.05,
    bloom = 1,
    suspendWhenOffscreen = false,
    timeScale = 0.5
}) => {
    const containerRef = useRef(null);

    useEffect(() => {
        // ... paste the full useEffect from the JSON content field
    }, []);

    return <div className="w-full h-full relative" ref={containerRef} />;
};

export default Prism;
