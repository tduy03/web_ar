export function getInventory() {
  const data = localStorage.getItem("inventory")
  return data ? JSON.parse(data) : []
}

export function addToInventory(item) {
  const current = getInventory()
  if (!current.includes(item)) {
    const updated = [...current, item]
    localStorage.setItem("inventory", JSON.stringify(updated))
  }
}