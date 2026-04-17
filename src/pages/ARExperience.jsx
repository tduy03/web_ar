// ARExperience.jsx - Dùng GPS thật, không test mode
import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { locations } from "../data/locations"
import { addToInventory } from "../utils/inventory"
import { getDistanceFromLatLonInM } from "../utils/distance"
import ARGame from "./ARGameCapture"

export default function ARExperience() {
  const navigate = useNavigate()
  const [showCongrats, setShowCongrats] = useState(false)
  const [collectedReward, setCollectedReward] = useState("")
  const [collectedIds, setCollectedIds] = useState(new Set())
  const [userLocation, setUserLocation] = useState(null)
  const [nearbyLocations, setNearbyLocations] = useState([])
  const [allLocations, setAllLocations] = useState([])
  const [loading, setLoading] = useState(true)

  const updateLocation = (lat, lng) => {
    setUserLocation({ lat, lng })
    
    const locationsWithDist = locations.map(place => ({
      ...place,
      distance: getDistanceFromLatLonInM(lat, lng, place.lat, place.lng),
      isNearby: getDistanceFromLatLonInM(lat, lng, place.lat, place.lng) <= place.radius
    }))
    
    setAllLocations(locationsWithDist)
    
    const nearby = locationsWithDist.filter(p => p.isNearby && !collectedIds.has(p.id))
    setNearbyLocations(nearby)
    
    console.log(`📍 Vị trí: ${lat.toFixed(6)}, ${lng.toFixed(6)}`)
    console.log("📊 Khoảng cách:")
    locationsWithDist.forEach(p => {
      console.log(`  ${p.name}: ${Math.round(p.distance)}m - ${p.isNearby ? '✅ Đến gần rồi!' : '❌'}`)
    })
  }

  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          updateLocation(position.coords.latitude, position.coords.longitude)
          setLoading(false)
        },
        (error) => {
          console.error("Lỗi GPS:", error)
          alert("Vui lòng cho phép truy cập vị trí để chơi")
          setLoading(false)
        }
      )

      const watchId = navigator.geolocation.watchPosition(
        (position) => {
          updateLocation(position.coords.latitude, position.coords.longitude)
        },
        (error) => console.error("Lỗi theo dõi:", error),
        { enableHighAccuracy: true, distanceFilter: 5 }
      )

      return () => {
        if (watchId) navigator.geolocation.clearWatch(watchId)
      }
    } else {
      alert("Trình duyệt không hỗ trợ GPS")
      setLoading(false)
    }
  }, [collectedIds])

  const handleCapture = (reward, placeId) => {
    addToInventory(reward)
    setCollectedIds(prev => new Set([...prev, placeId]))
    setCollectedReward(reward)
    setShowCongrats(true)
    
    setTimeout(() => {
      setShowCongrats(false)
    }, 2000)
  }

  const remainingLocations = allLocations.filter(p => !collectedIds.has(p.id))

  if (loading) {
    return (
      <div style={loadingContainerStyle}>
        <div className="loader"></div>
        <p>Đang xác định vị trí của bạn...</p>
      </div>
    )
  }

  if (remainingLocations.length === 0 && allLocations.length > 0) {
    return (
      <div style={completeContainerStyle}>
        <div style={completeCardStyle}>
          <div style={completeIconStyle}>🎉</div>
          <h2>Chúc mừng!</h2>
          <p>Bạn đã thu thập hết tất cả kho báu!</p>
          <button onClick={() => navigate("/")} style={completeButtonStyle}>
            ← Quay lại
          </button>
        </div>
      </div>
    )
  }

  return (
    <>
      <ARGame 
        nearbyLocations={nearbyLocations}
        allLocations={allLocations}
        userLocation={userLocation}
        collectedIds={collectedIds}
        onCapture={handleCapture}
      />
      
      {showCongrats && (
        <div style={toastStyle}>
          <div style={toastContentStyle}>
            <span style={toastIconStyle}>🏆</span>
            <span>Đã thu thập: <strong>{collectedReward}</strong></span>
          </div>
        </div>
      )}
    </>
  )
}

// Styles
const loadingContainerStyle = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "100vh",
  background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
  color: "white",
  gap: 20
}

const completeContainerStyle = {
  position: "fixed",
  top: 0,
  left: 0,
  width: "100%",
  height: "100%",
  background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 100
}

const completeCardStyle = {
  background: "white",
  borderRadius: 32,
  padding: "40px",
  textAlign: "center",
  maxWidth: 350,
  width: "90%"
}

const completeIconStyle = { fontSize: 64, marginBottom: 20 }
const completeButtonStyle = {
  background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
  color: "white",
  border: "none",
  padding: "12px 24px",
  borderRadius: 12,
  fontSize: 16,
  fontWeight: "bold",
  cursor: "pointer",
  marginTop: 20
}

const toastStyle = {
  position: "fixed",
  top: 80,
  left: 20,
  right: 20,
  zIndex: 30,
  animation: "slideDown 0.3s ease-out, fadeOut 0.3s ease-out 1.7s forwards"
}

const toastContentStyle = {
  background: "linear-gradient(135deg, #4CAF50 0%, #45a049 100%)",
  color: "white",
  padding: "12px 20px",
  borderRadius: "30px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 10,
  fontSize: "16px",
  fontWeight: "bold",
  boxShadow: "0 4px 15px rgba(0,0,0,0.2)"
}

const toastIconStyle = { fontSize: 24 }

const style = document.createElement('style')
style.textContent = `
  @keyframes slideDown {
    from { transform: translateY(-100px); opacity: 0; }
    to { transform: translateY(0); opacity: 1; }
  }
  @keyframes fadeOut {
    from { opacity: 1; }
    to { opacity: 0; visibility: hidden; }
  }
  .loader {
    width: 40px;
    height: 40px;
    border: 4px solid #f3f3f3;
    border-top: 4px solid #667eea;
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin: 0 auto;
  }
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`
document.head.appendChild(style)