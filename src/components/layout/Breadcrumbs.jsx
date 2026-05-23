"use client";

import React from "react";
import { ChevronRight, Home } from "lucide-react";
import { usePathname } from "next/navigation";
import Link from "next/link";

export default function Breadcrumbs() {
  const pathname = usePathname();

  // 1. Mock database flat menu array showing the parentId architecture.
  // In a real application, you can pull this array from a global context, state, or layout prop.
  const userMenuDatabase = [
    { id: 1, name: "Dashboard", url: "/dashboard", parentId: null },
    { id: 2, name: "Sales", url: null, parentId: null },
    { id: 3, name: "Credit Note", url: "/credit-note", parentId: 2 },
    { id: 4, name: "Sales Quotation", url: "/sales/salesquotation", parentId: 2 },
    { id: 5, name: "Inventory", url: null, parentId: null },
    { id: 6, name: "Stock Ledger", url: "/inventory/ledger", parentId: 5 },
  ];

  // 2. Recursive function to build the trail using parentId links
  const buildMenuTrail = (menuId, items = []) => {
    const matchedNode = userMenuDatabase.find((item) => item.id === menuId);
    if (!matchedNode) return items;

    // Unshift inserts the node at the beginning of the trail array
    items.unshift({ name: matchedNode.name, url: matchedNode.url });

    if (matchedNode.parentId) {
      return buildMenuTrail(matchedNode.parentId, items);
    }
    return items;
  };

  // 3. Process the current browser URL path
  const generateDynamicBreadcrumbs = () => {
    // Split URL segments (e.g., "/create-note" or "/dashboard")
    const segments = pathname.split("/").filter(Boolean);
    if (segments.length === 0) return [];

    let breadcrumbTrail = [];

    // Attempt to match the exact active path or action name to a database configuration
    // We search using lookups like .startsWith() or complete path strings
    const currentActiveMenu = userMenuDatabase.find(
      (menu) => menu.url && pathname.includes(menu.url)
    );

    if (currentActiveMenu) {
      // Trace the parent tree dynamically if a matching system menu node is found
      breadcrumbTrail = buildMenuTrail(currentActiveMenu.id);
    }

    // 4. Fallback Action Handler
    // Since "create", "edit", or "view" are missing from your database tree,
    // look at the trailing url keyword to append the state dynamically.
    const finalSegment = segments[segments.length - 1];
    const temporaryActionKeywords = ["create", "create-note", "edit", "view"];

    if (temporaryActionKeywords.includes(finalSegment)) {
      let actionLabel = "View";
      if (finalSegment.includes("create")) actionLabel = "Create";
      if (finalSegment.includes("edit")) actionLabel = "Edit";

      // If the trail is empty because it's an unmapped custom folder path, build a clean root
      if (breadcrumbTrail.length === 0) {
        // Fallback guess: /create-note -> Parent: Sales, Leaf: Credit Note, Action: Create
        if (finalSegment === "create-note") {
          const fallbackLeaf = userMenuDatabase.find((m) => m.id === 3); // Credit Note
          if (fallbackLeaf) breadcrumbTrail = buildMenuTrail(fallbackLeaf.id);
        }
      }

      // Check if the final action tag isn't already added to the leaf node string
      const lastTrailItem = breadcrumbTrail[breadcrumbTrail.length - 1];
      if (!lastTrailItem || lastTrailItem.name.toLowerCase() !== actionLabel.toLowerCase()) {
        breadcrumbTrail.push({ name: actionLabel, url: null, isAction: true });
      }
    }

    return breadcrumbTrail;
  };

  const trails = generateDynamicBreadcrumbs();

  if (trails.length === 0) return null;

  return (
    <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 my-2">
      <Link href="/dashboard" className="hover:text-slate-700 transition-colors flex items-center">
        <Home size={11} className="mr-0.5" />
      </Link>
      
      {trails.map((node, idx) => {
        const isLast = idx === trails.length - 1;

        return (
          <React.Fragment key={idx}>
            <ChevronRight size={11} className="text-slate-300 select-none" />
            {node.url && !isLast ? (
              <Link href={node.url} className="hover:text-slate-700 transition-colors">
                {node.name}
              </Link>
            ) : (
              <span className={isLast ? "text-slate-500 font-bold" : "text-slate-400"}>
                {node.name}
              </span>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}