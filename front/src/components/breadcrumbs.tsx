"use client";

import { Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { buildBreadcrumbs } from "@/lib/breadcrumbs/breadcrumbs";
import { CrumbTrail } from "./crumb-trail";

function Trail() {
  return <CrumbTrail crumbs={buildBreadcrumbs(usePathname(), useSearchParams())} />;
}

// A query só existe no navegador: a exportação estática exige o Suspense
export function Breadcrumbs() {
  return (
    <Suspense>
      <Trail />
    </Suspense>
  );
}
