import { useState, useEffect, useCallback, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  LayoutDashboard,
  Brain,
  Network,
  Link2,
  BarChart3,
  Zap,
  RefreshCw,
  Shield,
  Package,
  Building2,
  ShoppingCart,
  Truck,
  Warehouse,
  ClipboardCheck,
  GitBranch,
  Database,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Cpu,
} from "lucide-react"
import {
  api,
  type KPIs,
  type Block,
  type Node,
  type MLResult,
  type PerfSnap,
  type Product,
  type Supplier,
  type Order,
  type Shipment,
  type InventoryItem,
  type QCCheck,
} from "../lib/api"

import KPICards from "../components/KPICards"
import MLPipeline from "../components/MLPipeline"
import NodeTable from "../components/NodeTable"
import BlockExplorer from "../components/BlockExplorer"
import PerformanceCharts from "../components/PerformanceCharts"
import SimulationPanel from "../components/SimulationPanel"
import Products from "../components/Products"
import Suppliers from "../components/Suppliers"
import Orders from "../components/Orders"
import Shipments from "../components/Shipments"
import Inventory from "../components/Inventory"
import QualityControl from "../components/QualityControl"
import Provenance from "../components/Provenance"
import ConsensusHub from "../components/ConsensusHub"
import MedicineCatalog from "../components/MedicineCatalog"
import { useAuth } from "../lib/auth"

type View =
  | "dashboard"
  | "ml"
  | "nodes"
  | "chain"
  | "performance"
  | "simulate"
  | "products"
  | "suppliers"
  | "orders"
  | "shipments"
  | "inventory"
  | "quality"
  | "provenance"
  | "consensus_hub"
  | "catalog"

type NavGroup = {
  label: string
  items: { id: View; label: string; icon: any }[]
}

const pageVariants = {
  initial: { opacity: 0, y: 6 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.2, ease: "easeOut" } },
  exit: { opacity: 0, y: -4, transition: { duration: 0.15 } },
}

function useNavGroups(role: "admin" | "user" | "supplier" | null) {
  return useMemo<NavGroup[]>(() => {
    if (role === "admin") {
      return [
        {
          label: "Control Room",
          items: [
            { id: "dashboard", label: "Overview", icon: LayoutDashboard },
            { id: "ml", label: "ML Threat Scan", icon: Brain },
            { id: "nodes", label: "Network Nodes", icon: Network },
            { id: "consensus_hub", label: "Consensus Hub", icon: Cpu },
            { id: "chain", label: "Audit Trail", icon: Link2 },
            { id: "performance", label: "Performance Charts", icon: BarChart3 },
            { id: "simulate", label: "Simulation Console", icon: Zap },
          ],
        },
        {
          label: "Medicine Supply Chain",
          items: [
            { id: "catalog", label: "Medicine Catalog", icon: Package },
            { id: "products", label: "Product Catalog Editor", icon: Package },
            { id: "suppliers", label: "Suppliers & Node Tiers", icon: Building2 },
            { id: "orders", label: "Requisition Orders", icon: ShoppingCart },
            { id: "shipments", label: "Cold-Chain Shipments", icon: Truck },
            { id: "inventory", label: "Depot Inventory", icon: Warehouse },
            { id: "quality", label: "Quality Control (QC)", icon: ClipboardCheck },
            { id: "provenance", label: "Medicine Provenance", icon: GitBranch },
          ],
        },
      ]
    }

    if (role === "supplier") {
      return [
        {
          label: "Supplier Operations",
          items: [
            { id: "catalog", label: "Medicine Catalog", icon: Package },
            { id: "products", label: "Product Catalog Editor", icon: Package }, // Suppliers can add medicines
            { id: "inventory", label: "Depot Inventory", icon: Warehouse },     // Suppliers can add stock
            { id: "orders", label: "Requisition Orders", icon: ShoppingCart },
            { id: "shipments", label: "Cold-Chain Shipments", icon: Truck },
            { id: "provenance", label: "Medicine Provenance", icon: GitBranch },
          ],
        },
        {
          label: "Governance",
          items: [
            { id: "suppliers", label: "Suppliers & Node Tiers", icon: Building2 },
          ],
        },
      ]
    }

    return [
      {
        label: "Operations",
        items: [
          { id: "catalog", label: "Medicine Catalog", icon: Package },
          { id: "orders", label: "Requisition Orders", icon: ShoppingCart },
          { id: "shipments", label: "Cold-Chain Shipments", icon: Truck },
          { id: "provenance", label: "Medicine Provenance", icon: GitBranch },
        ],
      },
      {
        label: "Supplier Nodes",
        items: [
          { id: "suppliers", label: "Suppliers & Node Tiers", icon: Building2 },
        ],
      },
    ]
  }, [role])
}

export default function Dashboard() {
  const { role, email, logout } = useAuth()
  const navGroups = useNavGroups(role)
  const allowedViews = navGroups.flatMap((g) => g.items.map((i) => i.id))
  const defaultView = role === "admin" ? "dashboard" : "catalog"

  const [view, setView] = useState<View>(defaultView)
  const [kpis, setKpis] = useState<KPIs | null>(null)
  const [blocks, setBlocks] = useState<Block[]>([])
  const [nodes, setNodes] = useState<Node[]>([])
  const [mlData, setMlData] = useState<Record<string, MLResult>>({})
  const [history, setHistory] = useState<PerfSnap[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [shipments, setShipments] = useState<Shipment[]>([])
  const [inventory, setInventory] = useState<InventoryItem[]>([])
  const [quality, setQuality] = useState<QCCheck[]>([])
  const [loading, setLoading] = useState(false)
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null)
  const [collapsed, setCollapsed] = useState(false)
  const [seeding, setSeeding] = useState(false)

  useEffect(() => {
    if (!allowedViews.includes(view)) {
      setView(defaultView)
    }
  }, [allowedViews, view, defaultView])

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const [k, b, n, ml, hist, prods, sups, ords, ships, inv, qc] = await Promise.all([
        api.kpis(),
        api.chain(),
        api.nodes(),
        api.allMl(),
        api.perfHistory(),
        api.products(),
        api.suppliers(),
        api.orders(),
        api.shipments(),
        api.inventory(),
        api.quality(),
      ])
      setKpis(k)
      setBlocks(b)
      setNodes(n)
      setMlData(ml)
      setHistory(hist)
      setProducts(prods)
      setSuppliers(sups)
      setOrders(ords)
      setShipments(ships)
      setInventory(inv)
      setQuality(qc)
      setLastRefresh(new Date())
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])
  useEffect(() => {
    const t = setInterval(refresh, 20000)
    return () => clearInterval(t)
  }, [refresh])

  const seedScm = async () => {
    setSeeding(true)
    await api.scmSeed().catch(() => {})
    await refresh()
    setSeeding(false)
  }

  const activeLabel = navGroups.flatMap((g) => g.items).find((n) => n.id === view)?.label ?? ""
  const chainOk = kpis?.chain_valid ?? true

  return (
    <div className="flex h-screen overflow-hidden bg-ink text-ivory">
      {/* Sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 56 : 240 }}
        transition={{ duration: 0.2, ease: "easeInOut" }}
        className="flex-shrink-0 flex flex-col border-r border-ivory/10 bg-ink/90 overflow-hidden"
        style={{ minWidth: collapsed ? 56 : 240 }}
      >
        <div className="flex items-center gap-3 px-3.5 h-14 border-b border-ivory/10 flex-shrink-0">
          <div className="w-8 h-8 rounded-xl bg-accent/20 border border-accent/40 flex items-center justify-center flex-shrink-0 shadow-glow">
            <Shield className="w-4 h-4 text-accent" />
          </div>
          {!collapsed && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.05 }}>
              <div className="text-sm font-bold text-white leading-tight">PharmaShield</div>
              <div className="text-[10px] text-emerald-400 font-mono">SCM · {role ?? "user"}</div>
            </motion.div>
          )}
        </div>

        {!collapsed && (
          <div className="mx-3 mt-3 mb-1 flex items-center gap-2 px-3 py-2 rounded-xl bg-ink/70 border border-ivory/10">
            <div className={chainOk ? "live-dot" : "w-2 h-2 rounded-full bg-danger"} />
            <span className="text-[11px] font-medium text-ivory/60">
              {chainOk ? `Chain valid · ${kpis?.total_blocks ?? 0} blocks` : "Chain error"}
            </span>
          </div>
        )}

        <nav className="flex flex-col gap-0.5 p-2 flex-1 overflow-y-auto mt-1">
          {navGroups.map((group) => (
            <div key={group.label} className="mb-3">
              {!collapsed && <div className="section-title px-2 pb-1.5">{group.label}</div>}
              {group.items.map((item) => {
                const Icon = item.icon
                const active = view === item.id
                return (
                  <button
                    key={item.id}
                    onClick={() => setView(item.id)}
                    title={collapsed ? item.label : undefined}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-sm
                      transition-all duration-150 mb-0.5 text-left
                      ${active
                        ? "bg-accent/10 text-accent border border-accent/20 font-medium"
                        : "text-ivory/50 hover:text-ivory hover:bg-ink/60"}`}
                  >
                    <Icon className="w-4 h-4 flex-shrink-0" />
                    {!collapsed && <span className="text-[13px] truncate">{item.label}</span>}
                    {active && !collapsed && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-accent" />}
                  </button>
                )
              })}
            </div>
          ))}
        </nav>

        {role === "admin" && !collapsed && products.length === 0 && (
          <div className="p-3 border-t border-ivory/10">
            <button onClick={seedScm} disabled={seeding} className="btn btn-success btn-sm w-full justify-center">
              <Database className="w-3.5 h-3.5" />
              {seeding ? "Seeding..." : "Seed Demo Data"}
            </button>
          </div>
        )}

        <div className="p-2 border-t border-ivory/10">
          {!collapsed && (
            <button onClick={logout} className="btn btn-ghost btn-sm w-full justify-center">
              <LogOut className="w-3.5 h-3.5" />
              Sign out
            </button>
          )}
          <button
            onClick={() => setCollapsed((p) => !p)}
            className="mt-2 w-full p-2 rounded-xl text-ivory/50 hover:text-ivory hover:bg-ink/60 transition-colors flex items-center justify-center flex-shrink-0"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>
      </motion.aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="flex-shrink-0 flex items-center justify-between border-b border-ivory/10 bg-ink/70 backdrop-blur-md px-6 h-14 gap-4">
          <div className="flex items-center gap-3">
            <h1 className="text-sm font-semibold text-ivory">{activeLabel}</h1>
            {lastRefresh && (
              <span className="hidden sm:block text-[11px] text-ivory/50 font-mono">
                {lastRefresh.toLocaleTimeString()}
              </span>
            )}
          </div>

          {kpis && (
            <div className="hidden md:flex items-center gap-2">
              {[
                { label: `${kpis.throughput} blk/s`, color: "text-accent" },
                { label: `${kpis.latency_ms} ms`, color: "text-ivory" },
                { label: `${kpis.honest_nodes} honest`, color: "text-success" },
                {
                  label: kpis.malicious_nodes > 0 ? `${kpis.malicious_nodes} threat` : "No threats",
                  color: kpis.malicious_nodes > 0 ? "text-danger" : "text-ivory/50",
                },
              ].map(({ label, color }) => (
                <span
                  key={label}
                  className={`text-[11px] font-mono px-2.5 py-1 rounded-lg bg-ink/70 border border-ivory/10 ${color}`}
                >
                  {label}
                </span>
              ))}
              <div className="w-px h-4 bg-ivory/10 mx-1" />
              <span className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-ink/70 border border-ivory/10 text-ivory/60">
                {role ?? "user"}
              </span>
              <span className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-ink/70 border border-ivory/10 text-ivory/60">
                {email ?? ""}
              </span>
            </div>
          )}

          <button onClick={refresh} disabled={loading} className="btn btn-ghost btn-sm flex-shrink-0">
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span className="hidden sm:block">{loading ? "Loading..." : "Refresh"}</span>
          </button>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          <AnimatePresence mode="wait">
            <motion.div key={view} variants={pageVariants} initial="initial" animate="animate" exit="exit">
              {view === "dashboard" && (
                <div className="flex flex-col gap-6">
                  <KPICards kpis={kpis} loading={loading} />
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {[
                      { label: "Products", value: products.length, color: "#ff6b2d", icon: Package },
                      { label: "Suppliers", value: suppliers.length, color: "#fbbf24", icon: Building2 },
                      { label: "Orders", value: orders.length, color: "#22c55e", icon: ShoppingCart },
                      { label: "Shipments", value: shipments.length, color: "#38bdf8", icon: Truck },
                    ].map(({ label, value, color, icon: Icon }) => (
                      <motion.div key={label} whileHover={{ y: -2 }} className="card flex items-center gap-3 cursor-default">
                        <div
                          className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                          style={{ background: color + "15", border: `1px solid ${color}22` }}
                        >
                          <Icon className="w-4 h-4" style={{ color }} />
                        </div>
                        <div>
                          <div className="text-[11px] text-muted">{label}</div>
                          <div className="text-xl font-bold" style={{ color }}>
                            {value}
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                    <NodeTable nodes={nodes.slice(0, 6)} onRefresh={refresh} />
                    <BlockExplorer blocks={blocks} />
                  </div>
                </div>
              )}

              {view === "ml" && <MLPipeline nodes={nodes} mlData={mlData} />}
              {view === "nodes" && <NodeTable nodes={nodes} onRefresh={refresh} />}
              {view === "chain" && <BlockExplorer blocks={blocks} />}
              {view === "performance" && <PerformanceCharts history={history} nodes={nodes} />}
              {view === "simulate" && (
                <div className="flex flex-col gap-6">
                  <SimulationPanel onRefresh={refresh} hasNodes={nodes.length > 0} />
                  <KPICards kpis={kpis} loading={loading} />
                </div>
              )}
              {view === "products" && <Products products={products} onRefresh={refresh} />}
              {view === "suppliers" && <Suppliers suppliers={suppliers} onRefresh={refresh} role={role} />}
              {view === "orders" && (
                <Orders orders={orders} products={products} suppliers={suppliers} onRefresh={refresh} />
              )}
              {view === "shipments" && <Shipments shipments={shipments} orders={orders} onRefresh={refresh} />}
              {view === "inventory" && <Inventory inventory={inventory} products={products} onRefresh={refresh} />}
              {view === "quality" && (
                <QualityControl checks={quality} shipments={shipments} products={products} onRefresh={refresh} />
              )}
              {view === "provenance" && <Provenance products={products} />}
              {view === "consensus_hub" && (
                <ConsensusHub blocks={blocks} nodes={nodes} kpis={kpis} onRefresh={refresh} />
              )}
              {view === "catalog" && (
                <MedicineCatalog products={products} suppliers={suppliers} onRefresh={refresh} />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}
