import siteConfig from "../../site.json";

export type ThemeDefault = "system" | "light" | "dark";

export const SITE = {
	title: siteConfig.title,
	description: siteConfig.description,
	lang: siteConfig.lang,
	defaults: {
		theme: siteConfig.defaults.theme as ThemeDefault,
		wide: siteConfig.defaults.wide,
		sidebarOpen: siteConfig.defaults.sidebarOpen,
		treeFoldersOpen: siteConfig.defaults.treeFoldersOpen,
	},
	preloader: {
		minShow: siteConfig.preloader.minShow,
		fade: siteConfig.preloader.fade,
	},
	home: {
		title: siteConfig.home.title,
	},
};

export const CONTENT_WIDTH = 820;
export const WIDE_CONTENT_WIDTH = 1100;
export const SIDEBAR_WIDTH = 280;

export const PINNED_MIN = CONTENT_WIDTH + SIDEBAR_WIDTH; // 1100
export const WIDE_MIN = WIDE_CONTENT_WIDTH + SIDEBAR_WIDTH; // 1380