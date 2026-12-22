/**
 * Three.js layer for the homepage journey: two photoreal relief images pushed into
 * real depth with a depth map, so they turn with the pointer and the scroll.
 * One scene unit is one CSS pixel at the page plane. Loaded lazily by JourneyHero.
 */
import {
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  Group,
  type IUniform,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Texture,
  Vector3,
  WebGLRenderer,
} from "three";
import { PHONE_QUERY, phoneSrc, RELIEF_ASPECT, reliefs, roadPoints, type Box, type Pose } from "@/lib/journey-story";

const DEPTH = 0.13;
const FOV = 26;
const ROAD_SAMPLES = 360;

const vertexShader = /* glsl */ `
  uniform sampler2D uDepth;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 p = position;
    p.z += (texture2D(uDepth, uv).r - 0.5) * ${DEPTH.toFixed(3)};
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    vec4 c = texture2D(uMap, vUv);
    // Turquoise only: lakes ripple and glint, the land stays still.
    float water = smoothstep(0.16, 0.34, min(c.g, c.b) - c.r) * smoothstep(0.3, 0.45, c.b);
    vec2 drift = vec2(
      sin(vUv.y * 210.0 + uTime * 1.3) + sin(vUv.y * 96.0 - uTime * 0.8 + vUv.x * 30.0),
      cos(vUv.x * 120.0 + uTime)
    ) * vec2(0.0011, 0.0004) * water;
    vec4 moved = texture2D(uMap, vUv + drift);
    c = mix(c, moved, water * step(0.98, moved.a));
    float glint = sin(vUv.x * 46.0 + sin(vUv.y * 130.0) + uTime * 0.9) * sin(vUv.y * 170.0 - uTime * 1.1);
    c.rgb += water * smoothstep(0.35, 1.0, glint) * 0.1;
    gl_FragColor = c;
  }
`;

const roadVertexShader = /* glsl */ `
  attribute vec2 side;
  uniform float uWidth;
  void main() {
    vec3 p = position + vec3(side * uWidth, 0.0);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const roadFragmentShader = /* glsl */ `
  uniform vec3 uColor;
  void main() {
    gl_FragColor = vec4(uColor, 1.0);
  }
`;

function loadImage(src: string) {
  const image = new Image();
  image.decoding = "async";
  image.src = src;
  return image.decode().then(() => image);
}

function makeTexture(image: HTMLImageElement, mipmaps: boolean, anisotropy: number) {
  const texture = new Texture(image);
  texture.premultiplyAlpha = true;
  texture.generateMipmaps = mipmaps;
  texture.minFilter = mipmaps ? LinearMipmapLinearFilter : LinearFilter;
  texture.anisotropy = anisotropy;
  texture.needsUpdate = true;
  return texture;
}

function depthSampler(image: HTMLImageElement) {
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  context.drawImage(image, 0, 0);
  const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
  return (u: number, v: number) => {
    const x = Math.min(canvas.width - 1, Math.max(0, Math.round(u * canvas.width)));
    const y = Math.min(canvas.height - 1, Math.max(0, Math.round(v * canvas.height)));
    return data[(y * canvas.width + x) * 4] / 255;
  };
}

/** Flat ribbon that follows the road, narrowing with distance. */
function roadRibbon(points: Vector3[]) {
  const position = new Float32Array(points.length * 6);
  const side = new Float32Array(points.length * 4);
  const index: number[] = [];
  points.forEach((point, i) => {
    const ahead = points[Math.min(i + 1, points.length - 1)];
    const behind = points[Math.max(i - 1, 0)];
    const dx = ahead.x - behind.x;
    const dy = ahead.y - behind.y;
    const length = Math.hypot(dx, dy) || 1;
    const w = 1 - (0.4 * i) / points.length;
    const nx = (-dy / length) * w;
    const ny = (dx / length) * w;
    position.set([point.x, point.y, point.z, point.x, point.y, point.z], i * 6);
    side.set([nx, ny, -nx, -ny], i * 4);
    if (i < points.length - 1) {
      const a = i * 2;
      index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(position, 3));
  geometry.setAttribute("side", new BufferAttribute(side, 2));
  geometry.setIndex(index);
  geometry.setDrawRange(0, 0);
  return geometry;
}

export type JourneyScene = {
  render: (view: { hero: Pose; route: Pose; heroBox: Box; routeBox: Box; road: number; time: number }) => void;
  /** Stage position of a point on the route image, in px from the top left. */
  project: (u: number, v: number) => { x: number; y: number };
  resize: (width: number, height: number) => void;
  dispose: () => void;
};

export async function createJourneyScene(canvas: HTMLCanvasElement, lowPower: boolean): Promise<JourneyScene> {
  const sized = window.matchMedia(PHONE_QUERY).matches ? phoneSrc : (src: string) => src;
  const [heroImage, heroDepth, routeImage, routeDepth] = await Promise.all(
    [sized(reliefs.hero), reliefs.heroDepth, sized(reliefs.route), reliefs.routeDepth].map(loadImage),
  );

  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 10, 6000);
  const segments = lowPower ? 150 : 260;
  const plane = new PlaneGeometry(1, 1 / RELIEF_ASPECT, segments, Math.round(segments / RELIEF_ASPECT));
  const textures: Texture[] = [];

  const addRelief = (image: HTMLImageElement, depth: HTMLImageElement, order: number) => {
    const map = makeTexture(image, true, anisotropy);
    const depthMap = makeTexture(depth, false, 1);
    textures.push(map, depthMap);
    const uniforms: Record<string, IUniform> = {
      uMap: { value: map },
      uDepth: { value: depthMap },
      uTime: { value: 0 },
    };
    const mesh = new Mesh(
      plane,
      new ShaderMaterial({ uniforms, vertexShader, fragmentShader, transparent: true, premultipliedAlpha: true }),
    );
    mesh.renderOrder = order;
    mesh.frustumCulled = false;
    const group = new Group();
    group.add(mesh);
    scene.add(group);
    // Compile and upload now, so the first scroll does not stutter.
    renderer.initTexture(map);
    return { group, uniforms };
  };

  const route = addRelief(routeImage, routeDepth, 1);
  const hero = addRelief(heroImage, heroDepth, 4);

  const depthAt = depthSampler(routeDepth);
  const local = (u: number, v: number) =>
    new Vector3(u - 0.5, (0.5 - v) / RELIEF_ASPECT, (depthAt(u, v) - 0.5) * DEPTH);
  const path = new CatmullRomCurve3(roadPoints.map(([u, v]) => local(u, v)), false, "centripetal").getSpacedPoints(
    ROAD_SAMPLES,
  );
  const casingWidth = { value: 0 };
  const lineWidth = { value: 0 };
  const ribbon = (color: string, uWidth: IUniform<number>) =>
    new Mesh(
      roadRibbon(path),
      new ShaderMaterial({
        uniforms: { uWidth, uColor: { value: new Color(color).convertLinearToSRGB() } },
        vertexShader: roadVertexShader,
        fragmentShader: roadFragmentShader,
        depthTest: false,
        transparent: true,
      }),
    );
  const casing = ribbon("#ffffff", casingWidth);
  const line = ribbon("#d3142a", lineWidth);
  casing.renderOrder = 2;
  line.renderOrder = 3;
  casing.frustumCulled = line.frustumCulled = false;
  route.group.add(casing, line);

  let width = 1;
  let height = 1;
  const point = new Vector3();

  const place = (group: Group, pose: Pose, box: Box) => {
    // Skip anything that has scrolled out of the stage.
    group.visible = Math.abs(pose.y) - (box.height * pose.scale) / 2 < height / 2 + 40;
    group.position.set(pose.x, -pose.y, 0);
    group.scale.setScalar(box.width * pose.scale);
    group.rotation.set(pose.tiltX, pose.tiltY, 0);
  };

  return {
    render: ({ hero: heroPose, route: routePose, heroBox, routeBox, road, time }) => {
      place(hero.group, heroPose, heroBox);
      place(route.group, routePose, routeBox);
      // Close up, thin the road so it keeps roughly the same weight on screen.
      const weight = 1 / Math.pow(routePose.scale, 0.85);
      const onePixel = 1 / (routeBox.width * routePose.scale);
      lineWidth.value = Math.max(0.003 * weight, 2.1 * onePixel);
      casingWidth.value = lineWidth.value + 1.7 * onePixel;
      hero.uniforms.uTime.value = route.uniforms.uTime.value = time;
      const count = Math.round(road * ROAD_SAMPLES) * 6;
      casing.geometry.setDrawRange(0, count);
      line.geometry.setDrawRange(0, count);
      renderer.render(scene, camera);
    },
    project: (u, v) => {
      point.copy(local(u, v));
      route.group.updateMatrixWorld();
      route.group.localToWorld(point).project(camera);
      return { x: (point.x * 0.5 + 0.5) * width, y: (0.5 - point.y * 0.5) * height };
    },
    resize: (nextWidth, nextHeight) => {
      width = nextWidth;
      height = nextHeight;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowPower ? 1.5 : 2));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.position.z = height / 2 / Math.tan((FOV * Math.PI) / 360);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
    },
    dispose: () => {
      plane.dispose();
      scene.traverse((object) => {
        if (!(object instanceof Mesh)) return;
        object.geometry.dispose();
        (object.material as ShaderMaterial).dispose();
      });
      textures.forEach((texture) => texture.dispose());
      renderer.dispose();
    },
  };
}
