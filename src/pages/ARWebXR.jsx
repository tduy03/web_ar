// ARWebXR.jsx
import { Canvas } from "@react-three/fiber"
import { XR, ARButton, useHitTest, useXR } from "@react-three/xr"
import { Suspense, useEffect, useState } from "react"
import { useGLTF, Text } from "@react-three/drei"
import { useParams, useNavigate } from "react-router-dom"
import * as THREE from "three"
import { locations } from "../data/locations"
import { addToInventory } from "../utils/inventory"

function Model({ position, onCollected }) {
  const { scene } = useGLTF("/model.glb")
  const [hovered, setHovered] = useState(false)
  
  return (
    <group 
      position={position}
      onClick={onCollected}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <primitive object={scene.clone()} scale={hovered ? 0.6 : 0.5} />
      {hovered && (
        <Text position={[0, 1.5, 0]} fontSize={0.2} color="white">
          👆 Chạm để thu thập
        </Text>
      )}
    </group>
  )
}

function ARMode({ reward, onComplete }) {
  const [position, setPosition] = useState(null)
  const [collected, setCollected] = useState(false)
  const { isPresenting } = useXR()
  
  useHitTest((hitMatrix) => {
    if (!position && !collected) {
      const pos = new THREE.Vector3()
      pos.setFromMatrixPosition(hitMatrix)
      setPosition(pos)
    }
  })

  const collectItem = () => {
    if (collected) return
    addToInventory(reward)
    setCollected(true)
    setTimeout(() => onComplete(), 2000)
  }

  if (!isPresenting) {
    return (
      <div style={instructionStyle}>
        <h2>📱 AR Mode</h2>
        <ARButton />
      </div>
    )
  }

  return (
    <Canvas style={{ width: "100vw", height: "100vh" }}>
      <XR>
        <ambientLight intensity={0.7} />
        <directionalLight position={[5, 5, 5]} />
        
        {position && !collected && (
          <Model position={position} onCollected={collectItem} />
        )}
        
        {!position && !collected && (
          <Text position={[0, 0, -1]} fontSize={0.15} color="white">
            🔍 Di chuyển camera để tìm bề mặt
          </Text>
        )}
      </XR>
    </Canvas>
  )
}

const instructionStyle = {
  position: "fixed",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  background: "white",
  padding: 30,
  borderRadius: 20,
  textAlign: "center",
  zIndex: 1000
}

export default function ARWebXR() {
  const { id } = useParams()
  const navigate = useNavigate()
  const place = locations.find(p => p.id === parseInt(id))
  
  return <ARMode reward={place?.reward} onComplete={() => navigate("/")} />
}