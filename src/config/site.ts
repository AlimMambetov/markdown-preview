import siteConfig from "../../site.json";

export type ThemeDefault = "system" | "light" | "dark";

export const SITE = {
	title: siteConfig.title,
	description: siteConfig.description,
	lang: siteConfig.lang,
	width: {
		content: siteConfig.width.content,
		wide: siteConfig.width.wide,
		sidebar: siteConfig.width.sidebar,
	},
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

export const PINNED_MIN = SITE.width.content + SITE.width.sidebar; // 1100
export const WIDE_MIN = SITE.width.wide + SITE.width.sidebar; // 1380