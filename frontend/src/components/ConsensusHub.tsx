import React, { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Activity,
  Cpu,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Zap,
  Server,
  Fingerprint,
  RefreshCw,
  Plus,
  Play,
  CheckCircle2,
} from "lucide-react"
import { api, type Block, type Node, type KPIs } from "../lib/api"

interface ConsensusHubProps {
  blocks: Block[]
  nodes: Node[]
  kpis: KPIs | null
  onRefresh: () => Promise<void>
}

type ConsensusStep = "idle" | "broadcast" | "ml_scan" | "voting" | "pow" | "committed"

export default function ConsensusHub({ blocks, nodes, kpis, onRefresh }: ConsensusHubProps) {
  const [txPayload, setTxPayload] = useState({
    type: "medicine_order",
    product: "Comirnaty COVID-19 Vaccine",
    qty: 100,
    client: "Central Distribution Clinic",
  })
  
  const [currentStep, setCurrentStep] = useState<ConsensusStep>("idle")
  const [miningNonce, setMiningNonce] = useState(0)
  const [miningHash, setMiningHash] = useState("")
  const [anomalyReport, setAnomalyReport] = useState<{ node_id: string; prob: number; is_threat: boolean }[]>([])
  const [voteCount, setVoteCount] = useState({ yes: 0, total: 0, ratio: 0 })
  const [newBlockDetails, setNewBlockDetails] = useState<{ index: number; hash: string } | null>(null)
  const [isMining, setIsMining] = useState(false)
  const [customTx, setCustomTx] = useState("")

  // Simulate step-by-step consensus mechanism
  const triggerConsensus = async (payloadToSend: any) => {
    if (isMining) return
    setIsMining(true)
    setNewBlockDetails(null)
    
    // Step 1: Broadcast
    setCurrentStep("broadcast")
    await new Promise((r) => setTimeout(r, 1500))

    // Step 2: Ensemble ML Threat Scan
    setCurrentStep("ml_scan")
    // Fetch live node threat telemetry
    const scanResults = nodes.map(n => ({
      node_id: n.node_id,
      prob: n.mal_prob,
      is_threat: n.mal_prob > 0.7 || n.status !== "active"
    }))
    setAnomalyReport(scanResults)
    await new Promise((r) => setTimeout(r, 2000))

    // Step 3: Bayesian Consensus Voting
    setCurrentStep("voting")
    const activeNodes = nodes.filter(n => n.status === "active")
    const totalWeight = nodes.reduce((sum, n) => sum + (n.status === "active" ? n.weight : 0), 0)
    const totalPossible = nodes.reduce((sum, n) => sum + n.weight, 0)
    setVoteCount({
      yes: activeNodes.length,
      total: nodes.length,
      ratio: totalPossible > 0 ? totalWeight / totalPossible : 1
    })
    await new Promise((r) => setTimeout(r, 1800))

    // Step 4: Proof of Work Mining
    setCurrentStep("pow")
    let nonce = 0
    const interval = setInterval(() => {
      nonce += Math.floor(Math.random() * 123) + 12
      setMiningNonce(nonce)
      setMiningHash(
        Array.from({ length: 64 }, () =>
          Math.floor(Math.random() * 16).toString(16)
        ).join("")
      )
    }, 80)

    try {
      // Actually submit the transaction to the blockchain backend
      const res = await api.addTx(payloadToSend)
      clearInterval(interval)
      
      setMiningHash(res.hash)
      setNewBlockDetails({
        index: res.block_index,
        hash: res.hash
      })
      
      // Step 5: Committed
      setCurrentStep("committed")
      await onRefresh()
    } catch (error) {
      console.error("Consensus failed:", error)
      clearInterval(interval)
      setCurrentStep("idle")
      alert("Consensus rejected: Malicious/untrusted network conditions detected or insufficient honest nodes!")
    } finally {
      setIsMining(false)
    }
  }

  const handleManualAdd = () => {
    const payload = {
      type: "manual_log",
      description: customTx || "Manual pharmaceutical ledger entry",
      timestamp: Date.now() / 1000
    }
    triggerConsensus(payload)
    setCustomTx("")
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Visual Header */}
      <div className="card bg-gradient-card border-emerald-500/20 relative overflow-hidden p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shadow-glow-primary">
            <Cpu className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Consensus & Blockchain Hub</h2>
            <p className="text-xs text-muted">
              Live visual monitor of the SHA-256 Proof of Work & Bayesian Ensemble ML threat scanning validation pipeline.
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <div className="text-center px-4 py-2 bg-ink/50 border border-border rounded-xl">
            <div className="text-[10px] text-muted uppercase">Difficulty</div>
            <div className="text-lg font-bold font-mono text-emerald-400">{kpis?.difficulty ?? 2}</div>
          </div>
          <div className="text-center px-4 py-2 bg-ink/50 border border-border rounded-xl">
            <div className="text-[10px] text-muted uppercase">Validation Gate</div>
            <div className="text-lg font-bold font-mono text-emerald-400">≥ 60% Weight</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Panel: Simulation Control */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="card flex flex-col gap-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Zap className="w-4 h-4 text-emerald-400" /> Commit Medicine Record
            </h3>
            <p className="text-xs text-muted">
              Submit a custom log or order. This will broadcast to the nodes, trigger reputation scoring, ML scans, and mine a new block.
            </p>
            
            <div className="flex flex-col gap-3">
              <div>
                <label className="text-[10px] uppercase text-muted block mb-1">Payload Type</label>
                <select
                  value={txPayload.type}
                  onChange={(e) => setTxPayload(prev => ({ ...prev, type: e.target.value }))}
                  className="select w-full"
                  disabled={isMining}
                >
                  <option value="medicine_order">Medicine Order (Client Purchase)</option>
                  <option value="cold_chain_alert">Cold-Chain Checkpoint Log</option>
                  <option value="sterile_qc_inspect">Sterile Chamber Inspection</option>
                  <option value="manual_log">Custom Pharmaceutical Audit</option>
                </select>
              </div>

              {txPayload.type === "medicine_order" && (
                <>
                  <div>
                    <label className="text-[10px] uppercase text-muted block mb-1">Medicine Item</label>
                    <input
                      type="text"
                      value={txPayload.product}
                      onChange={(e) => setTxPayload(prev => ({ ...prev, product: e.target.value }))}
                      className="input"
                      disabled={isMining}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase text-muted block mb-1">Quantity (vials/pens)</label>
                    <input
                      type="number"
                      value={txPayload.qty}
                      onChange={(e) => setTxPayload(prev => ({ ...prev, qty: parseInt(e.target.value) || 0 }))}
                      className="input"
                      disabled={isMining}
                    />
                  </div>
                </>
              )}

              {txPayload.type !== "medicine_order" && (
                <div>
                  <label className="text-[10px] uppercase text-muted block mb-1">Ledger Note / Log Data</label>
                  <input
                    type="text"
                    value={customTx}
                    placeholder="Enter details to write into transaction..."
                    onChange={(e) => setCustomTx(e.target.value)}
                    className="input"
                    disabled={isMining}
                  />
                </div>
              )}

              <button
                onClick={() => {
                  if (txPayload.type === "medicine_order") {
                    triggerConsensus(txPayload)
                  } else {
                    handleManualAdd()
                  }
                }}
                disabled={isMining || (txPayload.type !== "medicine_order" && !customTx)}
                className="btn btn-primary w-full justify-center mt-2 shadow-glow-primary"
              >
                {isMining ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Play className="w-4 h-4" />
                )}
                {isMining ? "Processing Consensus..." : "Broadcast & Mine Block"}
              </button>
            </div>
          </div>

          {/* Current Chain State Brief */}
          <div className="card flex flex-col gap-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-white">Live Block Queue</h3>
              <span className="text-[10px] text-muted font-mono">{blocks.length} blocks</span>
            </div>
            <div className="flex flex-col gap-2 max-h-[300px] overflow-y-auto pr-1">
              {blocks.map((block) => (
                <div key={block.index} className="p-3 bg-surface2 border border-border rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-xs font-mono font-bold text-emerald-400">
                      #{block.index}
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-white truncate max-w-[150px]">
                        {block.transactions[0]?.type === "genesis" 
                          ? "Genesis Block" 
                          : block.transactions[0]?.product || block.transactions[0]?.type || "Transaction"}
                      </div>
                      <div className="text-[9px] text-muted font-mono truncate max-w-[150px]">
                        {block.hash}
                      </div>
                    </div>
                  </div>
                  <span className="text-[9px] text-emerald-400/80 font-mono">
                    {new Date(block.timestamp * 1000).toLocaleTimeString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Panel: Interactive Step Visualizer */}
        <div className="lg:col-span-8 card bg-surface flex flex-col gap-6 relative overflow-hidden">
          <div className="flex justify-between items-center pb-2 border-b border-border">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-400" /> Live Verification Pipeline
            </h3>
            <span className="badge badge-active py-1">Consensus: ACTIVE</span>
          </div>

          {/* Step Timeline indicators */}
          <div className="grid grid-cols-5 gap-2 text-center text-[10px] font-mono">
            {[
              { step: "broadcast", label: "1. Broadcast" },
              { step: "ml_scan", label: "2. Threat Scan" },
              { step: "voting", label: "3. Bayesian Vote" },
              { step: "pow", label: "4. Mine PoW" },
              { step: "committed", label: "5. Committed" }
            ].map((s, idx) => {
              const active = currentStep === s.step
              const passed = 
                (idx === 0 && currentStep !== "idle") ||
                (idx === 1 && !["idle", "broadcast"].includes(currentStep)) ||
                (idx === 2 && !["idle", "broadcast", "ml_scan"].includes(currentStep)) ||
                (idx === 3 && currentStep === "committed") ||
                (idx === 4 && currentStep === "committed")
              return (
                <div 
                  key={s.step} 
                  className={`py-2 border rounded-xl transition-all duration-300 ${
                    active 
                      ? "bg-emerald-500/10 border-emerald-500 text-emerald-400 shadow-glow-primary"
                      : passed
                      ? "border-emerald-500/30 text-emerald-500/60"
                      : "border-border text-muted"
                  }`}
                >
                  {s.label}
                </div>
              )
            })}
          </div>

          <div className="flex-1 flex flex-col items-center justify-center min-h-[380px] p-6 bg-ink/40 border border-border rounded-2xl relative">
            <AnimatePresence mode="wait">
              {currentStep === "idle" && (
                <motion.div 
                  key="idle"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="text-center flex flex-col items-center gap-3"
                >
                  <div className="w-16 h-16 rounded-full bg-border flex items-center justify-center text-muted">
                    <Server className="w-8 h-8" />
                  </div>
                  <h4 className="text-sm font-semibold text-white">System Idle - Awaiting Transaction</h4>
                  <p className="text-xs text-muted max-w-sm">
                    Enter transaction details on the left and click "Broadcast" to visualize the consensus checks.
                  </p>
                </motion.div>
              )}

              {currentStep === "broadcast" && (
                <motion.div 
                  key="broadcast"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-center flex flex-col items-center gap-6 w-full"
                >
                  <div className="relative flex items-center justify-center w-24 h-24">
                    <motion.div 
                      animate={{ scale: [1, 1.5, 1], opacity: [0.2, 0.6, 0.2] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                      className="absolute inset-0 bg-emerald-500/20 rounded-full"
                    />
                    <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                      <Fingerprint className="w-6 h-6 animate-pulse" />
                    </div>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-white font-mono">Broadcasting Transaction Payload</h4>
                    <p className="text-xs text-muted max-w-xs mx-auto mt-1">
                      Generating digital signature & dispatching transaction block to all network validator nodes...
                    </p>
                  </div>
                  <pre className="text-[10px] text-emerald-400/80 font-mono bg-ink/70 p-3 rounded-lg border border-border max-w-md w-full text-left overflow-x-auto">
                    {JSON.stringify(txPayload, null, 2)}
                  </pre>
                </motion.div>
              )}

              {currentStep === "ml_scan" && (
                <motion.div 
                  key="ml_scan"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="w-full flex flex-col gap-4"
                >
                  <div className="text-center">
                    <h4 className="text-sm font-semibold text-white">Ensemble ML Anomaly Scan</h4>
                    <p className="text-xs text-muted">Scanning validator telemetry with Random Forest + Isolation Forest models</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
                    {anomalyReport.map((node) => (
                      <div key={node.node_id} className={`p-3 rounded-xl border flex items-center justify-between ${
                        node.is_threat ? "bg-red-500/5 border-red-500/30" : "bg-emerald-500/5 border-emerald-500/20"
                      }`}>
                        <div className="flex items-center gap-2">
                          {node.is_threat ? (
                            <ShieldAlert className="w-4 h-4 text-red-500" />
                          ) : (
                            <ShieldCheck className="w-4 h-4 text-emerald-400" />
                          )}
                          <span className="text-xs font-semibold text-white font-mono">{node.node_id}</span>
                        </div>
                        <div className="text-right font-mono">
                          <div className={`text-[10px] font-bold ${node.is_threat ? "text-red-500" : "text-emerald-400"}`}>
                            {node.is_threat ? "Suspicious Node" : "Verified Safe"}
                          </div>
                          <div className="text-[9px] text-muted">P(mal): {(node.prob * 100).toFixed(1)}%</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {currentStep === "voting" && (
                <motion.div 
                  key="voting"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-center flex flex-col items-center gap-6 w-full"
                >
                  <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                    <Shield className="w-8 h-8" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-white">Bayesian Consensus Vote Tally</h4>
                    <p className="text-xs text-muted max-w-sm mx-auto mt-1">
                      Calculating weighted signatures. Validated nodes participate; quarantined/slashed validators carrying zero weight are excluded.
                    </p>
                  </div>
                  
                  <div className="w-full max-w-md bg-ink/60 border border-border p-4 rounded-2xl flex flex-col gap-2">
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-muted">Consensus Ratio:</span>
                      <span className="text-emerald-400 font-bold">{(voteCount.ratio * 100).toFixed(1)}%</span>
                    </div>
                    <div className="w-full score-bar-track">
                      <div 
                        className="score-bar-fill bg-gradient-success" 
                        style={{ width: `${voteCount.ratio * 100}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[9px] font-mono text-muted mt-1">
                      <span>Threshold: 60.0%</span>
                      <span>Votes: {voteCount.yes} / {voteCount.total} Nodes</span>
                    </div>
                  </div>
                </motion.div>
              )}

              {currentStep === "pow" && (
                <motion.div 
                  key="pow"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-center flex flex-col items-center gap-6 w-full"
                >
                  <div className="relative flex items-center justify-center w-20 h-20">
                    <motion.div 
                      animate={{ rotate: 360 }}
                      transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                      className="absolute inset-0 border-2 border-dashed border-emerald-400 rounded-full"
                    />
                    <Cpu className="w-8 h-8 text-emerald-400" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-white">Solving Cryptographic Proof of Work</h4>
                    <p className="text-xs text-muted max-w-sm mx-auto mt-1">
                      Iterating nonces to resolve the SHA-256 target difficulty hash.
                    </p>
                  </div>

                  <div className="w-full max-w-md bg-ink/70 border border-border p-4 rounded-xl flex flex-col gap-2 font-mono text-[10px] text-left">
                    <div>
                      <span className="text-muted">Nonce:</span> <span className="text-white">{miningNonce}</span>
                    </div>
                    <div className="truncate">
                      <span className="text-muted">Target Hash:</span>{" "}
                      <span className="text-emerald-400">{miningHash}</span>
                    </div>
                  </div>
                </motion.div>
              )}

              {currentStep === "committed" && (
                <motion.div 
                  key="committed"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-center flex flex-col items-center gap-4 max-w-md"
                >
                  <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shadow-glow-primary">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-white">Block Successfully Committed!</h4>
                    <p className="text-xs text-muted mt-1">
                      The transaction hash has been validated by consensus and permanently recorded at Index #{newBlockDetails?.index} in the immutable ledger.
                    </p>
                  </div>

                  <div className="w-full bg-ink/60 border border-border p-4 rounded-xl flex flex-col gap-2 text-left font-mono text-[10px]">
                    <div>
                      <span className="text-muted">Block Index:</span> <span className="text-emerald-400 font-bold">#{newBlockDetails?.index}</span>
                    </div>
                    <div className="break-all">
                      <span className="text-muted">Block Hash:</span> <span className="text-white">{newBlockDetails?.hash}</span>
                    </div>
                  </div>
                  
                  <button 
                    onClick={() => setCurrentStep("idle")}
                    className="btn btn-ghost btn-sm mt-2"
                  >
                    Clear Screen
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  )
}
