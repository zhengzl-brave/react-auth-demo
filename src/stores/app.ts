import { create } from "zustand";
import { devtools } from "zustand/middleware";

interface AppState {
	collapsed: boolean;
	toggleCollapsed: (collapsed: boolean) => void
}

export const useAppStore = create<AppState>()(
	devtools((set) => ({
		collapsed: false,
		toggleCollapsed: (collapsed: boolean) => set({ collapsed }),
	}),
	{
		enabled: process.env.NODE_ENV === "development",
		name: "appStore",
	})
)
