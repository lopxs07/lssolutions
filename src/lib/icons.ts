import {
  Bot,
  Cloud,
  Code2,
  Database,
  Globe,
  LayoutDashboard,
  LineChart,
  type LucideIcon,
  MonitorSmartphone,
  PenTool,
  Rocket,
  Search,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Smartphone,
  Workflow,
  Zap,
} from "lucide-react";

/** Ícones que o painel permite escolher para um serviço. */
export const serviceIcons: Record<string, LucideIcon> = {
  Globe,
  Rocket,
  Code2,
  ShieldCheck,
  ShoppingCart,
  Cloud,
  Workflow,
  Settings,
  LayoutDashboard,
  MonitorSmartphone,
  Smartphone,
  Database,
  Zap,
  Bot,
  LineChart,
  PenTool,
  Search,
};

export const serviceIconNames = Object.keys(serviceIcons);

export function getServiceIcon(name: string): LucideIcon {
  return serviceIcons[name] ?? Code2;
}
