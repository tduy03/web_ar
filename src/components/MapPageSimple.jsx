// MapPageSimple.jsx - Đã sửa (CHỈ THAY ĐỔI 2 CHỖ)
import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { locations } from "../data/locations"
import { getDistanceFromLatLonInM } from "../utils/distance"

export default function MapPageSimple() {
  const [userLocation, setUserLocation] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserLocation({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude
          })
          setLoading(false)
        },
        (error) => {
          console.error("Lỗi GPS:", error)
          setLoading(false)
          alert("Vui lòng cho phép truy cập vị trí")
        }
      )
    } else {
      setLoading(false)
      alert("Trình duyệt không hỗ trợ GPS")
    }
  }, [])

  // === SỬA 1: Thêm hàm mở AR theo ID ===
  const openARById = (placeId) => {
    navigate(`/ar/${placeId}`)
  }

  // Giữ nguyên hàm cũ cho nút "BẮT ĐẦU TRẢI NGHIỆM AR"
  const openAR = () => {
    navigate(`/ar/1`)
  }

  if (loading) {
    return (
      <div style={loadingStyle}>
        <div className="loader"></div>
        <p>Đang lấy vị trí...</p>
      </div>
    )
  }

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <h1 style={titleStyle}>🗺️ AR Thu Thập Kho Báu</h1>
        <p style={subtitleStyle}>Đi bộ đến gần các điểm để thu thập</p>
      </div>

      {userLocation && (
        <div style={infoCardStyle}>
          <h3>📍 Vị trí hiện tại của bạn</h3>
          <p>Lat: {userLocation.lat.toFixed(6)}</p>
          <p>Lng: {userLocation.lng.toFixed(6)}</p>
        </div>
      )}

      <button 
        onClick={() => {
          if (userLocation) {
            alert(`Tọa độ của bạn:\nLat: ${userLocation.lat}\nLng: ${userLocation.lng}\nĐộ chính xác: ${userLocation.accuracy || '?'}m`)
            navigator.clipboard.writeText(`${userLocation.lat}, ${userLocation.lng}`)
            alert("Đã copy tọa độ!")
          }
        }}
        style={copyCoordButtonStyle}
      >
        📍 Lấy tọa độ hiện tại
      </button>

      <div style={placesContainerStyle}>
        <h3>🏆 Các kho báu xung quanh (cách 20-40m)</h3>
        {locations.map(place => (
          <div key={place.id} style={placeCardStyle}>
            <div style={placeInfoStyle}>
              <span style={placeIconStyle}>{place.icon}</span>
              <div>
                <strong>{place.name}</strong>
                <p style={rewardStyle}>🎁 {place.reward}</p>
              </div>
            </div>
            {/* === SỬA 2: Gọi openARById với ID riêng === */}
            <button onClick={() => openARById(place.id)} style={playButtonStyle}>
              🎮 Bắt đầu
            </button>
          </div>
        ))}
      </div>

      <button onClick={() => navigate(`/ar/test-gltf`)} style={testButtonStyle}>
        🧪 TEST: Robot GLTF (có animation)
      </button>

      {/* Nút này vẫn giữ nguyên, mở AR tổng thể */}
      <button onClick={openAR} style={startButtonStyle}>
        📱 BẮT ĐẦU TRẢI NGHIỆM AR
      </button>
    </div>
  )
}

// Styles giữ nguyên...
const testButtonStyle = {
  width: "100%",
  background: "#FF5722",
  color: "white",
  border: "none",
  padding: "16px",
  borderRadius: "16px",
  fontSize: "16px",
  fontWeight: "bold",
  cursor: "pointer",
  marginTop: "10px"
}

const loadingStyle = {
  minHeight: "100vh",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
  color: "white"
}

const containerStyle = {
  minHeight: "100vh",
  background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
  padding: "20px"
}

const headerStyle = {
  background: "white",
  borderRadius: "20px",
  padding: "20px",
  marginBottom: "20px",
  textAlign: "center"
}

const titleStyle = {
  margin: 0,
  fontSize: "24px",
  color: "#333"
}

const subtitleStyle = {
  margin: "10px 0 0",
  fontSize: "14px",
  color: "#666"
}

const infoCardStyle = {
  background: "white",
  borderRadius: "16px",
  padding: "15px",
  marginBottom: "20px"
}

const placesContainerStyle = {
  background: "white",
  borderRadius: "16px",
  padding: "20px",
  marginBottom: "20px"
}

const placeCardStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  padding: "15px",
  marginBottom: "10px",
  background: "#f5f5f5",
  borderRadius: "12px"
}

const placeInfoStyle = {
  display: "flex",
  alignItems: "center",
  gap: "12px"
}

const placeIconStyle = {
  fontSize: "32px"
}

const rewardStyle = {
  margin: "5px 0 0",
  fontSize: "12px",
  color: "#e17055"
}

const playButtonStyle = {
  background: "#4CAF50",
  color: "white",
  border: "none",
  padding: "10px 20px",
  borderRadius: "10px",
  fontWeight: "bold",
  cursor: "pointer"
}

const startButtonStyle = {
  width: "100%",
  background: "linear-gradient(135deg, #FF9800 0%, #F44336 100%)",
  color: "white",
  border: "none",
  padding: "16px",
  borderRadius: "16px",
  fontSize: "18px",
  fontWeight: "bold",
  cursor: "pointer",
  marginTop: "10px"
}

const copyCoordButtonStyle = {
  width: "100%",
  background: "#2196F3",
  color: "white",
  border: "none",
  padding: "12px",
  borderRadius: "12px",
  fontSize: "14px",
  marginTop: "10px",
  cursor: "pointer"
}

const style = document.createElement('style')
style.textContent = `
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