// ARGameCapture.jsx - Phiên bản hoàn chỉnh
import { useEffect, useRef, useState } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { useGLTF, Text, Float, Sparkles } from "@react-three/drei"
import * as THREE from "three"

// Component Model 3D
function FloatingModel({ modelPath, reward, icon, onCollect, isCollecting, isCollected }) {
  const { scene, animations } = useGLTF(modelPath)
  const modelRef = useRef()
  const mixerRef = useRef()
  const [hovered, setHovered] = useState(false)
  const [scale, setScale] = useState(1)
  
  // Khởi tạo animation mixer
  useEffect(() => {
    console.log("=== KIỂM TRA ANIMATION ===")
    console.log("Model path:", modelPath)
    console.log("Animations:", animations)
    console.log("Số lượng animation:", animations?.length)
    
    if (animations && animations.length > 0) {
      animations.forEach((anim, idx) => {
        console.log(`Animation ${idx}:`, anim.name, "duration:", anim.duration)
      })
    } else {
      console.log("❌ File GLB KHÔNG có animation!")
    }

    if (scene && animations && animations.length > 0) {
      // Tạo mixer cho scene
      mixerRef.current = new THREE.AnimationMixer(scene)
      
      // Chạy tất cả animation
      animations.forEach((clip) => {
        const action = mixerRef.current.clipAction(clip)
        action.play()
      })
    }
    
    // Cleanup khi component unmount
    return () => {
      if (mixerRef.current) {
        mixerRef.current.stopAllAction()
        mixerRef.current = null
      }
    }
  }, [scene, animations])
  
  // Cập nhật animation mỗi frame
  useFrame(({ clock }, delta) => {
    if (mixerRef.current) {
      mixerRef.current.update(delta)
    }
    
    // Hiệu ứng bay lơ lửng (vẫn giữ)
    if (modelRef.current && !isCollecting && !isCollected) {
      modelRef.current.position.y = Math.sin(clock.getElapsedTime() * 2) * 0.1
      modelRef.current.rotation.y = clock.getElapsedTime() * 0.5
    }
  })
  
  const handleClick = () => {
    if (!isCollecting && !isCollected) {
      setScale(0)
      setTimeout(() => onCollect(reward), 300)
    }
  }
  
  return (
    <group position={[0, 0, 0]}>
      <Float speed={2} rotationIntensity={1} floatIntensity={1}>
        <group 
          ref={modelRef}
          onClick={handleClick}
          onPointerOver={() => setHovered(true)}
          onPointerOut={() => setHovered(false)}
          scale={scale}
        >
          <primitive object={scene.clone()} scale={hovered ? 0.8 : 0.6} />
          {hovered && (
            <Text
              position={[0, 1.5, 0]}
              fontSize={0.25}
              color="white"
              backgroundColor="rgba(0,0,0,0.7)"
              padding={0.1}
            >
              {icon} {reward}
            </Text>
          )}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]}>
            <ringGeometry args={[0.6, 0.9, 32]} />
            <meshStandardMaterial color="#ff00ff" emissive="#ff00ff" emissiveIntensity={0.5} transparent opacity={0.7} />
          </mesh>
        </group>
      </Float>
    </group>
  )
}

// Component điều hướng
function NavigationGuide({ target, userLocation }) {
  const [direction, setDirection] = useState(0)
  const [compass, setCompass] = useState(0)

  const calculateBearing = () => {
    if (!userLocation || !target) return 0
    const φ1 = userLocation.lat * Math.PI / 180
    const φ2 = target.lat * Math.PI / 180
    const Δλ = (target.lng - userLocation.lng) * Math.PI / 180
    const y = Math.sin(Δλ) * Math.cos(φ2)
    const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ)
    let θ = Math.atan2(y, x) * 180 / Math.PI
    return (θ + 360) % 360
  }

  useEffect(() => {
    const handleOrientation = (event) => {
      if (event.webkitCompassHeading !== undefined) {
        setCompass(event.webkitCompassHeading)
      } else if (event.alpha !== null) {
        setCompass(event.alpha)
      }
    }
    
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      DeviceOrientationEvent.requestPermission().then(permissionState => {
        if (permissionState === 'granted') {
          window.addEventListener('deviceorientation', handleOrientation)
        }
      }).catch(console.error)
    } else {
      window.addEventListener('deviceorientation', handleOrientation)
    }
    return () => window.removeEventListener('deviceorientation', handleOrientation)
  }, [])

  useEffect(() => {
    if (target && userLocation) {
      const bearing = calculateBearing()
      let rotation = bearing - compass
      rotation = (rotation + 360) % 360
      setDirection(rotation)
    }
  }, [userLocation, compass, target])

  if (!target) return null

  return (
    <div style={navContainerStyle}>
      <div style={navHeaderStyle}>
        <span style={navIconStyle}>{target.icon}</span>
        <span style={navNameStyle}>{target.name}</span>
        <span style={navDistStyle}>{Math.round(target.distance)}m</span>
      </div>
      
      <div style={compassAreaStyle}>
        <div style={compassCircleStyle}>
          <div style={{...compassRotateStyle, transform: `rotate(${-compass}deg)` }}>
            <span style={northTextStyle}>N</span>
            <span style={southTextStyle}>S</span>
          </div>
          <div style={{...arrowRotateStyle, transform: `rotate(${direction}deg)` }}>
            <span style={arrowTextStyle}>⬆️</span>
          </div>
        </div>
      </div>
      
      <div style={progressAreaStyle}>
        <div style={progressBarStyle}>
          <div style={{...progressFillStyle, width: `${Math.max(0, Math.min(100, (1 - target.distance / 100) * 100))}%` }} />
        </div>
        <div style={navInstructionStyle}>
          🚶 Đi theo hướng mũi tên, còn {Math.round(target.distance)}m
        </div>
      </div>
    </div>
  )
}

// Component Particle Effect
function CaptureEffect({ onComplete }) {
  useEffect(() => {
    const timer = setTimeout(() => onComplete(), 1000)
    return () => clearTimeout(timer)
  }, [onComplete])
  return <Sparkles count={150} scale={2} size={0.3} color="#ffaa00" />
}

// Main AR Game Component
function ARGame({ nearbyLocations, allLocations, userLocation, collectedIds, onCapture }) {
  const [isCollecting, setIsCollecting] = useState(false)
  const [showDistanceList, setShowDistanceList] = useState(false)
  const [showEffect, setShowEffect] = useState(false)
  const videoRef = useRef(null)
  const [cameraReady, setCameraReady] = useState(false)
  const [error, setError] = useState(null)
  const [userInteracted, setUserInteracted] = useState(false)

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" }
      }).catch(() => navigator.mediaDevices.getUserMedia({ video: true }))
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        videoRef.current.setAttribute('playsinline', 'true')
        videoRef.current.setAttribute('autoplay', 'true')
        videoRef.current.onloadedmetadata = () => {
          videoRef.current.play()
          setCameraReady(true)
        }
      }
    } catch (err) {
      console.error("Lỗi camera:", err)
      setError("Không thể mở camera. Vui lòng cho phép quyền camera.")
    }
  }

  const handleCollect = (reward) => {
    const activeItem = nearbyLocations[0]
    if (activeItem) {
      setIsCollecting(true)
      setShowEffect(true)
      onCapture(reward, activeItem.id)
      setTimeout(() => {
        setIsCollecting(false)
        setShowEffect(false)
      }, 500)
    }
  }

  if (error) {
    return (
      <div style={errorContainerStyle}>
        <div style={errorCardStyle}>
          <div style={errorIconStyle}>📷</div>
          <h3>Lỗi camera</h3>
          <p>{error}</p>
          <button onClick={() => window.location.reload()} style={retryButtonStyle}>Thử lại</button>
        </div>
      </div>
    )
  }

  if (!userInteracted) {
    return (
      <div style={startScreenStyle} onClick={() => { setUserInteracted(true); startCamera(); }}>
        <div style={startContentStyle}>
          <div style={startIconStyle}>📱</div>
          <h2>AR Thu Thập</h2>
          <p>Chạm để bắt đầu</p>
          <button style={startButtonStyle}>👆 BẮT ĐẦU</button>
        </div>
      </div>
    )
  }

  const activeItem = nearbyLocations.length > 0 ? nearbyLocations[0] : null
  const nearestFar = !activeItem && allLocations.length > 0 
    ? allLocations.filter(l => !collectedIds.has(l.id)).sort((a,b) => a.distance - b.distance)[0]
    : null

  return (
    <div style={fullscreenStyle}>
      <video ref={videoRef} style={videoStyle} autoPlay playsInline muted />
      
      <div style={canvasWrapperStyle}>
        {cameraReady ? (
          <Canvas style={canvasStyle} camera={{ position: [0, 0, 2.5], fov: 75 }} gl={{ alpha: true }}>
            <ambientLight intensity={0.7} />
            <directionalLight position={[5, 5, 5]} intensity={1} />
            <pointLight position={[0, 2, 0]} intensity={0.5} />
            
            {activeItem && (
              <FloatingModel 
                modelPath={`/models/${activeItem.modelFile}`}
                reward={activeItem.reward}
                icon={activeItem.icon}
                onCollect={handleCollect}
                isCollecting={isCollecting}
                isCollected={collectedIds.has(activeItem.id)}
              />
            )}
            
            {showEffect && <CaptureEffect onComplete={() => setShowEffect(false)} />}
            
            <Text position={[0, -1.5, 0]} fontSize={0.15} color="white" backgroundColor="rgba(0,0,0,0.6)" padding={0.1}>
              🎯 Đã thu thập: {collectedIds.size}/{allLocations.length}
              {activeItem ? " | ✨ Vật phẩm đang ở gần! Chạm vào!" : " | 🚶 Đến gần vật phẩm để thấy AR"}
            </Text>
          </Canvas>
        ) : (
          <div style={cameraLoadingStyle}>
            <div className="loader"></div>
            <p>Đang mở camera...</p>
          </div>
        )}
      </div>
      
      {/* Điều hướng đến vật phẩm gần nhất */}
      {nearestFar && !activeItem && (
        <NavigationGuide target={nearestFar} userLocation={userLocation} />
      )}
      
      {/* Danh sách khoảng cách */}
      {/* Nút ẩn/hiện danh sách kho báu */}
<div style={toggleButtonWrapperStyle}>
  <button 
    onClick={() => setShowDistanceList(!showDistanceList)} 
    style={toggleButtonStyle}
  >
    {showDistanceList ? '📋 ▲ Ẩn danh sách' : '📋 ▼ Kho báu'}
  </button>
</div>

{/* Danh sách kho báu - chỉ hiện khi bấm nút */}
{showDistanceList && (
  <div style={distanceListPopupStyle}>
    <div style={distanceHeaderStyle}>🎁 KHO BÁU XUNG QUANH</div>
    {allLocations.map(loc => {
      const isCollected = collectedIds.has(loc.id)
      const isActive = activeItem?.id === loc.id
      return (
        <div key={loc.id} style={{
          ...distanceItemStyle,
          background: isActive ? "rgba(76, 175, 80, 0.9)" : isCollected ? "rgba(100, 100, 100, 0.7)" : "rgba(0,0,0,0.6)"
        }}>
          <span style={{ fontSize: "18px" }}>{loc.icon}</span>
          <span style={{ flex: 1, fontSize: "13px", fontWeight: "bold" }}>{loc.name}</span>
          <span style={{ fontSize: "13px", color: "#FFD700" }}>{Math.round(loc.distance)}m</span>
          {isActive && <span style={activeBadgeStyle}>✨</span>}
          {isCollected && <span style={collectedBadgeStyle}>✅</span>}
        </div>
      )
    })}
  </div>
)}
      
      <button onClick={() => window.history.back()} style={backButtonStyle}>←</button>
    </div>
  )
}

// Styles
const startScreenStyle = {
  position: "fixed", top: 0, left: 0, width: "100%", height: "100%",
  background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
  display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, cursor: "pointer"
}

const toggleButtonWrapperStyle = {
  position: "absolute",
  top: 70,
  right: 10,
  zIndex: 20,
}

const toggleButtonStyle = {
  background: "rgba(0,0,0,0.7)",
  backdropFilter: "blur(10px)",
  color: "white",
  border: "none",
  padding: "8px 14px",
  borderRadius: "25px",
  fontSize: "12px",
  fontWeight: "bold",
  cursor: "pointer",
  boxShadow: "0 2px 8px rgba(0,0,0,0.2)"
}

const distanceListPopupStyle = {
  position: "absolute",
  top: 110,
  right: 10,
  zIndex: 15,
  background: "rgba(0,0,0,0.85)",
  backdropFilter: "blur(15px)",
  borderRadius: "16px",
  padding: "12px",
  width: "220px",
  maxHeight: "320px",
  overflowY: "auto",
  boxShadow: "0 4px 15px rgba(0,0,0,0.3)",
  border: "1px solid rgba(255,255,255,0.1)"
}

const startContentStyle = { textAlign: "center", color: "white", padding: "20px" }
const startIconStyle = { fontSize: "80px", marginBottom: "20px", animation: "bounce 1s ease-in-out infinite" }
const startButtonStyle = { background: "white", color: "#667eea", border: "none", padding: "15px 30px", borderRadius: "30px", fontSize: "18px", fontWeight: "bold", marginTop: "30px", cursor: "pointer" }

const fullscreenStyle = { position: "fixed", top: 0, left: 0, width: "100%", height: "100%", overflow: "hidden", background: "#000" }
const videoStyle = { position: "absolute", top: 0, left: 0, width: "100%", height: "100%", objectFit: "cover", zIndex: 1 }
const canvasWrapperStyle = { position: "absolute", top: 0, left: 0, width: "100%", height: "100%", zIndex: 2, background: "transparent" }
const canvasStyle = { width: "100%", height: "100%", background: "transparent" }
const cameraLoadingStyle = { position: "absolute", top: 0, left: 0, width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.8)", color: "white", gap: "20px" }

const navContainerStyle = {
  position: "absolute", bottom: 20, left: 10, right: 10, zIndex: 15,
  background: "rgba(0,0,0,0.85)", backdropFilter: "blur(10px)", borderRadius: "24px", padding: "16px"
}
const navHeaderStyle = { display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", marginBottom: "15px" }
const navIconStyle = { fontSize: "24px" }
const navNameStyle = { color: "white", fontSize: "16px", fontWeight: "bold" }
const navDistStyle = { color: "#FFD700", fontSize: "14px", fontWeight: "bold" }

const compassAreaStyle = { display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "15px" }
const compassCircleStyle = { position: "relative", width: "100px", height: "100px", borderRadius: "50%", background: "rgba(255,255,255,0.1)", border: "2px solid rgba(255,255,255,0.3)" }
const compassRotateStyle = { position: "absolute", top: 0, left: 0, width: "100%", height: "100%", transition: "transform 0.3s ease" }
const northTextStyle = { position: "absolute", top: "5px", left: "50%", transform: "translateX(-50%)", fontSize: "14px", fontWeight: "bold", color: "#ff4444" }
const southTextStyle = { position: "absolute", bottom: "5px", left: "50%", transform: "translateX(-50%)", fontSize: "14px", fontWeight: "bold", color: "#aaa" }
const arrowRotateStyle = { position: "absolute", top: 0, left: 0, width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", transition: "transform 0.3s ease" }
const arrowTextStyle = { fontSize: "40px", filter: "drop-shadow(0 0 5px rgba(0,0,0,0.5))" }

const progressAreaStyle = { marginTop: "12px" }
const progressBarStyle = { height: "6px", background: "rgba(255,255,255,0.3)", borderRadius: "3px", overflow: "hidden", marginBottom: "6px" }
const progressFillStyle = { height: "100%", background: "#4CAF50", borderRadius: "3px", transition: "width 0.3s ease" }
const navInstructionStyle = { fontSize: "11px", color: "#aaa", textAlign: "center" }

const distanceListStyle = { position: "absolute", top: 70, left: 10, right: 10, zIndex: 15, background: "rgba(0,0,0,0.7)", backdropFilter: "blur(10px)", borderRadius: "16px", padding: "10px" }
const distanceHeaderStyle = { color: "#FFD700", fontSize: "11px", marginBottom: "8px", textAlign: "center" }
const distanceItemStyle = { display: "flex", alignItems: "center", gap: "8px", padding: "6px 10px", borderRadius: "10px", color: "white", fontSize: "11px", marginBottom: "4px" }
const activeBadgeStyle = { background: "#4CAF50", padding: "2px 8px", borderRadius: "12px", fontSize: "9px", whiteSpace: "nowrap" }
const collectedBadgeStyle = { background: "#666", padding: "2px 8px", borderRadius: "12px", fontSize: "9px", whiteSpace: "nowrap" }

const backButtonStyle = { position: "absolute", top: 20, left: 20, width: 44, height: 44, borderRadius: 22, background: "rgba(0,0,0,0.6)", color: "white", border: "none", fontSize: 24, cursor: "pointer", zIndex: 20, display: "flex", alignItems: "center", justifyContent: "center" }

const errorContainerStyle = { display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh", background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", padding: 20 }
const errorCardStyle = { background: "white", borderRadius: 24, padding: "30px 20px", textAlign: "center", maxWidth: 350, width: "100%" }
const errorIconStyle = { fontSize: 64, marginBottom: 20 }
const retryButtonStyle = { background: "#667eea", color: "white", border: "none", padding: "10px 20px", borderRadius: 8, cursor: "pointer", marginTop: 20 }

const style = document.createElement('style')
style.textContent = `
  @keyframes bounce { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-20px); } }
  .loader { width: 40px; height: 40px; border: 4px solid #f3f3f3; border-top: 4px solid #667eea; border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto; }
  @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
`
document.head.appendChild(style)

export default ARGame