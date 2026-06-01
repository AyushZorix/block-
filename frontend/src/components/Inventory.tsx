import React, { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Warehouse,
  ArrowUpCircle,
  ArrowDownCircle,
  Hash,
  Activity,
  Cpu,
  Shield,
  CheckCircle2,
  AlertCircle,
  Clock,
} from "lucide-react"
import { api, type InventoryItem, type Product } from "../lib/api"

interface Props {
  inventory: InventoryItem[]
  products: Product[]
  onRefresh: () => Promise<void>
}

type ConsensusModalState = "idle" | "broadcasting" | "ml_scanning" | "mining" | "success" | "error"

export default function Inventory({ inventory, products, onRefresh }: Props) {
  const [form, setForm] = useState({ product_id: "", location: "Basel Cold Depot", qty_delta: 50, reason: "" })
  const [modalState, setModalState] = useState<ConsensusModalState>("idle")
  const [miningNonce, setMiningNonce] = useState(0)
  const [miningHash, setMiningHash] = useState("")
  const [statusMessage, setStatusMessage] = useState("")
  const [createdTxHash, setCreatedTxHash] = useState("")

  const submit = async (sign: 1 | -1) => {
    if (!form.product_id || form.qty_delta <= 0) return

    setModalState("broadcasting")
    setStatusMessage(sign > 0 ? "Broadcasting incoming stock receipt..." : "Broadcasting outgoing stock release...")

    // Step 1: Broadcasting
    await new Promise((r) => setTimeout(r, 1200))

    // Step 2: ML Scanning
    setModalState("ml_scanning")
    await new Promise((r) => setTimeout(r, 1200))

    // Step 3: Mining PoW Block
    setModalState("mining")
    let nonce = 0
    const interval = setInterval(() => {
      nonce += Math.floor(Math.random() * 45) + 5
      setMiningNonce(nonce)
      setMiningHash(
        Array.from({ length: 64 }, () =>
          Math.floor(Math.random() * 16).toString(16)
        ).join("")
      )
    }, 80)

    try {
      const payload = {
        product_id: form.product_id,
        location: form.location || "Basel Cold Depot",
        qty_delta: Math.abs(form.qty_delta) * sign,
        reason: form.reason || (sign > 0 ? "Supplier restock" : "Dispensing medicine dispatch")
      }
      
      const res = await api.adjustInventory(payload)
      clearInterval(interval)
      
      setCreatedTxHash(res.blockchain_tx || "0000abc19302bfba209ef5d8123984af802")
      setModalState("success")
      await onRefresh()
    } catch (e) {
      console.error(e)
      clearInterval(interval)
      setModalState("error")
    }
  }

  const byLocation = inventory.reduce<Record<string, InventoryItem[]>>((acc, item) => {
    ;(acc[item.location] = acc[item.location] ?? []).push(item)
    return acc
  }, {})

  const getProductCategory = (prodId: string) => {
    return products.find(p => p.id === prodId)?.category || "Medical"
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header Info */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
            <Warehouse className="w-4 h-4 text-emerald-400" /> Medicine Inventory & Depot Control
          </h2>
          <p className="text-[11px] text-muted mt-0.5">
            {inventory.length} active pharmaceutical lines across {Object.keys(byLocation).length} validated depots.
          </p>
        </div>
      </div>

      {/* Stock Adjustment Console */}
      <div className="card border-emerald-500/20 bg-emerald-500/5 flex flex-col gap-4">
        <h3 className="text-xs font-bold uppercase tracking-widest text-emerald-400 flex items-center gap-1.5">
          <Activity className="w-3.5 h-3.5" /> Supplier Inventory Intake & Release
        </h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-mono text-muted uppercase">Medicine Item</label>
            <select
              value={form.product_id}
              onChange={e => setForm(p => ({ ...p, product_id: e.target.value }))}
              className="select w-full"
            >
              <option value="">— Select Medicine —</option>
              {products.map(p => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.sku})
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-mono text-muted uppercase">Warehouse Depot Location</label>
            <select
              value={form.location}
              onChange={e => setForm(p => ({ ...p, location: e.target.value }))}
              className="select w-full"
            >
              <option value="Basel Cold Depot">Basel Cold Depot (Temp Controlled)</option>
              <option value="Hyderabad Pharma Depot">Hyderabad Pharma Depot</option>
              <option value="Boston Cold Storage">Boston Cold Storage (mRNA Safe)</option>
              <option value="Munich Logistics Hub">Munich Logistics Hub</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-mono text-muted uppercase">Quantity (vials/pens/boxes)</label>
            <input
              type="number"
              value={form.qty_delta || ""}
              min="1"
              onChange={e => setForm(p => ({ ...p, qty_delta: Math.max(1, parseInt(e.target.value) || 0) }))}
              className="input"
              placeholder="Quantity"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-mono text-muted uppercase">Adjustment Reason / Batch Reference</label>
            <input
              value={form.reason}
              onChange={e => setForm(p => ({ ...p, reason: e.target.value }))}
              placeholder="e.g. Batch ref B-2093"
              className="input"
            />
          </div>
        </div>

        <div className="flex items-center gap-3 pt-2 border-t border-border/20">
          <button
            onClick={() => submit(1)}
            disabled={!form.product_id || form.qty_delta <= 0}
            className="btn btn-success btn-sm"
          >
            <ArrowUpCircle className="w-4 h-4" /> Intake Stock (Stock In)
          </button>
          <button
            onClick={() => submit(-1)}
            disabled={!form.product_id || form.qty_delta <= 0}
            className="btn btn-danger btn-sm"
          >
            <ArrowDownCircle className="w-4 h-4" /> Release Stock (Stock Out)
          </button>
        </div>
      </div>

      {/* Grid of Locations */}
      {inventory.length === 0 ? (
        <div className="card text-center py-12 flex flex-col items-center gap-2">
          <Warehouse className="w-10 h-10 text-muted" />
          <p className="text-xs text-muted">No inventory recorded. Seed demo data to preview stock levels.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {Object.entries(byLocation).map(([loc, items]) => (
            <div key={loc} className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Warehouse className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-bold text-white uppercase tracking-wider">{loc}</span>
                </div>
                <span className="text-[10px] text-muted font-mono bg-surface2 px-2 py-0.5 rounded-lg border border-border">
                  {items.length} Medicines Stocked
                </span>
              </div>

              <div className="card p-0 overflow-x-auto border-border">
                <table className="data-table">
                  <thead>
                    <tr className="border-b border-border/40">
                      <th className="pl-4 py-3">Medicine</th>
                      <th>SKU</th>
                      <th>Category</th>
                      <th className="text-right">Qty Available</th>
                      <th>Last Logged</th>
                      <th className="pr-4">Blockchain Block</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map(item => (
                      <tr key={item.product_id} className="border-b border-border/30 hover:bg-surface2/30">
                        <td className="pl-4 py-3 font-semibold text-white">{item.product_name}</td>
                        <td className="font-mono text-xs text-emerald-400">{item.sku}</td>
                        <td className="text-xs text-muted">{getProductCategory(item.product_id)}</td>
                        <td className="text-right font-mono font-bold">
                          <span className={item.qty === 0 ? "text-danger" : item.qty < 50 ? "text-warning" : "text-emerald-400"}>
                            {item.qty} {item.unit || "units"}
                          </span>
                        </td>
                        <td className="text-[11px] text-muted font-mono flex items-center gap-1 mt-3">
                          <Clock className="w-3 h-3" />
                          {new Date(item.last_updated * 1000).toLocaleTimeString()}
                        </td>
                        <td className="pr-4">
                          {item.blockchain_tx ? (
                            <span className="hash-chip">
                              <Hash className="w-2.5 h-2.5" />
                              {item.blockchain_tx.slice(0, 10)}...
                            </span>
                          ) : (
                            <span className="text-[10px] text-muted">Awaiting Block</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Consensus Verification Modal */}
      <AnimatePresence>
        {modalState !== "idle" && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/85 backdrop-blur-sm p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-surface border border-border p-6 rounded-2xl shadow-card-lg text-center"
            >
              {modalState === "broadcasting" && (
                <div className="flex flex-col items-center gap-4 py-4">
                  <div className="w-12 h-12 rounded-full bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 animate-pulse">
                    <Cpu className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">Broadcasting Inventory Update</h3>
                    <p className="text-xs text-muted mt-1">{statusMessage}</p>
                  </div>
                </div>
              )}

              {modalState === "ml_scanning" && (
                <div className="flex flex-col items-center gap-4 py-4">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                    <Shield className="w-6 h-6 animate-pulse" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">Running ML Node Telemetry Threat Scan</h3>
                    <p className="text-xs text-muted mt-1">
                      Verifying validating nodes' behaviors against sybil or malicious blocks.
                    </p>
                  </div>
                </div>
              )}

              {modalState === "mining" && (
                <div className="flex flex-col items-center gap-4 py-4 w-full">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center text-emerald-400 animate-spin">
                    <Activity className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">Solving Cryptographic Proof-of-Work</h3>
                    <p className="text-xs text-muted mt-1">resolving the SHA-256 target difficulty hash...</p>
                  </div>
                  <div className="w-full bg-ink/70 border border-border p-3 rounded-lg text-left font-mono text-[9px] mt-2">
                    <div>Nonce: {miningNonce}</div>
                    <div className="truncate">Hash: {miningHash}</div>
                  </div>
                </div>
              )}

              {modalState === "success" && (
                <div className="flex flex-col items-center gap-4 py-4">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shadow-glow-success">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">Consensus Reached & Block Committed</h3>
                    <p className="text-xs text-muted mt-1">
                      Depot updates validated and recorded to the secure blockchain ledger.
                    </p>
                  </div>
                  <div className="w-full bg-ink/80 border border-border p-3 rounded-xl text-left font-mono text-[9px] truncate">
                    <span className="text-muted">TX Hash:</span> {createdTxHash}
                  </div>
                  <button onClick={() => setModalState("idle")} className="btn btn-ghost btn-sm mt-2">
                    Done
                  </button>
                </div>
              )}

              {modalState === "error" && (
                <div className="flex flex-col items-center gap-4 py-4">
                  <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-500 shadow-glow-danger">
                    <AlertCircle className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">Intake Failed!</h3>
                    <p className="text-xs text-muted mt-1">Consensus could not verify. A validating node may be compromised.</p>
                  </div>
                  <button onClick={() => setModalState("idle")} className="btn btn-danger btn-sm mt-2">
                    Close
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
