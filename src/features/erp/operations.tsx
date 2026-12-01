import { useState } from "react";
import type { ReactElement } from "react";
import { Link } from "@tanstack/react-router";
import {
  Plus,
  Search,
  Minus,
  Trash2,
  ArrowRight,
  ChefHat,
  Clock3,
  Users,
  CreditCard,
  Banknote,
  Download,
  Check,
  Armchair,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { products, orderTotal, money } from "./data";
import type { OrderItem, Order } from "./data";
import { productImages } from "./images";
import { useERP } from "./store";
import { Status } from "./dashboard";
export function Heading({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle: string;
  action?: ReactElement;
}): ReactElement {
  return (
    <div className="flex justify-between items-start gap-4 mb-7">
      <div>
        <h1 className="page-title">{title}</h1>
        <p className="page-subtitle">{subtitle}</p>
      </div>
      {action}
    </div>
  );
}
export function POS(): ReactElement {
  const { addOrder } = useERP();
  const [category, setCategory] = useState("Todos");
  const [search, setSearch] = useState("");
  const [items, setItems] = useState<Array<OrderItem>>([]);
  const [table, setTable] = useState("Para llevar");
  const [busy, setBusy] = useState(false);
  function add(id: number): void {
    const product = products.find((item) => item.id === id);
    if (product === undefined) {
      return;
    }
    setItems((previous) => {
      const exists = previous.find((item) => item.productId === id);
      if (exists !== undefined) {
        return previous.map((item) =>
          item.productId === id ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [
        ...previous,
        { productId: id, name: product.name, quantity: 1, price: product.price, note: "" },
      ];
    });
  }
  function quantity(id: number, delta: number): void {
    setItems((previous) =>
      previous
        .map((item) =>
          item.productId === id ? { ...item, quantity: item.quantity + delta } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }
  async function send(): Promise<void> {
    setBusy(true);
    try {
      const id = await addOrder(items, table);
      setItems([]);
      toast.success(`Comanda #${id} enviada a cocina`);
    } catch {
      toast.error("No se pudo guardar la comanda. Inténtalo de nuevo.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Heading
        title="Nueva venta"
        subtitle="Cada gran experiencia comienza con una buena comanda."
        action={
          <Button variant="outline" asChild>
            <Link to="/comandas">
              Ver comandas
              <ArrowRight />
            </Link>
          </Button>
        }
      />
      <div className="grid lg:grid-cols-[minmax(0,1fr)_340px] gap-6">
        <section>
          <div className="relative mb-4">
            <Search className="absolute left-3 top-3 text-muted-foreground" size={17} />
            <input
              className="form-input pl-10"
              aria-label="Buscar producto"
              placeholder="Buscar un producto..."
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
              }}
            />
          </div>
          <div className="flex gap-2 flex-wrap mb-5">
            {["Todos", "Hamburguesas", "Combos", "Bebidas", "Postres", "Extras"].map((value) => (
              <Button
                key={value}
                variant={category === value ? "default" : "outline"}
                size="sm"
                onClick={() => {
                  setCategory(value);
                }}
              >
                {value}
              </Button>
            ))}
          </div>
          <div className="grid grid-cols-2 xl:grid-cols-3 gap-4">
            {products
              .filter(
                (product) =>
                  (category === "Todos" || product.category === category) &&
                  product.name.toLowerCase().includes(search.toLowerCase()),
              )
              .map((product) => (
                <Button
                  key={product.id}
                  variant="outline"
                  className="menu-product"
                  onClick={() => {
                    add(product.id);
                  }}
                  aria-label={`Agregar ${product.name}`}
                >
                  <img
                    className="menu-photo"
                    src={productImages[product.image]}
                    alt={product.name}
                  />
                  <div className="p-4">
                    <p className="text-xs font-semibold whitespace-normal">{product.name}</p>
                    <div className="flex justify-between mt-3">
                      <strong className="text-primary">{money(product.price)}</strong>
                      <Plus size={16} />
                    </div>
                  </div>
                </Button>
              ))}
          </div>
        </section>
        <section className="panel p-5 self-start">
          <h2 className="panel-title mb-4">Comanda actual</h2>
          <select
            className="form-input mb-4"
            aria-label="Mesa o tipo de servicio"
            value={table}
            onChange={(event) => {
              setTable(event.target.value);
            }}
          >
            <option>Para llevar</option>
            {Array.from({ length: 20 }, (_, index) => (
              <option key={index}>Mesa {String(index + 1).padStart(2, "0")}</option>
            ))}
          </select>
          {items.length === 0 ? (
            <div className="py-16 text-center text-muted-foreground">
              <ChefHat size={32} className="mx-auto mb-3" />
              <p className="text-xs">Comanda sin productos</p>
            </div>
          ) : (
            <div className="space-y-5">
              {items.map((item) => (
                <div key={item.productId}>
                  <div className="flex justify-between gap-2 text-xs font-semibold">
                    <span>{item.name}</span>
                    <span>{money(item.quantity * item.price)}</span>
                  </div>
                  <div className="flex gap-2 mt-2 items-center">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-7 w-7"
                      aria-label={`Restar ${item.name}`}
                      onClick={() => {
                        quantity(item.productId, -1);
                      }}
                    >
                      <Minus />
                    </Button>
                    <span className="w-5 text-center text-xs">{item.quantity}</span>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-7 w-7"
                      aria-label={`Sumar ${item.name}`}
                      onClick={() => {
                        quantity(item.productId, 1);
                      }}
                    >
                      <Plus />
                    </Button>
                  </div>
                  <input
                    value={item.note}
                    onChange={(event) => {
                      setItems((previous) =>
                        previous.map((row) =>
                          row.productId === item.productId
                            ? { ...row, note: event.target.value }
                            : row,
                        ),
                      );
                    }}
                    aria-label={`Observaciones ${item.name}`}
                    placeholder="Observaciones / modificadores"
                    className="form-input mt-2 text-xs"
                  />
                </div>
              ))}
            </div>
          )}
          <div className="border-t mt-5 pt-5 flex justify-between font-bold text-lg">
            <span>Total</span>
            <span>{money(orderTotal(items))}</span>
          </div>
          <p className="text-[10px] text-muted-foreground mt-2">Precios finales en MXN</p>
          <Button
            className="w-full mt-5"
            disabled={items.length === 0 || busy}
            onClick={() => {
              void send();
            }}
          >
            <ChefHat />
            {busy ? "Enviando..." : "Enviar a cocina"}
          </Button>
          <Button
            variant="ghost"
            className="w-full mt-2"
            disabled={items.length === 0}
            onClick={() => {
              setItems([]);
            }}
          >
            <Trash2 />
            Vaciar comanda
          </Button>
        </section>
      </div>
    </>
  );
}
export function Orders(): ReactElement {
  const { orders, cancelOrder } = useERP();
  const [filter, setFilter] = useState("Todas");
  const [selected, setSelected] = useState<Order | null>(null);
  return (
    <>
      <Heading
        title="Comandas"
        subtitle="Cada pedido bajo control, de la mesa a la entrega."
        action={
          <Button asChild>
            <Link to="/pos">
              <Plus />
              Nueva comanda
            </Link>
          </Button>
        }
      />
      <div className="flex gap-2 mb-5 flex-wrap">
        {["Todas", "Pendiente", "Preparando", "Lista", "Entregada"].map((value) => (
          <Button
            variant={filter === value ? "default" : "outline"}
            key={value}
            size="sm"
            onClick={() => {
              setFilter(value);
            }}
          >
            {value}
          </Button>
        ))}
      </div>
      <div className="panel overflow-x-auto">
        <table className="data-table">
          <thead>
            <tr>
              <th>Comanda</th>
              <th>Mesa / Tipo</th>
              <th>Mesero</th>
              <th>Estado</th>
              <th>Total</th>
              <th>Pago</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {orders
              .filter((order) => filter === "Todas" || order.status === filter)
              .map((order) => (
                <tr key={order.id}>
                  <td className="font-semibold">#{order.id}</td>
                  <td>{order.table}</td>
                  <td>{order.waiter}</td>
                  <td>
                    <Status status={order.status} />
                  </td>
                  <td>{money(orderTotal(order.items))}</td>
                  <td>
                    <span className={`badge badge-${order.paid ? "success" : "neutral"}`}>
                      {order.paid ? "Pagada" : "Pendiente"}
                    </span>
                  </td>
                  <td>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setSelected(order);
                      }}
                    >
                      Detalle
                      <ArrowRight />
                    </Button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
        {orders.length === 0 ? (
          <p className="p-12 text-center text-muted-foreground">No hay comandas todavía.</p>
        ) : null}
      </div>
      <Dialog
        open={selected !== null}
        onOpenChange={(value) => {
          if (!value) {
            setSelected(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Comanda #{selected?.id}</DialogTitle>
            <DialogDescription>
              {selected?.table} · {selected?.waiter}
            </DialogDescription>
          </DialogHeader>
          {selected?.items.map((item) => (
            <div key={item.productId} className="flex justify-between text-sm border-b pb-3">
              <div>
                {item.quantity} × {item.name}
                <p className="text-xs text-muted-foreground">{item.note}</p>
              </div>
              <strong>{money(item.quantity * item.price)}</strong>
            </div>
          ))}
          <div className="flex justify-between font-bold">
            Total<span>{money(orderTotal(selected?.items ?? []))}</span>
          </div>
          <Button
            variant="destructive"
            disabled={selected?.paid === true || selected?.status === "Cancelada"}
            onClick={() => {
              if (selected !== null) {
                void cancelOrder(selected.id);
                setSelected(null);
              }
            }}
          >
            <Trash2 />
            Cancelar comanda
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
export function Kitchen({ bar = false }: { bar?: boolean }): ReactElement {
  const { orders, advanceOrder } = useERP();
  return (
    <>
      <Heading
        title={bar ? "Bar" : "Cocina"}
        subtitle={
          bar
            ? "Bebidas en orden. Servicio sin esperas."
            : "La siguiente gran comida está en tus manos."
        }
        action={
          <span className="badge badge-success">
            <span className="status-dot" />
            En turno
          </span>
        }
      />
      <div className="grid md:grid-cols-3 gap-5">
        {["Pendiente", "Preparando", "Lista"].map((status) => (
          <section key={status}>
            <div className="flex gap-2 items-center border-b pb-4 mb-4">
              <span
                className={`status-dot ${status === "Lista" ? "text-success" : status === "Preparando" ? "text-warning" : "text-primary"}`}
              />
              <h2 className="font-semibold">{status}</h2>
              <span className="badge badge-neutral">
                {orders.filter((order) => order.status === status).length}
              </span>
            </div>
            <div className="space-y-4">
              {orders
                .filter((order) => order.status === status)
                .map((order) => {
                  const items = order.items.filter((item) =>
                    bar
                      ? products.find((product) => product.id === item.productId)?.category ===
                        "Bebidas"
                      : products.find((product) => product.id === item.productId)?.category !==
                        "Bebidas",
                  );
                  if (items.length === 0) {
                    return null;
                  }
                  return (
                    <article className="panel p-5" key={order.id}>
                      <div className="flex justify-between mb-2">
                        <strong>{order.table}</strong>
                        <span className="text-muted-foreground text-xs">#{order.id}</span>
                      </div>
                      <p className="text-muted-foreground text-[11px] flex gap-1 items-center mb-4">
                        <Clock3 size={12} />
                        {order.time} · {order.waiter}
                      </p>
                      <div className="space-y-3 mb-5">
                        {items.map((item) => (
                          <div key={item.productId} className="text-xs">
                            <span className="font-bold text-primary mr-2">{item.quantity}×</span>
                            <strong>{item.name}</strong>
                            {item.note === "" ? null : (
                              <p className="text-warning mt-1 pl-6">{item.note}</p>
                            )}
                          </div>
                        ))}
                      </div>
                      <Button
                        variant={status === "Lista" ? "secondary" : "default"}
                        className="w-full text-xs"
                        onClick={() => {
                          void advanceOrder(order.id);
                        }}
                      >
                        {status === "Pendiente"
                          ? "Comenzar preparación"
                          : status === "Preparando"
                            ? "Marcar lista"
                            : "Marcar entregada"}
                        <ArrowRight />
                      </Button>
                    </article>
                  );
                })}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
export function Dining(): ReactElement {
  const { orders } = useERP();
  const [zone, setZone] = useState("Salón principal");
  const [selected, setSelected] = useState<number | null>(null);
  const [reserved, setReserved] = useState<Array<number>>([7, 15]);
  return (
    <>
      <Heading
        title="Comedor"
        subtitle="Una vista clara de cada mesa y cada experiencia."
        action={
          <Button asChild>
            <Link to="/pos">
              <Plus />
              Abrir mesa
            </Link>
          </Button>
        }
      />
      <div className="flex justify-between items-center mb-5 gap-4 flex-wrap">
        <div className="flex gap-2">
          {["Salón principal", "Terraza"].map((value) => (
            <Button
              key={value}
              variant={zone === value ? "default" : "outline"}
              onClick={() => {
                setZone(value);
              }}
            >
              {value}
            </Button>
          ))}
        </div>
        <div className="flex gap-3 text-[11px]">
          <span className="badge badge-success">Libre</span>
          <span className="badge badge-brand">Ocupada</span>
          <span className="badge badge-info">Reservada</span>
        </div>
      </div>
      <div className="floor border rounded-md grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
        {Array.from({ length: zone === "Terraza" ? 8 : 12 }, (_, index) => {
          const number = index + 1;
          const order = orders.find(
            (item) =>
              item.table === `Mesa ${String(number).padStart(2, "0")}` &&
              !item.paid &&
              item.status !== "Cancelada",
          );
          const isReserved = reserved.includes(number);
          return (
            <Button
              key={number}
              variant="outline"
              className="restaurant-table"
              onClick={() => {
                setSelected(number);
              }}
            >
              <div className="flex justify-between w-full">
                <Armchair
                  size={22}
                  className={order === undefined ? "text-success" : "text-primary"}
                />
                <span
                  className={`badge badge-${order === undefined ? (isReserved ? "info" : "success") : "brand"}`}
                >
                  {order === undefined ? (isReserved ? "Reservada" : "Libre") : "Ocupada"}
                </span>
              </div>
              <strong className="text-lg mt-2">Mesa {String(number).padStart(2, "0")}</strong>
              <div className="flex justify-between w-full text-[11px] text-muted-foreground">
                <span className="flex gap-1">
                  <Users size={13} />
                  {order === undefined ? "4 lugares" : "4 clientes"}
                </span>
                <span>{order === undefined ? "" : money(orderTotal(order.items))}</span>
              </div>
              {order === undefined ? null : (
                <span className="text-[10px] text-muted-foreground">
                  {order.waiter} · {order.time}
                </span>
              )}
            </Button>
          );
        })}
      </div>
      <Dialog
        open={selected !== null}
        onOpenChange={(value) => {
          if (!value) {
            setSelected(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Mesa {selected}</DialogTitle>
            <DialogDescription>{zone}</DialogDescription>
          </DialogHeader>
          <Button asChild>
            <Link
              to="/pos"
              onClick={() => {
                setSelected(null);
              }}
            >
              <Plus />
              Crear comanda
            </Link>
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              if (selected !== null) {
                setReserved((previous) =>
                  previous.includes(selected)
                    ? previous.filter((value) => value !== selected)
                    : [...previous, selected],
                );
                setSelected(null);
                toast.success("Reserva actualizada en la demostración");
              }
            }}
          >
            Reservar / liberar reserva
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
export function Cash(): ReactElement {
  const { orders, payOrder } = useERP();
  const [selected, setSelected] = useState<Order | null>(null);
  const [method, setMethod] = useState("Efectivo");
  const [received, setReceived] = useState("");
  const [busy, setBusy] = useState(false);
  const total = orderTotal(selected?.items ?? []);
  async function collect(): Promise<void> {
    if (selected === null) {
      return;
    }
    setBusy(true);
    try {
      await payOrder(selected.id, method);
      toast.success(`Pago registrado · ${money(total)}`);
      setSelected(null);
      setReceived("");
    } catch {
      toast.error("No se pudo registrar el pago.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Heading
        title="Caja"
        subtitle="Cobros claros. Un cierre sin sorpresas."
        action={
          <span className="badge badge-success">
            <span className="status-dot" />
            Caja 01 · Abierta
          </span>
        }
      />
      <div className="grid md:grid-cols-3 gap-4 mb-6">
        {[
          {
            label: "Ventas cobradas",
            value: money(
              orders
                .filter((order) => order.paid)
                .reduce((sum, order) => sum + orderTotal(order.items), 0),
            ),
          },
          {
            label: "Cuentas por cobrar",
            value: String(
              orders.filter((order) => !order.paid && order.status !== "Cancelada").length,
            ),
          },
          { label: "Fondo inicial · demostración", value: money(1500) },
        ].map((item) => (
          <div className="panel kpi" key={item.label}>
            <p className="kpi-label">{item.label}</p>
            <p className="kpi-value">{item.value}</p>
          </div>
        ))}
      </div>
      <section className="panel overflow-x-auto">
        <div className="panel-heading pb-5">
          <h2 className="panel-title">Cuentas pendientes</h2>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Comanda</th>
              <th>Mesa</th>
              <th>Estado</th>
              <th>Total</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {orders
              .filter((order) => !order.paid && order.status !== "Cancelada")
              .map((order) => (
                <tr key={order.id}>
                  <td>#{order.id}</td>
                  <td>{order.table}</td>
                  <td>
                    <Status status={order.status} />
                  </td>
                  <td className="font-semibold">{money(orderTotal(order.items))}</td>
                  <td>
                    <Button
                      size="sm"
                      onClick={() => {
                        setSelected(order);
                      }}
                    >
                      <CreditCard />
                      Cobrar
                    </Button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </section>
      <Dialog
        open={selected !== null}
        onOpenChange={(value) => {
          if (!value) {
            setSelected(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cobrar comanda #{selected?.id}</DialogTitle>
            <DialogDescription>
              {selected?.table} · Registro de pago; no realiza cargos bancarios.
            </DialogDescription>
          </DialogHeader>
          <div className="text-3xl font-bold py-4 text-center">{money(total)}</div>
          <div className="grid grid-cols-3 gap-2">
            {["Efectivo", "Tarjeta", "Transferencia"].map((value) => (
              <Button
                variant={method === value ? "default" : "outline"}
                key={value}
                onClick={() => {
                  setMethod(value);
                }}
              >
                {value === "Efectivo" ? <Banknote /> : <CreditCard />}
                {value}
              </Button>
            ))}
          </div>
          {method === "Efectivo" ? (
            <label className="text-xs">
              Efectivo recibido
              <input
                aria-label="Efectivo recibido"
                className="form-input mt-2"
                type="number"
                min={total}
                value={received}
                onChange={(event) => {
                  setReceived(event.target.value);
                }}
              />
              <span className="block mt-3">
                Cambio: {money(Math.max(0, Number(received) - total))}
              </span>
            </label>
          ) : null}
          <Button
            disabled={busy || (method === "Efectivo" && Number(received) < total)}
            onClick={() => {
              void collect();
            }}
          >
            <Check />
            {busy ? "Registrando..." : "Confirmar pago"}
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
export function Inventory(): ReactElement {
  const [search, setSearch] = useState("");
  return (
    <>
      <Heading title="Inventario" subtitle="Disponibilidad y existencias de tu menú." />
      <input
        className="form-input max-w-md mb-5"
        placeholder="Buscar producto..."
        aria-label="Buscar en inventario"
        value={search}
        onChange={(event) => {
          setSearch(event.target.value);
        }}
      />
      <div className="panel overflow-x-auto">
        <table className="data-table">
          <thead>
            <tr>
              <th>Producto</th>
              <th>Categoría</th>
              <th>Existencia de ejemplo</th>
              <th>Estado</th>
              <th>Precio</th>
            </tr>
          </thead>
          <tbody>
            {products
              .filter((product) => product.name.toLowerCase().includes(search.toLowerCase()))
              .map((product) => (
                <tr key={product.id}>
                  <td className="flex items-center gap-3">
                    <img
                      className="product-photo"
                      src={productImages[product.image]}
                      alt={product.name}
                    />
                    {product.name}
                  </td>
                  <td>{product.category}</td>
                  <td>{product.stock} unidades</td>
                  <td>
                    <span className={`badge badge-${product.stock < 10 ? "warning" : "success"}`}>
                      {product.stock < 10 ? "Stock bajo" : "Disponible"}
                    </span>
                  </td>
                  <td>{money(product.price)}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
export function DigitalMenu(): ReactElement {
  const [category, setCategory] = useState("Todos");
  return (
    <>
      <Heading title="Menú digital" subtitle="Los favoritos de tus clientes, en un solo lugar." />
      <div className="flex gap-2 mb-6 flex-wrap">
        {["Todos", "Hamburguesas", "Bebidas", "Postres", "Combos", "Extras"].map((value) => (
          <Button
            key={value}
            variant={category === value ? "default" : "outline"}
            onClick={() => {
              setCategory(value);
            }}
          >
            {value}
          </Button>
        ))}
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
        {products
          .filter((product) => category === "Todos" || product.category === category)
          .map((product) => (
            <article className="panel overflow-hidden" key={product.id}>
              <img className="menu-photo" src={productImages[product.image]} alt={product.name} />
              <div className="p-4">
                <p className="text-[10px] text-muted-foreground mb-2">{product.category}</p>
                <h2 className="font-semibold">{product.name}</h2>
                <div className="flex justify-between mt-4">
                  <strong className="text-primary">{money(product.price)}</strong>
                  <span className="badge badge-success">Disponible</span>
                </div>
              </div>
            </article>
          ))}
      </div>
    </>
  );
}
export function Reports(): ReactElement {
  const { orders } = useERP();
  function download(): void {
    const url = URL.createObjectURL(
      new Blob(
        [
          "\uFEFFComanda,Mesa,Total,Estado,Pagada\n" +
            orders
              .map(
                (order) =>
                  `${order.id},${order.table},${orderTotal(order.items)},${order.status},${order.paid ? "Sí" : "No"}`,
              )
              .join("\n"),
        ],
        { type: "text/csv;charset=utf-8;" },
      ),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "brasa-ventas.csv";
    link.click();
    URL.revokeObjectURL(url);
  }
  return (
    <>
      <Heading
        title="Reportes"
        subtitle="Tus ventas, con números que cuentan la historia."
        action={
          <Button onClick={download}>
            <Download />
            Exportar CSV
          </Button>
        }
      />
      <div className="panel p-6">
        <h2 className="panel-title mb-6">Resumen de comandas</h2>
        <div className="grid sm:grid-cols-3 gap-6">
          <div>
            <p className="text-muted-foreground">Importe total</p>
            <strong className="kpi-value block">
              {money(
                orders
                  .filter((order) => order.status !== "Cancelada")
                  .reduce((sum, order) => sum + orderTotal(order.items), 0),
              )}
            </strong>
          </div>
          <div>
            <p className="text-muted-foreground">Comandas</p>
            <strong className="kpi-value block">{orders.length}</strong>
          </div>
          <div>
            <p className="text-muted-foreground">Ventas cobradas</p>
            <strong className="kpi-value block">
              {money(
                orders
                  .filter((order) => order.paid)
                  .reduce((sum, order) => sum + orderTotal(order.items), 0),
              )}
            </strong>
          </div>
        </div>
      </div>
    </>
  );
}
export function Customers(): ReactElement {
  const [search, setSearch] = useState("");
  return (
    <>
      <Heading title="Clientes" subtitle="Buenas relaciones que vuelven a tu mesa." />
      <input
        className="form-input max-w-md mb-6"
        placeholder="Buscar cliente..."
        aria-label="Buscar cliente"
        value={search}
        onChange={(event) => {
          setSearch(event.target.value);
        }}
      />
      <div className="panel p-12 text-center">
        <Users size={36} className="mx-auto text-muted-foreground mb-4" />
        <h2 className="font-semibold">Sin clientes registrados</h2>
        <p className="text-muted-foreground text-sm mt-2">
          El registro de clientes y las recompensas están pendientes de implementación.
        </p>
      </div>
    </>
  );
}
