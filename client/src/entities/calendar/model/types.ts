export type ViewMode = "day" | "week";

export interface Calendar {
  id: string;
  userId: string;
  title: string;
  color: string;
  isDefault: boolean;
  isVisible: boolean;
  createdAt: string;
}

export interface CreateCalendarDto {
  title: string;
  color: string;
}

export interface UpdateCalendarDto {
  title?: string;
  color?: string;
  isVisible?: boolean;
}
