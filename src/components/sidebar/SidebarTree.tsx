"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronRight, FileText, Folder, Lock, Star } from "lucide-react";
import type { TreeNode } from "@/lib/tree";
import { useFavoriteSlugs, useStorageValue } from "@/hooks";
import {
	getTreeState,
	setTreeOpen,
	TREE_STATE_EVENT,
} from "@/lib/sidebarTreeState";
import { SITE } from "@/config/site";

function TreeNodeItem({
	node,
	depth,
	favs,
	treeState,
	mounted,
}: {
	node: TreeNode;
	depth: number;
	favs: Set<string>;
	treeState: Record<string, boolean>;
	mounted: boolean;
}) {
	const fav = mounted && favs.has(node.slug);
	const defaultOpen = SITE.defaults.treeFoldersOpen;
	const open =
		mounted && node.type === "dir" && node.slug in treeState
			? treeState[node.slug]
			: defaultOpen;

	const linkRef = useRef<HTMLAnchorElement>(null);
	const [long, setLong] = useState(false);

	useEffect(() => {
		const el = linkRef.current;
		if (!el) return;
		const check = () => setLong(el.scrollWidth > el.clientWidth + 1);
		check();
		const ro = new ResizeObserver(check);
		ro.observe(el);
		return () => ro.disconnect();
	}, [node.title, open]);

	const toggle = () => {
		if (node.type === "dir") setTreeOpen(node.slug, !open);
	};

	if (node.type === "file") {
		return (
			<li className="sidebar-tree__item">
				<div
					className="sidebar-tree__row"
					style={{ paddingLeft: `${depth * 0.9 + 0.3}rem` }}
				>
					<Link
						ref={linkRef}
						href={`/${node.slug}`}
						className={`sidebar-tree__link sidebar-tree__link--file${long ? " sidebar-tree__link--long" : ""}`}
					>
						{node.password && (
							<Lock
								size={12}
								className="sidebar-tree__lock"
								aria-label="Защищено паролем"
							/>
						)}
						<FileText size={14} />
						{node.title}
						{fav && (
							<Star
								size={12}
								className="sidebar-tree__fav"
								fill="currentColor"
							/>
						)}
					</Link>
				</div>
			</li>
		);
	}

	const hasChildren = node.children.some(
		(child) => !(child.type === "file" && child.name === "index.md")
	);

	return (
		<li className="sidebar-tree__item">
			<div
				className="sidebar-tree__row"
				style={{ paddingLeft: `${depth * 0.9 + 0.3}rem` }}
			>
				<button
					type="button"
					className={`sidebar-tree__toggle${open ? " sidebar-tree__toggle--open" : ""}`}
					onClick={toggle}
					aria-expanded={open}
					aria-label={open ? "Свернуть" : "Развернуть"}
					disabled={!hasChildren}
				>
					<ChevronRight size={14} />
				</button>
				<Link
					ref={linkRef}
					href={`/${node.slug}`}
					className={`sidebar-tree__link${long ? " sidebar-tree__link--long" : ""}`}
				>
					<Folder size={14} />
					{node.title}
					{fav && (
						<Star
							size={12}
							className="sidebar-tree__fav"
							fill="currentColor"
						/>
					)}
				</Link>
			</div>

			{hasChildren && (
				<div
					className={`sidebar-tree__collapse${open ? " sidebar-tree__collapse--open" : ""}`}
				>
					<div className="sidebar-tree__collapse-inner">
						<ul className="sidebar-tree__children">
							{node.children
								.filter(
									(child) =>
										!(child.type === "file" && child.name === "index.md")
								)
								.map((child) => (
									<TreeNodeItem
										key={child.slug}
										node={child}
										depth={depth + 1}
										favs={favs}
										treeState={treeState}
										mounted={mounted}
									/>
								))}
						</ul>
					</div>
				</div>
			)}
		</li>
	);
}

export function SidebarTree({ nodes }: { nodes: TreeNode[] }) {
	const favs = useFavoriteSlugs();
	const [mounted, setMounted] = useState(false);

	useEffect(() => {
		setMounted(true);
	}, []);

	const treeState = useStorageValue<Record<string, boolean>>({
		read: () => getTreeState(),
		event: TREE_STATE_EVENT,
	});

	const visibleNodes = nodes.filter(
		(node) => !(node.type === "file" && node.name === "index.md")
	);

	if (visibleNodes.length === 0) {
		return <p className="sidebar-tree__empty">Пусто</p>;
	}
	return (
		<ul className="sidebar-tree">
			{visibleNodes.map((node) => (
				<TreeNodeItem
					key={node.slug}
					node={node}
					depth={0}
					favs={favs}
					treeState={treeState}
					mounted={mounted}
				/>
			))}
		</ul>
	);
}