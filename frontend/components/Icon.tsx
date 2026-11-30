import * as L from 'lucide-react';
import type { LucideProps } from 'lucide-react';

const map: Record<string, React.ComponentType<LucideProps>> = {
  'map-pin': L.MapPin, gauge: L.Gauge, 'calendar-check': L.CalendarCheck, 'wifi-off': L.WifiOff, wrench: L.Wrench, cpu: L.Cpu,
  activity: L.Activity, boxes: L.Boxes, 'scan-eye': L.ScanEye, 'bar-chart-3': L.BarChart3, 'layout-list': L.LayoutList, server: L.Server,
  'code-2': L.Code2, cloud: L.Cloud, 'circuit-board': L.CircuitBoard, factory: L.Factory, 'brain-circuit': L.BrainCircuit,
};
export function Icon({ name, ...p }: { name?: string | null } & Omit<LucideProps, 'name'>) {
  const C = (name && map[name]) || L.Circle;
  return <C strokeWidth={1.5} {...p} />;
}
