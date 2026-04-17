// ARTestNewModel.jsx - Test file GLB mới từ Sketchfab
import { useEffect, useRef, useState } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { useGLTF, useAnimations, Text, OrbitControls } from "@react-three/drei"
import * as THREE from "three"

function NewModel({ modelPath, onLoadComplete }) {
  const { scene, animations } = useGLTF(modelPath)
  const groupRef = useRef()
  const { actions, mixer } = useAnimations(animations, groupRef)
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState(false)

  useEffect(() => {
    if (scene && !loaded) {
      setLoaded(true)
      if (onLoadComplete) onLoadComplete(true)
      console.log("✅ Model đã tải thành công:", modelPath)
      console.log("📊 Số lượng animation:", animations?.length || 0)
    }
  }, [scene])

  useEffect(() => {
    if (actions && Object.keys(actions).length > 0) {
      // Phát animation đầu tiên
      const firstAction = Object.values(actions)[0]
      firstAction.play()
      console.log("🎬 Đang phát animation")
    }
  }, [actions])

  useFrame(({ clock }) => {
    if (groupRef.current) {
      // Xoay nhẹ model
      groupRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.3) * 0.5
      // Bay lên xuống nhẹ
      groupRef.current.position.y = Math.sin(clock.getElapsedTime() * 1.5) * 0.1
    }
  })

  if (error) {
    return (
      <Text position={[0, 0, 0]} fontSize={0.2} color="red">
        ❌ Lỗi tải model
      </Text>
    )
  }

  return (
    <group ref={groupRef} position={[0, -0.5, 0]} scale={0.5}>
      <primitive object={scene} />
    </group>
  )
}

export default function ARTestNewModel() {
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)
  const [modelLoaded, setModelLoaded] = useState(false)
  const [modelInfo, setModelInfo] = useState(null)
  const videoRef = useRef(null)
  const [cameraReady, setCameraReady] = useState(false)
  
  // THAY ĐỔI ĐƯỜNG DẪN NÀY THÀNH FILE CỦA BẠN
  const MODEL_PATH = "/models/bird_animations_alex.glb"  // ← SỬA TÊN FILE
  
  useEffect(() => {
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
        setError("Không thể mở camera: " + err.message)
      }
    }
    startCamera()
  }, [])
  
  // Kiểm tra file có tồn tại không
  useEffect(() => {
    fetch(MODEL_PATH)
      .then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res
      })
      .then(() => console.log("✅ File model tồn tại:", MODEL_PATH))
      .catch(err => {
        console.error("❌ Không tìm thấy file:", MODEL_PATH)
        setModelInfo({
          error: true,
          message: `Không tìm thấy file "${MODEL_PATH}". Hãy kiểm tra lại tên file và đường dẫn.`
        })
      })
  }, [])
  
  if (error) {
    return (
      <div style={errorStyle}>
        <div style={errorContentStyle}>
          <div style={errorIconStyle}>📷</div>
          <h3>Lỗi camera</h3>
          <p>{error}</p>
          <button onClick={() => window.history.back()} style={backButtonStyle}>← Quay lại</button>
        </div>
      </div>
    )
  }
  
  return (
    <div style={fullscreenStyle}>
      <video ref={videoRef} style={videoStyle} autoPlay playsInline muted />
      
      <div style={canvasWrapperStyle}>
        {cameraReady ? (
          <Canvas camera={{ position: [0, 0, 2.5], fov: 75 }} gl={{ alpha: true }}>
            <ambientLight intensity={0.7} />
            <directionalLight position={[5, 5, 5]} intensity={1} />
            <pointLight position={[0, 2, 0]} intensity={0.5} />
            
            <NewModel 
              modelPath={MODEL_PATH} 
              onLoadComplete={(success) => {
                setLoading(false)
                setModelLoaded(success)
              }}
            />
            
            {loading && (
              <Text position={[0, 0, 0]} fontSize={0.2} color="white">
                🔄 Đang tải model...
              </Text>
            )}
          </Canvas>
        ) : (
          <div style={loadingStyle}>
            <div className="loader"></div>
            <p>Đang mở camera...</p>
          </div>
        )}
      </div>
      
      <button onClick={() => window.history.back()} style={backButtonStyle}>←</button>
      
      <div style={infoStyle}>
        {modelInfo?.error ? (
          <span style={{ color: "#ff6666" }}>❌ {modelInfo.message}</span>
        ) : modelLoaded ? (
          <span style={{ color: "#4CAF50" }}>✅ Model đã tải thành công! Đang hiển thị trong AR.</span>
        ) : (
          <span>🔄 Đang tải model từ thư mục /models/...</span>
        )}
      </div>
      
      <div style={instructionStyle}>
        💡 Mẹo: Model sẽ tự động xoay và bay lơ lửng. Bạn có thể xoay điện thoại để xem từ nhiều góc!
      </div>
    </div>
  )
}

// Styles
const fullscreenStyle = {
  position: "fixed", top: 0, left: 0, width: "100%", height: "100%", background: "#000"
}
const videoStyle = {
  position: "absolute", top: 0, left: 0, width: "100%", height: "100%", objectFit: "cover", zIndex: 1
}
const canvasWrapperStyle = {
  position: "absolute", top: 0, left: 0, width: "100%", height: "100%", zIndex: 2, background: "transparent"
}
const loadingStyle = {
  position: "absolute", top: 0, left: 0, width: "100%", height: "100%",
  display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
  background: "rgba(0,0,0,0.8)", color: "white", gap: 20, zIndex: 3
}
const backButtonStyle = {
  position: "absolute", top: 20, left: 20, width: 44, height: 44, borderRadius: 22,
  background: "rgba(0,0,0,0.6)", color: "white", border: "none", fontSize: 24,
  cursor: "pointer", zIndex: 20, display: "flex", alignItems: "center", justifyContent: "center"
}
const infoStyle = {
  position: "absolute", bottom: 60, left: 20, right: 20,
  background: "rgba(0,0,0,0.7)", color: "#FFD700", padding: 10, borderRadius: 10,
  textAlign: "center", zIndex: 20, fontSize: 12
}
const instructionStyle = {
  position: "absolute", bottom: 20, left: 20, right: 20,
  background: "rgba(0,0,0,0.5)", color: "#aaa", padding: 8, borderRadius: 8,
  textAlign: "center", zIndex: 20, fontSize: 10
}
const errorStyle = {
  position: "fixed", top: 0, left: 0, width: "100%", height: "100%",
  display: "flex", alignItems: "center", justifyContent: "center",
  background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
}
const errorContentStyle = {
  background: "white", borderRadius: 24, padding: "30px", textAlign: "center", maxWidth: 300
}
const errorIconStyle = { fontSize: 48, marginBottom: 20 }