import React, { useRef, useMemo, useState, useEffect } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { ScrollControls, Scroll, Environment, Float, MeshDistortMaterial, useScroll, Sparkles } from '@react-three/drei'
import { EffectComposer, Bloom, ChromaticAberration, DepthOfField, Vignette } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import * as THREE from 'three'

// --- UPGRADED 3D MODELS ---

// 1. Coding Model: Glowing Torus Knot (Complex Logic)
function CodingModel({ ...props }) {
  const ref = useRef()
  useFrame((state) => {
    if(ref.current) {
      ref.current.rotation.y = state.clock.elapsedTime * 0.5
      ref.current.rotation.x = state.clock.elapsedTime * 0.2
    }
  })
  return (
    <group ref={ref} {...props}>
      <mesh>
        <torusKnotGeometry args={[0.8, 0.25, 128, 32]} />
        <meshStandardMaterial color="#00ffcc" metalness={1} roughness={0.1} emissive="#003322" emissiveIntensity={2} />
      </mesh>
      <Sparkles count={50} scale={3} size={3} speed={0.4} color="#00ffcc" />
    </group>
  )
}

// 2. Spiritual Model: Real Glass Ethereal Crystal
function SpiritualModel({ ...props }) {
  const ref = useRef()
  useFrame((state) => {
    if(ref.current) ref.current.rotation.y = state.clock.elapsedTime * 0.3
  })
  return (
    <group ref={ref} {...props}>
      <mesh>
        <octahedronGeometry args={[1.2, 0]} />
