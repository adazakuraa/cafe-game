import type { Order } from '../data/orders';
export function run(order: Order & { id: string; name: string }): Promise<number | null>;
