

export type DepartmentTheme = 'medical' | 'surgical' | 'critical' | 'support' | 'women-child';
export type BoardType = 'kanban' | 'list' | 'schedule' | 'grid';

export interface KPIConfig {
    label: string;
    value: string;
    subtext?: string;
    trend?: 'up' | 'down' | 'neutral';
    iconName: string; // We'll map string names to Lucide icons 
}

export interface WidgetConfig {
    type: 'list' | 'alert' | 'chart';
    title: string;
    items?: {
        label: string;
        value?: string;
        status?: 'critical' | 'warning' | 'good' | 'neutral';
        subtext?: string;
    }[];
}

export interface DepartmentConfig {
    id: string; // e.g. "cardiology"
    title: string;
    serviceLine: string; // e.g. "Heart & Vascular Institute"
    theme: DepartmentTheme;

    kpis: KPIConfig[];

    mainView: {
        type: BoardType;
        title: string;
        columns?: string[]; // For Kanban
        data: Record<string, unknown>[]; // Mock data for valid rows/cards
    };

    widgets: WidgetConfig[];
}
