import React, { useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { world } from '../../world/state';
import {
  STATIONS,
  getCameraPose,
  getFocusPose,
  getFlagshipInspectPose,
  getStudioPresetPose,
  CameraPose,
} from '../../world/journey';

const _lookMat = new THREE.Matrix4();
const _targetQuat = new THREE.Quaternion();
const _rollQuat = new THREE.Quaternion();
const _zAxis = new THREE.Vector3(0, 0, 1);
const _up = new THREE.Vector3(0, 1, 0);
const _fogTargetColor = new THREE.Color('#0a0d14');

const FOG_COLORS = {
  flagship: new THREE.Color('#0a0d14'),
  explorer: new THREE.Color('#0d1624'),
  creator: new THREE.Color('#100d13'),
  social: new THREE.Color('#0d111d'),
  sanctuary: new THREE.Color('#110e12'),
  plaza: new THREE.Color('#1c1a18'),
  atelier: new THREE.Color('#0a0d14'),
};

export const CameraDirector: React.FC = () => {
  const { camera, scene } = useThree();
  const isFinePointerRef = useRef(true);

  const pathPoseRef = useRef<CameraPose>({
    pos: new THREE.Vector3(0, 2.38, 16.4),
    target: new THREE.Vector3(0, 2.42, 0),
    fov: 34,
    roll: 0,
  });
  const focusPoseRef = useRef<CameraPose>({
    pos: new THREE.Vector3(),
    target: new THREE.Vector3(),
    fov: 34,
    roll: 0,
  });
  const studioPoseRef = useRef<CameraPose>({
    pos: new THREE.Vector3(),
    target: new THREE.Vector3(),
    fov: 34,
    roll: 0,
  });
  const finalPosRef = useRef(new THREE.Vector3(0, 2.38, 16.4));
  const finalTargetRef = useRef(new THREE.Vector3(0, 2.42, 0));
  const parallaxRef = useRef(new THREE.Vector2(0, 0));
  const studioBlendRef = useRef(0);
  const initializedRef = useRef(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      isFinePointerRef.current = window.matchMedia('(pointer: fine)').matches;
    }
  }, []);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const cam = camera as THREE.PerspectiveCamera;

    const inStudioActive =
      world.station === 'atelier' &&
      world.progress >= 0.875 &&
      world.progress <= 0.975 &&
      !world.focus.active;

    if (world.reduced) {
      const st = STATIONS.find((s) => s.id === world.station) ?? STATIONS[0];
      const p =
        world.station === 'exhibition' ? world.progress : st.rest;
      getCameraPose(p, pathPoseRef.current, world.isMobile, world.isTablet);

      if (world.focus.active && world.focus.index >= 0) {
        getFocusPose(
          world.focus.index,
          focusPoseRef.current,
          world.isMobile,
          world.focus.cutaway,
          world.focus.zoom
        );
        cam.position.copy(focusPoseRef.current.pos);
        finalTargetRef.current.copy(focusPoseRef.current.target);
        if (Math.abs(cam.fov - focusPoseRef.current.fov) > 0.05) {
          cam.fov = focusPoseRef.current.fov;
          cam.updateProjectionMatrix();
        }
      } else if (inStudioActive && world.studio.view !== 'hero') {
        getStudioPresetPose(world.studio.view, studioPoseRef.current, world.isMobile);
        cam.position.copy(studioPoseRef.current.pos);
        finalTargetRef.current.copy(studioPoseRef.current.target);
        if (Math.abs(cam.fov - studioPoseRef.current.fov) > 0.05) {
          cam.fov = studioPoseRef.current.fov;
          cam.updateProjectionMatrix();
        }
      } else {
        cam.position.copy(pathPoseRef.current.pos);
        finalTargetRef.current.copy(pathPoseRef.current.target);
        if (Math.abs(cam.fov - pathPoseRef.current.fov) > 0.05) {
          cam.fov = pathPoseRef.current.fov;
          cam.updateProjectionMatrix();
        }
      }
      cam.lookAt(finalTargetRef.current);
      if (scene.fog instanceof THREE.Fog) {
        scene.fog.near = 26;
        scene.fog.far = p > 0.96 ? 185 : 108;
      }
      return;
    }

    // Damp focus blend (Sound Plaza 3D Product Inspection)
    const targetFocusBlend =
      world.focus.active && world.focus.index >= 0 ? 1 : 0;
    world.focus.blend = THREE.MathUtils.damp(
      world.focus.blend,
      targetFocusBlend,
      5.2,
      dt
    );

    // Damp Flagship 3-Product Showroom Inspection blend
    const targetFlagshipBlend =
      world.progress <= 0.305 && Boolean(world.flagship.inspectedId) ? 1 : 0;
    world.flagship.blend = THREE.MathUtils.damp(
      world.flagship.blend,
      targetFlagshipBlend,
      5.2,
      dt
    );

    // Damp Studio camera preset override when inside Studio station
    const targetStudioBlend =
      inStudioActive && world.studio.view !== 'hero' ? 1 : 0;
    studioBlendRef.current = THREE.MathUtils.damp(
      studioBlendRef.current,
      targetStudioBlend,
      4.8,
      dt
    );

    const pathPose = getCameraPose(
      world.progress,
      pathPoseRef.current,
      world.isMobile,
      world.isTablet
    );

    let desiredPos = pathPose.pos;
    let desiredTarget = pathPose.target;
    let desiredFov = pathPose.fov;

    if (world.flagship.blend > 0.002 && world.flagship.inspectedId) {
      const fPose = getFlagshipInspectPose(
        world.flagship.inspectedId,
        focusPoseRef.current,
        world.isMobile
      );
      finalPosRef.current
        .copy(pathPose.pos)
        .lerp(fPose.pos, world.flagship.blend);
      finalTargetRef.current
        .copy(pathPose.target)
        .lerp(fPose.target, world.flagship.blend);
      desiredPos = finalPosRef.current;
      desiredTarget = finalTargetRef.current;
      desiredFov = THREE.MathUtils.lerp(
        pathPose.fov,
        fPose.fov,
        world.flagship.blend
      );
    }

    if (studioBlendRef.current > 0.002 && world.focus.blend < 0.05) {
      const studioPose = getStudioPresetPose(
        world.studio.view,
        studioPoseRef.current,
        world.isMobile
      );
      finalPosRef.current
        .copy(pathPose.pos)
        .lerp(studioPose.pos, studioBlendRef.current);
      finalTargetRef.current
        .copy(pathPose.target)
        .lerp(studioPose.target, studioBlendRef.current);
      desiredPos = finalPosRef.current;
      desiredTarget = finalTargetRef.current;
      desiredFov = THREE.MathUtils.lerp(
        pathPose.fov,
        studioPose.fov,
        studioBlendRef.current
      );
    }

    if (world.focus.blend > 0.001 && world.focus.index >= 0) {
      const focusPose = getFocusPose(
        world.focus.index,
        focusPoseRef.current,
        world.isMobile,
        world.focus.cutaway,
        world.focus.zoom
      );
      finalPosRef.current
        .copy(pathPose.pos)
        .lerp(focusPose.pos, world.focus.blend);
      finalTargetRef.current
        .copy(pathPose.target)
        .lerp(focusPose.target, world.focus.blend);
      desiredPos = finalPosRef.current;
      desiredTarget = finalTargetRef.current;
      desiredFov = THREE.MathUtils.lerp(
        pathPose.fov,
        focusPose.fov,
        world.focus.blend
      );
    }

    // Subtle pointer parallax + organic Steadicam breathing when cruising
    const allowParallax =
      isFinePointerRef.current &&
      !world.focus.active &&
      world.focus.blend < 0.05 &&
      studioBlendRef.current < 0.05;
    const t = state.clock.getElapsedTime();
    const breathAmp = allowParallax && world.flagship.blend < 0.05 ? 1 : 0.15;
    const breathX = Math.sin(t * 0.42) * 0.022 * breathAmp;
    const breathY = Math.cos(t * 0.29) * 0.015 * breathAmp;

    const parallaxScale = world.station === 'silence' ? 0.26 : 0.34;
    const targetPx = allowParallax ? state.pointer.x * parallaxScale + breathX : breathX;
    const targetPy = allowParallax ? state.pointer.y * 0.18 + breathY : breathY;
    parallaxRef.current.x = THREE.MathUtils.damp(
      parallaxRef.current.x,
      targetPx,
      3.6,
      dt
    );
    parallaxRef.current.y = THREE.MathUtils.damp(
      parallaxRef.current.y,
      targetPy,
      3.6,
      dt
    );

    // Subtle velocity-coupled FOV breathing & cinema banking during scroll travel
    const vel = world.scrollVelocity;
    const travelActive =
      world.focus.blend < 0.05 &&
      world.flagship.blend < 0.05 &&
      studioBlendRef.current < 0.05;
    const velFovBoost = travelActive
      ? Math.min(2.2, Math.abs(vel) * 0.085)
      : 0;
    const velBankRoll = travelActive
      ? THREE.MathUtils.clamp(-vel * 0.00055, -0.016, 0.016)
      : 0;

    const largeJump =
      initializedRef.current && cam.position.distanceTo(desiredPos) > 22;

    if (!initializedRef.current || largeJump) {
      cam.position.copy(desiredPos);
      finalTargetRef.current.copy(desiredTarget);
      cam.lookAt(desiredTarget);
      cam.fov = desiredFov;
      cam.updateProjectionMatrix();
      initializedRef.current = true;
    } else {
      cam.position.x = THREE.MathUtils.damp(
        cam.position.x,
        desiredPos.x + parallaxRef.current.x,
        5.8,
        dt
      );
      cam.position.y = THREE.MathUtils.damp(
        cam.position.y,
        desiredPos.y + parallaxRef.current.y,
        5.8,
        dt
      );
      cam.position.z = THREE.MathUtils.damp(
        cam.position.z,
        desiredPos.z,
        5.8,
        dt
      );

      const lookX = THREE.MathUtils.damp(
        finalTargetRef.current.x,
        desiredTarget.x,
        6.6,
        dt
      );
      const lookY = THREE.MathUtils.damp(
        finalTargetRef.current.y,
        desiredTarget.y,
        6.6,
        dt
      );
      const lookZ = THREE.MathUtils.damp(
        finalTargetRef.current.z,
        desiredTarget.z,
        6.6,
        dt
      );
      finalTargetRef.current.set(lookX, lookY, lookZ);

      _lookMat.lookAt(cam.position, finalTargetRef.current, _up);
      _targetQuat.setFromRotationMatrix(_lookMat);
      const desiredRoll =
        world.focus.blend > 0.05 || studioBlendRef.current > 0.05
          ? 0
          : (pathPose.roll ?? 0) + velBankRoll;
      _rollQuat.setFromAxisAngle(_zAxis, desiredRoll);
      _targetQuat.multiply(_rollQuat);
      cam.quaternion.slerp(_targetQuat, 1 - Math.exp(-7.0 * dt));

      const nextFov = THREE.MathUtils.damp(
        cam.fov,
        desiredFov + velFovBoost,
        4.4,
        dt
      );
      if (Math.abs(nextFov - cam.fov) > 0.01) {
        cam.fov = nextFov;
        cam.updateProjectionMatrix();
      }
    }

    // Dynamic atmospheric fog envelopes each world smoothly with organic color & depth
    if (scene.fog instanceof THREE.Fog) {
      const p = world.progress;
      if (p < 0.30) _fogTargetColor.copy(FOG_COLORS.flagship);
      else if (p < 0.388) _fogTargetColor.copy(FOG_COLORS.explorer);
      else if (p < 0.464) _fogTargetColor.copy(FOG_COLORS.creator);
      else if (p < 0.544) _fogTargetColor.copy(FOG_COLORS.social);
      else if (p < 0.612) _fogTargetColor.copy(FOG_COLORS.sanctuary);
      else if (p < 0.86) _fogTargetColor.copy(FOG_COLORS.plaza);
      else _fogTargetColor.copy(FOG_COLORS.atelier);

      scene.fog.color.lerp(_fogTargetColor, 1 - Math.exp(-2.6 * dt));
      const targetNear =
        world.station === 'worlds' ? 20 : world.station === 'exhibition' ? 34 : 28;
      const targetFar =
        p > 0.96
          ? 185
          : world.station === 'worlds'
          ? 74
          : world.station === 'exhibition'
          ? 136
          : 112;
      scene.fog.near = THREE.MathUtils.damp(scene.fog.near, targetNear, 3.2, dt);
      scene.fog.far = THREE.MathUtils.damp(scene.fog.far, targetFar, 3.2, dt);
    }
  });

  return null;
};
