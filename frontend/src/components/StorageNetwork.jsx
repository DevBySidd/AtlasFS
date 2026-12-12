
import { useEffect, useRef } from "react";
import * as THREE from "three";
import "./StorageNetwork.css";

const DEMO_NODES = [
  { id: "node-01", name: "Node 1", status: "online", used: 68 },
  { id: "node-02", name: "Node 2", status: "online", used: 42 },
  { id: "node-03", name: "Node 3", status: "warning", used: 81 },
];

const STATUS_COLORS = {
  online: "#55f7a8",
  healthy: "#55f7a8",
  warning: "#ffc857",
  offline: "#ff526b",
};

function createPlanetTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;

  const ctx = canvas.getContext("2d");

  const base = ctx.createLinearGradient(0, 0, 0, 512);
  base.addColorStop(0, "#358ecb");
  base.addColorStop(0.3, "#1e6eae");
  base.addColorStop(0.65, "#10447e");
  base.addColorStop(1, "#04152e");

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 1024, 512);

  for (let i = 0; i < 650; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 512;
    const radius = Math.random() * 35 + 5;

    const gradient = ctx.createRadialGradient(
      x,
      y,
      0,
      x,
      y,
      radius
    );

    gradient.addColorStop(0, "rgba(130,220,255,0.3)");
    gradient.addColorStop(0.4, "rgba(50,140,210,0.16)");
    gradient.addColorStop(1, "rgba(0,15,45,0)");

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  return texture;
}

function createGlowTexture(color = "#4d9cff") {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;

  const ctx = canvas.getContext("2d");

  const gradient = ctx.createRadialGradient(
    128,
    128,
    5,
    128,
    128,
    128
  );

  gradient.addColorStop(0, "rgba(255,255,255,0.8)");
  gradient.addColorStop(0.15, `${color}99`);
  gradient.addColorStop(0.4, `${color}33`);
  gradient.addColorStop(1, "rgba(0,0,0,0)");

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);

  return new THREE.CanvasTexture(canvas);
}

function createNebulaTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;

  const ctx = canvas.getContext("2d");

  const clouds = [
    { x: 300, y: 350, radius: 300, color: "rgba(75,70,220,0.28)" },
    { x: 650, y: 400, radius: 350, color: "rgba(100,40,190,0.22)" },
    { x: 500, y: 650, radius: 280, color: "rgba(25,120,210,0.22)" },
    { x: 350, y: 700, radius: 220, color: "rgba(130,50,180,0.16)" },
    { x: 750, y: 250, radius: 220, color: "rgba(35,150,210,0.16)" },
  ];

  clouds.forEach((cloud) => {
    const gradient = ctx.createRadialGradient(
      cloud.x,
      cloud.y,
      0,
      cloud.x,
      cloud.y,
      cloud.radius
    );

    gradient.addColorStop(0, cloud.color);
    gradient.addColorStop(0.45, cloud.color);
    gradient.addColorStop(1, "rgba(0,0,0,0)");

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(cloud.x, cloud.y, cloud.radius, 0, Math.PI * 2);
    ctx.fill();
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  return texture;
}

function StorageNetwork({ nodes = DEMO_NODES }) {
  const mountRef = useRef(null);
  const labelRefs = useRef([]);
  const coordinatorRef = useRef(null);

  const currentNodes = nodes?.length ? nodes : DEMO_NODES;

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const width = mount.clientWidth;
    const height = mount.clientHeight;

    if (!width || !height) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#030510");

    const camera = new THREE.PerspectiveCamera(
      45,
      width / height,
      0.1,
      1000
    );

    camera.position.set(0, 12, 48);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
    });

    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, 2)
    );

    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.5;

    renderer.domElement.className = "nw-canvas";
    mount.appendChild(renderer.domElement);

    /* LIGHTING */

    scene.add(new THREE.AmbientLight("#9dbaff", 1.2));

    const blueLight = new THREE.PointLight("#4d9cff", 4, 150);
    blueLight.position.set(-25, 18, 15);
    scene.add(blueLight);

    const purpleLight = new THREE.PointLight("#986bff", 2.5, 140);
    purpleLight.position.set(22, -12, -20);
    scene.add(purpleLight);

    const sunLight = new THREE.PointLight("#ffb65c", 14, 120);
    sunLight.position.set(0, 0, 0);
    scene.add(sunLight);

    /* STARS */

    const starGeometry = new THREE.BufferGeometry();
    const starPositions = [];

    for (let i = 0; i < 2400; i++) {
      starPositions.push(
        (Math.random() - 0.5) * 220,
        (Math.random() - 0.5) * 130,
        (Math.random() - 0.5) * 220
      );
    }

    starGeometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(starPositions, 3)
    );

    const starMaterial = new THREE.PointsMaterial({
      color: "#dceaff",
      size: 0.18,
      transparent: true,
      opacity: 0.85,
      sizeAttenuation: true,
    });

    const stars = new THREE.Points(starGeometry, starMaterial);
    scene.add(stars);

    /* NEBULA */

    const nebulaTexture = createNebulaTexture();

    const nebulaMaterial = new THREE.SpriteMaterial({
      map: nebulaTexture,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.75,
    });

    const nebula = new THREE.Sprite(nebulaMaterial);
    nebula.position.set(-12, 2, -35);
    nebula.scale.set(85, 65, 1);
    scene.add(nebula);

    const nebula2Material = new THREE.SpriteMaterial({
      map: nebulaTexture,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.35,
    });

    const nebula2 = new THREE.Sprite(nebula2Material);
    nebula2.position.set(22, -10, -45);
    nebula2.scale.set(75, 60, 1);
    nebula2.material.rotation = 1.1;
    scene.add(nebula2);

    /* TEXTURES */

    const planetTexture = createPlanetTexture();
    const sunGlowTexture = createGlowTexture("#ffad45");
    const planetGlowTexture = createGlowTexture("#4d9cff");

    /* SUN */

    const sunGeometry = new THREE.SphereGeometry(4, 96, 96);

    const sunMaterial = new THREE.MeshStandardMaterial({
      color: "#ffbd59",
      emissive: "#ff7a1c",
      emissiveIntensity: 3.8,
      roughness: 0.3,
      metalness: 0,
    });

    const sun = new THREE.Mesh(sunGeometry, sunMaterial);
    scene.add(sun);

    const sunGlowMaterial = new THREE.SpriteMaterial({
      map: sunGlowTexture,
      color: "#ffad45",
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.95,
    });

    const sunGlow = new THREE.Sprite(sunGlowMaterial);
    sunGlow.scale.set(18, 18, 1);
    scene.add(sunGlow);

    /* STORAGE PLANETS */

    const planetObjects = [];

    currentNodes.forEach((node, index) => {
      const orbitRadius = 10 + index * 7.5;

      const orbitCurve = new THREE.EllipseCurve(
        0,
        0,
        orbitRadius,
        orbitRadius * 0.62,
        0,
        Math.PI * 2,
        false,
        0
      );

      const orbitPoints = orbitCurve.getPoints(180);

      const orbitGeometry = new THREE.BufferGeometry().setFromPoints(
        orbitPoints.map(
          (point) => new THREE.Vector3(point.x, 0, point.y)
        )
      );

      const orbitMaterial = new THREE.LineBasicMaterial({
        color: "#5578b5",
        transparent: true,
        opacity: 0.09,
      });

      const orbitLine = new THREE.LineLoop(
        orbitGeometry,
        orbitMaterial
      );

      scene.add(orbitLine);

      const planetGeometry = new THREE.SphereGeometry(2, 96, 96);

      const planetMaterial = new THREE.MeshStandardMaterial({
        map: planetTexture,
        roughness: 0.72,
        metalness: 0.04,
      });

      const planet = new THREE.Mesh(
        planetGeometry,
        planetMaterial
      );

      scene.add(planet);

      const atmosphereMaterial = new THREE.SpriteMaterial({
        map: planetGlowTexture,
        color: STATUS_COLORS[node.status] || STATUS_COLORS.online,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0.7,
      });

      const atmosphere = new THREE.Sprite(atmosphereMaterial);
      atmosphere.scale.set(6.5, 6.5, 1);
      scene.add(atmosphere);

      planetObjects.push({
        planet,
        atmosphere,
        orbitRadius,
        index,
        angle: (index / Math.max(currentNodes.length, 1)) * Math.PI * 2,
        speed: 0.12 / (1 + index * 0.35),
      });
    });

    /* DATA PARTICLES */

    const particleObjects = [];

    for (let i = 0; i < 60; i++) {
      const geometry = new THREE.SphereGeometry(0.07, 8, 8);

      const material = new THREE.MeshBasicMaterial({
        color: "#75cfff",
        transparent: true,
        opacity: Math.random() * 0.6 + 0.25,
      });

      const particle = new THREE.Mesh(geometry, material);

      particleObjects.push({
        mesh: particle,
        angle: Math.random() * Math.PI * 2,
        radius: Math.random() * 22 + 5,
        speed: Math.random() * 0.25 + 0.08,
      });

      scene.add(particle);
    }

    /* HTML LABEL POSITIONING */

    const updateLabels = () => {
      const sceneWidth = mount.clientWidth;
      const sceneHeight = mount.clientHeight;

      // Coordinator label below the Sun
      const sunLabelPosition = new THREE.Vector3(0, -6.3, 0);
      sunLabelPosition.project(camera);

      if (coordinatorRef.current) {
        coordinatorRef.current.style.left =
          `${(sunLabelPosition.x * 0.5 + 0.5) * sceneWidth}px`;

        coordinatorRef.current.style.top =
          `${(-sunLabelPosition.y * 0.5 + 0.5) * sceneHeight}px`;
      }

      planetObjects.forEach((item, index) => {
        const planetPosition = item.planet.position.clone();
        planetPosition.project(camera);

        const label = labelRefs.current[index];
        if (!label) return;

        const screenX =
          (planetPosition.x * 0.5 + 0.5) * sceneWidth;

        const screenY =
          (-planetPosition.y * 0.5 + 0.5) * sceneHeight;

        // Alternate the label positions to reduce overlap
        const offsetX = index % 2 === 0 ? -48 : 48;
        const offsetY = index === 1 ? -55 : -42;

        label.style.left = `${screenX + offsetX}px`;
        label.style.top = `${screenY + offsetY}px`;
      });
    };

    /* ANIMATION */

    const clock = new THREE.Clock();
    let animationFrame;

    const animate = () => {
      const delta = clock.getDelta();
      const elapsed = clock.elapsedTime;

      sun.rotation.y += delta * 0.12;
      sun.rotation.x += delta * 0.04;

      sunGlow.material.opacity =
        0.85 + Math.sin(elapsed * 1.5) * 0.12;

      stars.rotation.y += delta * 0.002;

      nebula.material.rotation += delta * 0.003;
      nebula2.material.rotation -= delta * 0.002;

      planetObjects.forEach((item) => {
        item.angle += delta * item.speed;

        const x = Math.cos(item.angle) * item.orbitRadius;
        const z = Math.sin(item.angle) * item.orbitRadius * 0.62;
        const y = Math.sin(item.angle * 1.3) * 0.6;

        item.planet.position.set(x, y, z);

        item.planet.rotation.y += delta * 0.2;
        item.planet.rotation.x += delta * 0.03;

        item.atmosphere.position.set(x, y, z);
      });

      particleObjects.forEach((item) => {
        item.angle += delta * item.speed;

        item.mesh.position.set(
          Math.cos(item.angle) * item.radius,
          Math.sin(item.angle * 1.8) * 1.5,
          Math.sin(item.angle) * item.radius * 0.62
        );
      });

      renderer.render(scene, camera);
      updateLabels();

      animationFrame = requestAnimationFrame(animate);
    };

    animationFrame = requestAnimationFrame(animate);

    /* RESIZE */

    const resizeObserver = new ResizeObserver(() => {
      const newWidth = mount.clientWidth;
      const newHeight = mount.clientHeight;

      if (!newWidth || !newHeight) return;

      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();

      renderer.setSize(newWidth, newHeight);
    });

    resizeObserver.observe(mount);

    /* CLEANUP */

    return () => {
      cancelAnimationFrame(animationFrame);
      resizeObserver.disconnect();

      scene.traverse((object) => {
        if (object.geometry) {
          object.geometry.dispose();
        }

        if (object.material) {
          if (Array.isArray(object.material)) {
            object.material.forEach((material) => material.dispose());
          } else {
            object.material.dispose();
          }
        }
      });

      planetTexture.dispose();
      sunGlowTexture.dispose();
      planetGlowTexture.dispose();
      nebulaTexture.dispose();

      renderer.dispose();

      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [currentNodes.length]);

  return (
    <section className="nw">
      <div className="nw-hero">
        <div className="nw-hero-content">
          <div className="nw-eyebrow">
            ATLASFS INFRASTRUCTURE
          </div>

          <h2>Storage Network</h2>

          <p>
            Distributed storage infrastructure · Live visualization
          </p>
        </div>
      </div>

      <div className="nw-scene">
        <div ref={mountRef} className="nw-three-mount" />

        {/* HTML LABEL OVERLAY */}
        <div className="nw-label-layer">
          <div
            ref={coordinatorRef}
            className="nw-coordinator-label"
          >
            ATLASFS COORDINATOR
          </div>

          {currentNodes.map((node, index) => {
            const status = String(node.status || "online").toLowerCase();
            const color = STATUS_COLORS[status] || STATUS_COLORS.online;

            return (
              <div
                key={node.id || index}
                ref={(element) => {
                  labelRefs.current[index] = element;
                }}
                className="nw-planet-label"
              >
                <div className="nw-label-name">
                  {node.name || node.id || `Node ${index + 1}`}
                </div>

                <div
                  className="nw-label-status"
                  style={{ color }}
                >
                  <span
                    className="nw-label-status-dot"
                    style={{ background: color }}
                  />
                  {status.toUpperCase()}
                </div>
              </div>
            );
          })}
        </div>

        <div className="nw-scene-overlay">
          <div className="nw-scene-label">
            <span className="nw-live-dot" />
            NETWORK VISUALIZATION
          </div>
        </div>
      </div>

      <div className="nw-legend">
        <div className="nw-legend-item">
          <span
            className="nw-legend-dot"
            style={{ background: "#55f7a8" }}
          />
          Online
        </div>

        <div className="nw-legend-item">
          <span
            className="nw-legend-dot"
            style={{ background: "#ffc857" }}
          />
          Warning
        </div>

        <div className="nw-legend-item">
          <span
            className="nw-legend-dot"
            style={{ background: "#ff526b" }}
          />
          Offline
        </div>
      </div>

      <div className="nw-cards">
        {currentNodes.map((node, index) => {
          const status = String(node.status || "online").toLowerCase();
          const color = STATUS_COLORS[status] || STATUS_COLORS.online;

          return (
            <div
              className="nw-node-card"
              key={node.id || index}
            >
              <div className="nw-node-card-top">
                <div className="nw-node-icon">
                  <span style={{ background: color }} />
                </div>

                <div className="nw-node-info">
                  <h3>
                    {node.name || node.id || `Node ${index + 1}`}
                  </h3>

                  <p>{node.id || `node-${index + 1}`}</p>
                </div>

                <span
                  className="nw-node-status"
                  style={{
                    color,
                    borderColor: `${color}45`,
                  }}
                >
                  {status}
                </span>
              </div>

              <div className="nw-node-progress">
                <div
                  className="nw-node-progress-fill"
                  style={{
                    width: `${Math.min(Number(node.used || 0), 100)}%`,
                    background: color,
                  }}
                />
              </div>

              <div className="nw-node-card-bottom">
                <span>Storage utilization</span>
                <strong>{Number(node.used || 0)}%</strong>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default StorageNetwork;
