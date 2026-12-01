import { useState } from "react";
import type { ReactElement } from "react";
import { Link } from "@tanstack/react-router";
import {
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  DollarSign,
  ReceiptText,
  Armchair,
  ChefHat,
  ArrowUpRight,
  ArrowRight,
  Plus,
  CalendarDays,
  ChevronDown,
  Download,
  Ellipsis,
  Clock3,
  AlertTriangle,
  Package,
  Check,
  Wallet,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useERP } from "./store";
import { money, orderTotal, products, sales } from "./data";
import type { OrderStatus } from "./data";
import { productImages } from "./images";
export function Status({ status }: { status: OrderStatus }): ReactElement {
  const variant =
    status === "Preparando"
      ? "warning"
      : status === "Pendiente"
        ? "brand"
        : status === "Lista"
          ? "success"
          : "neutral";
  return (
    <span className={`badge badge-${variant}`}>
      <span className="status-dot" />
      {status}
    </span>
  );
}
function exportOrders(rows: string): void {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob(["\uFEFF" + rows], { type: "text/csv;charset=utf-8;" }));
  link.download = "ventas-brasa.csv";
  link.click();
  URL.revokeObjectURL(link.href);
}
export function Dashboard(): ReactElement {
  const { orders } = useERP();
  const [period, setPeriod] = useState("Hoy");
  const [tab, setTab] = useState("Ventas");
  const kpis = [
    {
      label: "Ventas del día",
      value: money(24_850),
      change: "+12.8%",
      note: "vs. ayer",
      icon: DollarSign,
      tone: "brand",
    },
    {
      label: "Órdenes del día",
      value: "86",
      change: "+8.2%",
      note: "vs. ayer",
      icon: ReceiptText,
      tone: "info",
    },
    {
      label: "Ticket promedio",
      value: money(288.95),
      change: "+4.3%",
      note: "vs. ayer",
      icon: Wallet,
      tone: "success",
    },
    {
      label: "Mesas ocupadas",
      value: "12 / 20",
      change: "60%",
      note: "de ocupación",
      icon: Armchair,
      tone: "warning",
    },
  ];
  return (
    <>
      <div className="flex items-start justify-between gap-3 mb-6">
        <div>
          <div className="flex items-center gap-2 mb-2 text-[11px] text-muted-foreground">
            <span>Principal</span>
            <span>/</span>
            <span className="text-foreground">Dashboard</span>
          </div>
          <h1 className="page-title">Tu restaurante, en un vistazo</h1>
          <p className="page-subtitle">Todo lo que necesitas para tomar buenas decisiones, hoy.</p>
        </div>
        <div className="flex gap-2 pt-7">
          <Button
            variant="outline"
            className="hidden sm:inline-flex text-xs"
            onClick={() => {
              setPeriod(period === "Hoy" ? "Esta semana" : "Hoy");
            }}
          >
            <CalendarDays />
            {period}, 1 dic 2026
            <ChevronDown />
          </Button>
          <Button asChild className="text-xs">
            <Link to="/pos">
              <Plus />
              Nueva venta
            </Link>
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="panel kpi">
            <div className="flex items-center justify-between">
              <span className="kpi-label">{kpi.label}</span>
              <span className={`metric-icon badge-${kpi.tone}`}>
                <kpi.icon />
              </span>
            </div>
            <div className="kpi-value">{kpi.value}</div>
            <div className="flex items-center gap-2 text-[10px]">
              <span
                className={`flex items-center gap-1 font-semibold ${kpi.tone === "warning" ? "text-warning" : "text-success"}`}
              >
                {kpi.tone === "warning" ? (
                  <span className="status-dot" />
                ) : (
                  <ArrowUpRight size={12} />
                )}{" "}
                {kpi.change}
              </span>
              <span className="text-muted-foreground">{kpi.note}</span>
            </div>
          </div>
        ))}
      </div>
      <div className="dashboard-columns mb-6">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2 className="panel-title">Resumen de ventas</h2>
              <p className="text-[11px] text-muted-foreground mt-1">
                El ritmo de tu negocio a lo largo del día
              </p>
            </div>
            <div className="flex gap-1 bg-muted p-1 rounded-md">
              {["Ventas", "Órdenes"].map((value) => (
                <Button
                  key={value}
                  size="sm"
                  variant={tab === value ? "outline" : "ghost"}
                  className="h-7 text-[10px] px-3"
                  onClick={() => {
                    setTab(value);
                  }}
                >
                  {value}
                </Button>
              ))}
            </div>
          </div>
          <div className="px-6 pt-5 flex justify-between items-end">
            <div className="flex gap-5 items-baseline">
              <strong className="text-2xl font-bold">
                {period === "Hoy" ? money(24_850) : money(148_520)}
              </strong>
              <span className="badge badge-success">
                <ArrowUpRight size={11} />
                12.8%
              </span>
            </div>
            <div className="hidden sm:flex gap-4 text-[10px] text-muted-foreground">
              <span className="flex items-center gap-1">
                <span className="status-dot text-primary" />
                Hoy
              </span>
              <span className="flex items-center gap-1">
                <span className="status-dot" />
                Ayer
              </span>
            </div>
          </div>
          <div className="chart-shell">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sales} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.18} />
                    <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="var(--chart-grid)" strokeDasharray="3 5" />
                <XAxis
                  dataKey="hour"
                  tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                  axisLine={false}
                  tickLine={false}
                  interval={1}
                  dy={8}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(value) => `$${Number(value) / 1000}k`}
                  width={48}
                />
                <Tooltip
                  formatter={(value) =>
                    tab === "Ventas" ? money(Number(value)) : Math.round(Number(value) / 289)
                  }
                  labelStyle={{ color: "var(--foreground)" }}
                />
                <Area
                  isAnimationActive={false}
                  type="monotone"
                  dataKey="yesterday"
                  stroke="var(--border)"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  fill="transparent"
                />
                <Area
                  isAnimationActive={false}
                  type="monotone"
                  dataKey="today"
                  stroke="var(--primary)"
                  strokeWidth={2.5}
                  fill="url(#salesFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="px-6 py-4 flex items-center justify-between border-t mt-4 text-[11px]">
            <span className="text-muted-foreground">Última actualización: hace un momento</span>
            <Link to="/reportes" className="text-primary flex items-center gap-1 font-semibold">
              Ver reporte completo
              <ArrowRight size={13} />
            </Link>
          </div>
        </section>
        <section className="panel">
          <div className="panel-heading">
            <h2 className="panel-title">Operación en vivo</h2>
            <span className="badge badge-success">
              <span className="status-dot" />
              En turno
            </span>
          </div>
          <div className="px-6 pt-5">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-md bg-brand-soft p-4">
                <ChefHat size={19} className="text-primary mb-3" />
                <strong className="block text-2xl">
                  {orders.filter(
                    (order) => order.status === "Pendiente" || order.status === "Preparando",
                  ).length + 5}
                </strong>
                <span className="text-muted-foreground text-[10px]">Órdenes activas</span>
              </div>
              <div className="rounded-md bg-info-soft p-4">
                <Users size={19} className="text-info mb-3" />
                <strong className="block text-2xl">6</strong>
                <span className="text-muted-foreground text-[10px]">Meseros en turno</span>
              </div>
            </div>
            <div className="mt-5 space-y-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground flex gap-2">
                  <Clock3 size={15} />
                  Tiempo de preparación
                </span>
                <strong>12 min</strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground flex gap-2">
                  <Check size={15} />
                  Órdenes entregadas
                </span>
                <strong>78</strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground flex gap-2">
                  <Armchair size={15} />
                  Mesas disponibles
                </span>
                <strong className="text-success">8 mesas</strong>
              </div>
            </div>
            <div className="mt-5 pt-4 border-t">
              <div className="flex justify-between text-[10px]">
                <span className="text-muted-foreground">Ocupación del comedor</span>
                <strong>60%</strong>
              </div>
              <div className="h-1.5 bg-muted rounded-full mt-2 overflow-hidden">
                <div className="h-full w-3/5 bg-primary rounded-full" />
              </div>
            </div>
            <Button asChild variant="outline" className="w-full mt-5 mb-5 text-xs">
              <Link to="/comedor">
                Ver comedor
                <ArrowRight />
              </Link>
            </Button>
          </div>
        </section>
      </div>
      <div className="dashboard-lower mb-6">
        <section className="panel overflow-hidden">
          <div className="panel-heading pb-5">
            <div className="flex items-center gap-2">
              <h2 className="panel-title">Últimas comandas</h2>
              <span className="badge badge-neutral">{orders.length}</span>
            </div>
            <Link to="/comandas" className="text-primary flex gap-1 text-[11px] font-semibold">
              Ver todas
              <ArrowRight size={13} />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Comanda</th>
                  <th>Mesa / Tipo</th>
                  <th>Estado</th>
                  <th>Total</th>
                  <th>Hora</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {orders.slice(0, 5).map((order) => (
                  <tr key={order.id}>
                    <td className="font-semibold">#{order.id}</td>
                    <td>{order.table}</td>
                    <td>
                      <Status status={order.status} />
                    </td>
                    <td className="font-semibold">{money(orderTotal(order.items))}</td>
                    <td className="text-muted-foreground">{order.time}</td>
                    <td>
                      <Button
                        asChild
                        variant="ghost"
                        size="icon"
                        aria-label={`Ver comanda ${order.id}`}
                      >
                        <Link to="/comandas">
                          <Ellipsis />
                        </Link>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <section className="panel">
          <div className="panel-heading">
            <h2 className="panel-title">Más vendidos</h2>
            <span className="text-muted-foreground text-[10px]">Hoy</span>
          </div>
          <div className="px-5 pt-4 pb-2">
            {products.slice(0, 4).map((product, index) => (
              <div key={product.id} className="flex gap-3 items-center py-2.5">
                <img
                  className="product-photo"
                  src={productImages[product.image]}
                  alt={product.name}
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold truncate">{product.name}</p>
                  <p className="text-[10px] text-muted-foreground mt-1">
                    {48 - index * 9} vendidos
                  </p>
                </div>
                <span className="text-[11px] font-semibold">
                  {money(product.price * (48 - index * 9))}
                </span>
              </div>
            ))}
          </div>
          <div className="border-t px-6 py-3 mt-1">
            <Link
              to="/menu"
              className="flex items-center justify-center gap-1 text-primary text-[11px] font-semibold"
            >
              Ver todos los productos
              <ArrowRight size={13} />
            </Link>
          </div>
        </section>
      </div>
      <div className="dashboard-lower">
        <section className="panel">
          <div className="panel-heading pb-4">
            <div className="flex items-center gap-2">
              <AlertTriangle size={16} className="text-warning" />
              <h2 className="panel-title">Alertas de inventario</h2>
              <span className="badge badge-warning">3</span>
            </div>
            <Link to="/inventario" className="text-primary text-[11px]">
              Ver inventario
              <ArrowRight size={12} className="inline ml-1" />
            </Link>
          </div>
          <div className="grid sm:grid-cols-3 px-5 pb-5 gap-3">
            {[
              { name: "Pan de hamburguesa", qty: "12 piezas", type: "Stock bajo" },
              { name: "Queso cheddar", qty: "0.8 kg", type: "Stock crítico" },
              { name: "Refresco de cola", qty: "8 unidades", type: "Stock bajo" },
            ].map((item) => (
              <div key={item.name} className="border rounded-md p-3">
                <div className="flex gap-2 items-center">
                  <Package size={14} className="text-muted-foreground" />
                  <span className="text-[11px] font-semibold">{item.name}</span>
                </div>
                <div className="mt-3 flex justify-between text-[10px]">
                  <span className="text-muted-foreground">{item.qty}</span>
                  <span className="text-warning">{item.type}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
        <section className="panel quick-panel">
          <div className="panel-heading pb-4">
            <h2 className="panel-title">Accesos rápidos</h2>
          </div>
          <div className="grid grid-cols-3 gap-2 px-5 pb-5">
            <Link to="/pos" className="quick-action">
              <Plus />
              Nueva venta
            </Link>
            <Link to="/comedor" className="quick-action">
              <Armchair />
              Abrir mesa
            </Link>
            <Link to="/caja" className="quick-action">
              <Wallet />
              Corte de caja
            </Link>
          </div>
        </section>
      </div>
      <Button
        variant="ghost"
        className="hidden"
        onClick={() => {
          exportOrders(
            "Comanda,Total\n" +
              orders.map((order) => `${order.id},${orderTotal(order.items)}`).join("\n"),
          );
        }}
      >
        <Download />
        Exportar
      </Button>
    </>
  );
}
