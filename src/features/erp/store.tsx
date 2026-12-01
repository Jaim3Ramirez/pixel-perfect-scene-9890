import { createContext, useContext, useState, useEffect } from "react";
import type { ReactNode, ReactElement } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { initialOrders, nextStatus } from "./data";
import type { Order, OrderItem } from "./data";
const itemSchema = z.array(
  z.object({
    productId: z.number(),
    name: z.string(),
    quantity: z.number().int().positive(),
    price: z.number().nonnegative(),
    note: z.string(),
  }),
);
const statusSchema = z.enum(["Pendiente", "Preparando", "Lista", "Entregada", "Cancelada"]);
interface ERPStore {
  user: User | null;
  orders: Array<Order>;
  addOrder: (items: Array<OrderItem>, table: string) => Promise<number>;
  advanceOrder: (id: number) => Promise<void>;
  payOrder: (id: number, method: string) => Promise<void>;
  cancelOrder: (id: number) => Promise<void>;
}
const ERPContext = createContext<ERPStore | null>(null);
export function ERPProvider({ children }: { children: ReactNode }): ReactElement {
  const [demoOrders, setDemoOrders] = useState(initialOrders);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const queryClient = useQueryClient();
  useEffect(() => {
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") {
        setUser(session?.user ?? null);
        setAuthReady(true);
        if (event !== "SIGNED_OUT") {
          void queryClient.invalidateQueries();
        }
      }
    });
    void supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      setAuthReady(true);
      return null;
    });
    return () => {
      listener.subscription.unsubscribe();
    };
  }, [queryClient]);
  const branchQuery = useQuery({
    queryKey: ["erp-branch", user?.id],
    enabled: user !== null,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_roles")
        .select("branch_id")
        .limit(1)
        .maybeSingle();
      if (error !== null) {
        throw error;
      }
      return data?.branch_id ?? null;
    },
  });
  const branchId = branchQuery.data ?? null;
  const ordersQuery = useQuery({
    queryKey: ["erp-orders", branchId],
    enabled: user !== null && branchId !== null,
    queryFn: async (): Promise<Array<Order>> => {
      if (branchId === null) {
        return [];
      }
      const { data, error } = await supabase
        .from("orders")
        .select("id,items,table_label,waiter,status,created_at,paid")
        .eq("branch_id", branchId)
        .order("created_at", { ascending: false })
        .limit(100);
      if (error !== null) {
        throw error;
      }
      return data.map((row) => ({
        id: row.id,
        items: itemSchema.parse(row.items),
        table: row.table_label,
        waiter: row.waiter,
        status: statusSchema.parse(row.status),
        time: new Intl.DateTimeFormat("es-MX", { hour: "2-digit", minute: "2-digit" }).format(
          new Date(row.created_at),
        ),
        paid: row.paid,
      }));
    },
  });
  useEffect(() => {
    if (branchId === null) {
      return () => {};
    }
    let timer: ReturnType<typeof setTimeout> | undefined;
    const channel = supabase
      .channel(`orders-${branchId}-${crypto.randomUUID()}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "orders", filter: `branch_id=eq.${branchId}` },
        () => {
          clearTimeout(timer);
          timer = setTimeout(() => {
            void queryClient.invalidateQueries({ queryKey: ["erp-orders", branchId] });
          }, 200);
        },
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "orders", filter: `branch_id=eq.${branchId}` },
        () => {
          clearTimeout(timer);
          timer = setTimeout(() => {
            void queryClient.invalidateQueries({ queryKey: ["erp-orders", branchId] });
          }, 200);
        },
      )
      .subscribe();
    return () => {
      clearTimeout(timer);
      void supabase.removeChannel(channel);
    };
  }, [branchId, queryClient]);
  const orders = user === null ? demoOrders : (ordersQuery.data ?? []);
  async function refresh(): Promise<void> {
    await queryClient.invalidateQueries({ queryKey: ["erp-orders", branchId] });
  }
  async function addOrder(items: Array<OrderItem>, table: string): Promise<number> {
    if (!authReady) {
      throw new Error("Esperando la sesión");
    }
    if (user !== null) {
      if (branchId === null) {
        throw new Error("Sucursal no disponible");
      }
      const { data, error } = await supabase
        .from("orders")
        .insert({
          branch_id: branchId,
          created_by: user.id,
          table_label: table,
          items: items.map((item) => ({ ...item })),
        })
        .select("id")
        .single();
      if (error !== null) {
        throw error;
      }
      await refresh();
      return data.id;
    }
    const id = Math.max(1048, ...demoOrders.map((order) => order.id)) + 1;
    setDemoOrders((previous) => [
      {
        id,
        items,
        table,
        waiter: "Caja",
        status: "Pendiente",
        time: new Intl.DateTimeFormat("es-MX", { hour: "2-digit", minute: "2-digit" }).format(
          new Date(),
        ),
        paid: false,
      },
      ...previous,
    ]);
    return id;
  }
  async function advanceOrder(id: number): Promise<void> {
    if (user !== null) {
      const { error } = await supabase.rpc("change_order_status", { order_number: id });
      if (error !== null) {
        throw error;
      }
      await refresh();
      return;
    }
    setDemoOrders((previous) =>
      previous.map((order) =>
        order.id === id ? { ...order, status: nextStatus(order.status) } : order,
      ),
    );
  }
  async function payOrder(id: number, method: string): Promise<void> {
    if (user !== null) {
      const { error } = await supabase.rpc("collect_payment", {
        order_number: id,
        payment_method: method,
      });
      if (error !== null) {
        throw error;
      }
      await refresh();
      return;
    }
    setDemoOrders((previous) =>
      previous.map((order) => (order.id === id ? { ...order, paid: true } : order)),
    );
  }
  async function cancelOrder(id: number): Promise<void> {
    if (user !== null) {
      const { error } = await supabase.rpc("cancel_order", { order_number: id });
      if (error !== null) {
        throw error;
      }
      await refresh();
      return;
    }
    setDemoOrders((previous) =>
      previous.map((order) => (order.id === id ? { ...order, status: "Cancelada" } : order)),
    );
  }
  return (
    <ERPContext.Provider value={{ user, orders, addOrder, advanceOrder, payOrder, cancelOrder }}>
      {children}
    </ERPContext.Provider>
  );
}
export function useERP(): ERPStore {
  const store = useContext(ERPContext);
  if (store === null) {
    throw new Error("ERPProvider required");
  }
  return store;
}
