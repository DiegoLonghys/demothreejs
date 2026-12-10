import {
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  Points,
  PointsMaterial,
  SphereGeometry,
  Vector3,
} from "three";
import { CONFIG } from "../config.js";

const STAR_COUNT = 420;
const STAR_DISTANCE = 900;
const SUN_DISTANCE = 80;
const MOON_DISTANCE = 850;

function smoothStep(minimum, maximum, value) {
  const progress = MathUtils.clamp((value - minimum) / (maximum - minimum), 0, 1);
  return progress * progress * (3 - 2 * progress);
}

function createStars() {
  const positions = new Float32Array(STAR_COUNT * 3);
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let index = 0; index < STAR_COUNT; index += 1) {
    const height = 0.12 + (index / (STAR_COUNT - 1)) * 0.88;
    const horizontalRadius = Math.sqrt(1 - height * height);
    const angle = index * goldenAngle;
    positions[index * 3] =
      Math.cos(angle) * horizontalRadius * STAR_DISTANCE;
    positions[index * 3 + 1] = height * STAR_DISTANCE;
    positions[index * 3 + 2] =
      Math.sin(angle) * horizontalRadius * STAR_DISTANCE;
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  const material = new PointsMaterial({
    color: "#e5edff",
    size: 1.4,
    sizeAttenuation: false,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const stars = new Points(geometry, material);
  stars.name = "Night stars";
  stars.frustumCulled = false;
  return { stars, material };
}

export function createDayNightCycle({
  scene,
  sky,
  hemisphere,
  ambient,
  directional,
  renderer,
  camera,
  onTimeChange = () => {},
}) {
  const { dayDurationMinutes, startHour } = CONFIG.clock;
  if (!Number.isFinite(dayDurationMinutes) || dayDurationMinutes <= 0) {
    throw new RangeError("The day duration must be greater than zero minutes.");
  }
  if (!Number.isFinite(startHour) || startHour < 0 || startHour >= 24) {
    throw new RangeError("The clock start hour must be between 0 and 24.");
  }

  const nightSkyColor = new Color("#111a32");
  const daySkyColor = new Color("#bcd9f3");
  const twilightSkyColor = new Color("#e69a82");
  const nightLightColor = new Color("#7188b9");
  const dayLightColor = new Color("#fff0d4");
  const twilightLightColor = new Color("#ff9a70");
  const nightGroundColor = new Color("#171d34");
  const dayGroundColor = new Color("#766f78");
  const sunDirection = new Vector3();
  const skyUniforms = sky.material.uniforms;
  const { stars, material: starMaterial } = createStars();
  const moonMaterial = new MeshBasicMaterial({
    color: "#e5edff",
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const moon = new Mesh(new SphereGeometry(2.4, 16, 12), moonMaterial);
  moon.name = "Night moon";
  scene.add(stars, moon);

  let elapsedSeconds = 0;
  let running = true;
  let lastDisplayedMinute = -1;

  function getTotalMinutes() {
    const dayProgress =
      elapsedSeconds / (dayDurationMinutes * 60);
    return (startHour * 60 + dayProgress * 24 * 60) % (24 * 60);
  }

  function applyTime() {
    const totalMinutes = getTotalMinutes();
    const hour = totalMinutes / 60;
    const displayedMinute = Math.floor(totalMinutes);
    const solarCycle = Math.sin(((hour - 6) / 24) * Math.PI * 2);
    const daylight = smoothStep(-0.12, 0.18, solarCycle);
    const twilight = 1 - smoothStep(0, 0.55, Math.abs(solarCycle));
    const night = 1 - daylight;
    const elevation = MathUtils.degToRad(72 * solarCycle);
    const azimuth = MathUtils.degToRad(hour * 15);

    sunDirection.setFromSphericalCoords(1, Math.PI / 2 - elevation, azimuth);
    skyUniforms.sunPosition.value.copy(sunDirection);
    skyUniforms.rayleigh.value =
      CONFIG.environment.rayleigh * (0.2 + daylight * 0.8);
    skyUniforms.showSunDisc.value = daylight;
    skyUniforms.mieCoefficient.value =
      CONFIG.environment.mieCoefficient * daylight;
    skyUniforms.mieDirectionalG.value = MathUtils.lerp(
      0.94,
      CONFIG.environment.mieDirectionalG,
      daylight
    );
    directional.position.copy(sunDirection).multiplyScalar(SUN_DISTANCE);
    directional.color
      .copy(nightLightColor)
      .lerp(dayLightColor, daylight)
      .lerp(twilightLightColor, twilight * 0.7);
    directional.intensity =
      directional.userData.intensityOverride ??
      MathUtils.lerp(0.025, CONFIG.lights.directional.intensity, daylight);

    hemisphere.color
      .copy(nightSkyColor)
      .lerp(daySkyColor, daylight)
      .lerp(twilightSkyColor, twilight * 0.6);
    hemisphere.groundColor.copy(nightGroundColor).lerp(dayGroundColor, daylight);
    hemisphere.intensity = MathUtils.lerp(
      0.12,
      CONFIG.lights.hemisphere.intensity,
      daylight
    );
    ambient.color.copy(nightLightColor).lerp(dayLightColor, daylight);
    ambient.intensity = MathUtils.lerp(
      0.06,
      CONFIG.lights.ambient.intensity,
      daylight
    );

    const skyColor = nightSkyColor
      .clone()
      .lerp(daySkyColor, daylight)
      .lerp(twilightSkyColor, twilight * 0.72);
    scene.fog.color.copy(skyColor);
    if (scene.userData.backgroundOverride) {
      scene.background.set(scene.userData.backgroundOverride);
    } else {
      scene.background.copy(skyColor);
    }
    if ("environmentIntensity" in scene) {
      scene.environmentIntensity = MathUtils.lerp(0.2, 1, daylight);
    }
    renderer.toneMappingExposure = MathUtils.lerp(
      0.62,
      CONFIG.renderer.toneMappingExposure,
      daylight
    );

    const nightVisibility = smoothStep(0.18, 0.82, night);
    starMaterial.opacity = nightVisibility * 0.9;
    stars.visible = nightVisibility > 0;
    stars.position.copy(camera.position);
    moon.position
      .copy(camera.position)
      .addScaledVector(sunDirection, -MOON_DISTANCE);
    moonMaterial.opacity = nightVisibility;
    moon.visible = nightVisibility > 0.05;

    if (displayedMinute !== lastDisplayedMinute) {
      lastDisplayedMinute = displayedMinute;
      const currentHour = Math.floor(totalMinutes / 60);
      const minute = displayedMinute % 60;
      const phase =
        currentHour < 5 || currentHour >= 21
          ? "Night"
          : currentHour < 8
            ? "Dawn"
            : currentHour >= 17
              ? "Sunset"
              : "Day";
      onTimeChange({ hour: currentHour, minute, phase });
    }
  }

  function update(delta) {
    if (running) elapsedSeconds += delta;
    applyTime();
  }

  function setTimeOfDay(hour) {
    if (!Number.isFinite(hour) || hour < 0 || hour > 24) {
      throw new RangeError("The clock time must be between 0 and 24 hours.");
    }

    const normalizedHour = hour % 24;
    const hoursFromStart = (normalizedHour - startHour + 24) % 24;
    elapsedSeconds = (hoursFromStart / 24) * dayDurationMinutes * 60;
    lastDisplayedMinute = -1;
    applyTime();
  }

  update(0);
  return {
    update,
    setRunning(value) {
      running = value;
    },
    setTimeOfDay,
    getTimeOfDay() {
      return getTotalMinutes() / 60;
    },
  };
}
