export type RightBarPosition = 'top' | 'bottom' | 'popup-only';

export interface RightBarFeature {
  id: string;
  label: string; // Tên tab hiển thị trong Popup
  icon?: string; // Icon hiển thị ngoài thanh bar (Google Material Icon)
  tooltip?: string; // Tooltip khi hover ngoài thanh bar
  position: RightBarPosition; // Vị trí hiển thị
  barOrder?: number; // Thứ tự sắp xếp ngoài thanh bar
}

export const RIGHT_BAR_FEATURES: RightBarFeature[] = [
  {
    id: 'copilot',
    label: 'AI CoPilot',
    icon: 'smart_toy',
    tooltip: 'AI CoPilot',
    position: 'top',
    barOrder: 1,
  },
];
