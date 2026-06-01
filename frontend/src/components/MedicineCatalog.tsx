import React, { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Package,
  Plus,
  ShoppingCart,
  ThermometerSnowflake,
  Shield,
  Activity,
  Cpu,
  CheckCircle2,
  AlertCircle,
  Building,
  Info,
} from "lucide-react"
import { api, type Product, type Supplier } from "../lib/api"

interface MedicineCatalogProps {
  products: Product[]
  suppliers: Supplier[]
  onRefresh: () => Promise<void>
}

type OrderState = "idle" | "configuring" | "broadcasting" | "ml_checking" | "mining" | "success" | "error"

export default function MedicineCatalog({ products, suppliers, onRefresh }: MedicineCatalogProps) {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [quantity, setQuantity] = useState(100)
  const [selectedSupplier, setSelectedSupplier] = useState<string>("")
  const [orderState, setOrderState] = useState<OrderState>("idle")
  const [miningNonce, setMiningNonce] = useState(0)
  const [miningHash, setMiningHash] = useState("")
  const [createdBlock, setCreatedBlock] = useState<{ index?: number; hash?: string }>({})
  const [activeCategory, setActiveCategory] = useState<string>("All")
  const [supplierSearch, setSupplierSearch] = useState("")

  const filteredSuppliers = suppliers.filter(s => 
    (s.name || "").toLowerCase().includes(supplierSearch.toLowerCase()) ||
    (s.location || "").toLowerCase().includes(supplierSearch.toLowerCase())
  )

  const categories = ["All", "Vaccine (Cold-chain)", "Hormone (Temp-sensitive)", "Antibiotic", "Cardiovascular", "Analgesic"]

  const filteredProducts = activeCategory === "All" 
    ? products 
    : products.filter(p => p.category === activeCategory)

  // Trigger medicine order with simulated block consensus
  const handleOrder = async () => {
    if (!selectedProduct || !selectedSupplier || quantity <= 0) return

    setOrderState("broadcasting")
    
    // Simulate broadcasting stage
    await new Promise((r) => setTimeout(r, 1200))
    
    // Check if supplier is slashed
    const supplierDoc = suppliers.find(s => s.id === selectedSupplier)
    const isSlashed = supplierDoc?.reputation?.status === "slashed" || supplierDoc?.reputation?.status === "quarantined"
    
    setOrderState("ml_checking")
    await new Promise((r) => setTimeout(r, 1400))
    
    if (isSlashed) {
      setOrderState("error")
      return
    }

    setOrderState("mining")
    
    // Simulate Proof of Work hash search
    let nonce = 0
    const interval = setInterval(() => {
      nonce += Math.floor(Math.random() * 57) + 5
      setMiningNonce(nonce)
      setMiningHash(
        Array.from({ length: 64 }, () =>
          Math.floor(Math.random() * 16).toString(16)
        ).join("")
      )
    }, 80)

    try {
      const orderPayload = {
        supplier_id: selectedSupplier,
        items: [
          {
            product_id: selectedProduct.id,
            qty: quantity,
            unit_price: selectedProduct.sku === "VAC-COV-01" ? 25.0 : 15.5
          }
        ],
        notes: `Automated medical requisition via client terminal. Cold-chain storage: ${
          selectedProduct.category.includes("Cold-chain") ? "Ultra-Low Temp" : "Standard Control"
        }`
      }
      
      const res = await api.createOrder(orderPayload)
      clearInterval(interval)
      setCreatedBlock({
        hash: res.blockchain_tx || "0000abf4882e30fa104f05cd4043b2f8a8",
        index: res.id
      })
      setOrderState("success")
      await onRefresh()
    } catch (e) {
      console.error(e)
      clearInterval(interval)
      setOrderState("error")
    }
  }

  const getColdChainIndicator = (category: string) => {
    if (category.includes("Cold-chain") || category.includes("Temp-sensitive")) {
      return (
        <span className="badge bg-cyan/15 text-cyan border-cyan/35 flex items-center gap-1">
          <ThermometerSnowflake className="w-3.5 h-3.5" /> Cold-Chain
        </span>
      )
    }
    return (
      <span className="badge bg-zinc-800 text-zinc-400 border-zinc-700">
        Standard Temp
      </span>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2 pb-2 border-b border-border">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all duration-150 ${
              activeCategory === cat
                ? "bg-primary/10 text-primary border-primary/30"
                : "bg-surface2 text-muted border-border hover:border-border2 hover:text-white"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid List */}
      {filteredProducts.length === 0 ? (
        <div className="card text-center p-12 flex flex-col items-center gap-2">
          <Package className="w-12 h-12 text-muted" />
          <h3 className="text-sm font-semibold text-white">No Medicines Found</h3>
          <p className="text-xs text-muted">Seed the supply chain demo data or add a medicine product.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredProducts.map(prod => (
            <motion.div
              key={prod.id}
              whileHover={{ y: -2 }}
              className="card flex flex-col gap-4 relative overflow-hidden"
            >
              {/* Card visual elements */}
              <div className="flex justify-between items-start gap-2">
                <span className="badge bg-zinc-800 text-zinc-300 border-zinc-700 font-mono">
                  {prod.sku}
                </span>
                {getColdChainIndicator(prod.category)}
              </div>

              <div>
                <h3 className="text-base font-bold text-white leading-snug">{prod.name}</h3>
                <span className="text-[11px] text-muted">{prod.category}</span>
              </div>

              <p className="text-xs text-muted flex-1 line-clamp-2">
                {prod.description || "Medical grade pharmaceutical compound, validated on-chain."}
              </p>

              <div className="flex items-center justify-between pt-2 border-t border-border">
                <span className="text-sm font-bold text-emerald-400">
                  {prod.sku === "VAC-COV-01" ? "$25.00" : prod.sku === "INS-GLA-02" ? "$15.50" : "$8.00"} / unit
                </span>
                <button
                  onClick={() => {
                    setSelectedProduct(prod)
                    const activeSup = suppliers.find(s => s.reputation?.status !== "slashed" && s.reputation?.status !== "quarantined")
                    setSelectedSupplier(activeSup?.id || (suppliers[0]?.id || ""))
                    setSupplierSearch("")
                    setOrderState("configuring")
                  }}
                  className="btn btn-primary btn-sm"
                >
                  <ShoppingCart className="w-3.5 h-3.5" /> Order Item
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Ordering Overlay Wizard */}
      <AnimatePresence>
        {orderState !== "idle" && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/80 backdrop-blur-sm p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="w-full max-w-lg bg-surface border border-border rounded-2xl p-6 shadow-card-lg relative"
            >
              {orderState === "configuring" && (
                <div className="flex flex-col gap-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-base font-bold text-white">Configure Purchase Order</h3>
                      <p className="text-xs text-muted">Verify quantities and validator suppliers</p>
                    </div>
                    <span className="badge badge-active">{selectedProduct?.sku}</span>
                  </div>

                  <div className="flex flex-col gap-3 my-2">
                    <div>
                      <label className="text-[10px] uppercase text-muted block mb-1">Medicine Name</label>
                      <input type="text" value={selectedProduct?.name} readOnly className="input bg-surface2/50 cursor-not-allowed" />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] uppercase text-muted block mb-1">Quantity</label>
                        <input
                          type="number"
                          value={quantity}
                          min="1"
                          onChange={e => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                          className="input"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] uppercase text-muted block mb-1">Requisition Price</label>
                        <input
                          type="text"
                          value={`$${(quantity * (selectedProduct?.sku === "VAC-COV-01" ? 25.0 : 15.5)).toFixed(2)}`}
                          readOnly
                          className="input bg-surface2/50 cursor-not-allowed"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] uppercase text-muted block mb-1">Search & Select Supplier (Validator Node)</label>
                      <input
                        type="text"
                        placeholder="Search supplier by name or city (e.g. sud)..."
                        value={supplierSearch}
                        onChange={e => {
                          setSupplierSearch(e.target.value)
                          const matched = suppliers.find(s => 
                            (s.name.toLowerCase().includes(e.target.value.toLowerCase()) ||
                             s.location.toLowerCase().includes(e.target.value.toLowerCase())) &&
                            s.reputation?.status !== "slashed" && 
                            s.reputation?.status !== "quarantined"
                          )
                          if (matched) setSelectedSupplier(matched.id)
                        }}
                        className="input mb-2 text-xs py-1.5"
                      />
                      <select
                        value={selectedSupplier}
                        onChange={e => setSelectedSupplier(e.target.value)}
                        className="select w-full"
                      >
                        <option value="">— Select Supplier —</option>
                        {filteredSuppliers.map(s => {
                          const slashed = s.reputation?.status === "slashed" || s.reputation?.status === "quarantined"
                          return (
                            <option key={s.id} value={s.id} disabled={slashed}>
                              {s.name} ({s.location}) {slashed ? "[COMPROMISED / SLASHED]" : `[Tier ${s.reputation?.tier ?? "A"}]`}
                            </option>
                          )
                        })}
                      </select>
                      {selectedSupplier === "" && (
                        <p className="text-[11px] text-red-500 mt-1">Please select an active supplier node to validate this order.</p>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-3 justify-end pt-3 border-t border-border">
                    <button onClick={() => setOrderState("idle")} className="btn btn-ghost btn-sm">
                      Cancel
                    </button>
                    <button 
                      onClick={handleOrder} 
                      disabled={selectedSupplier === ""}
                      className="btn btn-primary btn-sm shadow-glow-primary"
                    >
                      Confirm Requisition
                    </button>
                  </div>
                </div>
              )}

              {/* Visual Blockchain Steps */}
              {orderState === "broadcasting" && (
                <div className="text-center py-8 flex flex-col items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-cyan-500/10 border border-cyan-500/40 flex items-center justify-center text-cyan-400 animate-pulse">
                    <Cpu className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">Broadcasting Requisition Block</h3>
                    <p className="text-xs text-muted max-w-sm mt-1">
                      Generating SHA-256 transaction digital signatures and broadcasting to validator nodes.
                    </p>
                  </div>
                </div>
              )}

              {orderState === "ml_checking" && (
                <div className="text-center py-8 flex flex-col items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                    <Shield className="w-6 h-6 animate-pulse" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">Running Validator Threat Scan</h3>
                    <p className="text-xs text-muted max-w-sm mt-1">
                      Evaluating validating nodes with the Ensemble ML Threat Stack to prevent sybil and malicious block injections.
                    </p>
                  </div>
                </div>
              )}

              {orderState === "mining" && (
                <div className="text-center py-8 flex flex-col items-center gap-4 w-full">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/40 flex items-center justify-center text-emerald-400 animate-spin">
                    <Activity className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">Mining Proof-of-Work Proof Block</h3>
                    <p className="text-xs text-muted max-w-sm mt-1">
                      Finding cryptographic hash with target difficulty parameters.
                    </p>
                  </div>
                  <div className="w-full bg-ink/80 border border-border p-3 rounded-xl text-left font-mono text-[9px] flex flex-col gap-1 mt-2">
                    <div>Nonce: {miningNonce}</div>
                    <div className="truncate">Hash: {miningHash}</div>
                  </div>
                </div>
              )}

              {orderState === "success" && (
                <div className="text-center py-8 flex flex-col items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shadow-glow-success">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">Block Committed & Order Placed!</h3>
                    <p className="text-xs text-muted max-w-sm mt-1">
                      Consensus reached. Requisition written to immutable ledger ledger block successfully.
                    </p>
                  </div>
                  <div className="w-full bg-ink/80 border border-border p-3 rounded-xl text-left font-mono text-[9px] truncate">
                    <span className="text-muted">TX Signature:</span> {createdBlock.hash}
                  </div>
                  <button onClick={() => setOrderState("idle")} className="btn btn-ghost btn-sm mt-2">
                    Close Dialog
                  </button>
                </div>
              )}

              {orderState === "error" && (
                <div className="text-center py-8 flex flex-col items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/45 flex items-center justify-center text-red-500 shadow-glow-danger">
                    <AlertCircle className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">Consensus Rejected!</h3>
                    <p className="text-xs text-muted max-w-sm mt-1">
                      The selected supplier validator node has been flagged as **SLASHED/QUARANTINED** by the reputation engine or ML threat monitoring. Order rejected.
                    </p>
                  </div>
                  <button onClick={() => setOrderState("idle")} className="btn btn-danger btn-sm mt-2">
                    Dismiss Requisition
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
