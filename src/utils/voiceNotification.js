// voiceNotification.js
// voiceNotification.js
export async function playVoiceNotification(placeName, distance) {
  return new Promise((resolve) => {
    console.log(`🗣️ Đang phát giọng nói cho: ${placeName}, cách ${Math.round(distance)}m`)
    
    // Kiểm tra hỗ trợ Speech Synthesis
    if (!window.speechSynthesis) {
      console.warn("⚠️ Trình duyệt không hỗ trợ giọng nói")
      alert(`🔊 Thông báo: Bạn đang đến gần ${placeName}! Cách ${Math.round(distance)}m`)
      resolve()
      return
    }

    // Dừng các giọng nói đang phát
    window.speechSynthesis.cancel()

    // Tạo nội dung thông báo
    let message = ""
    if (distance <= 10) {
      message = `Chúc mừng! Bạn đã đến ${placeName}. Hãy mở camera AR để thu thập phần thưởng ngay!`
    } else {
      message = `Chào mừng bạn đến với khu vực ${placeName}. Cách bạn ${Math.round(distance)} mét. Hãy di chuyển đến gần hơn để thu thập phần thưởng.`
    }
    
    const utterance = new SpeechSynthesisUtterance(message)
    
    // Cấu hình giọng nói
    utterance.lang = "vi-VN"
    utterance.rate = 0.9
    utterance.pitch = 1.0
    utterance.volume = 1.0
    
    // Chọn giọng nói tiếng Việt nếu có
    const setVoice = () => {
      const voices = window.speechSynthesis.getVoices()
      console.log("🎤 Các giọng nói có sẵn:", voices.map(v => v.lang))
      
      const vietnameseVoice = voices.find(voice => 
        voice.lang.includes("vi") || voice.lang.includes("VN")
      )
      if (vietnameseVoice) {
        utterance.voice = vietnameseVoice
        console.log("✅ Đã chọn giọng tiếng Việt:", vietnameseVoice.name)
      } else {
        console.log("⚠️ Không tìm thấy giọng tiếng Việt, dùng giọng mặc định")
      }
    }
    
    // Load voices nếu chưa có
    if (window.speechSynthesis.getVoices().length === 0) {
      window.speechSynthesis.onvoiceschanged = setVoice
    } else {
      setVoice()
    }
    
    // Xử lý sự kiện
    utterance.onend = () => {
      console.log("✅ Đã phát xong thông báo")
      resolve()
    }
    
    utterance.onerror = (error) => {
      console.error("❌ Lỗi phát giọng nói:", error)
      alert(`🔊 ${message}`)
      resolve()
    }
    
    // Phát giọng nói
    window.speechSynthesis.speak(utterance)
  })
}

// Hàm thông báo khi đến gần nhiều điểm
export async function checkAndNotifyNearby(userLat, userLng, locations, notifiedSet) {
  const nearbyPlaces = locations.filter(place => {
    const distance = getDistanceFromLatLonInM(userLat, userLng, place.lat, place.lng)
    return distance <= place.radius && !notifiedSet.has(place.id)
  })
  
  for (const place of nearbyPlaces) {
    await playVoiceNotification(place.name, distance)
    notifiedSet.add(place.id)
  }
  
  return nearbyPlaces
}