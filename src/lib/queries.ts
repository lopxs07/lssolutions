import { queryOptions } from "@tanstack/react-query";

import { getProject, getSite } from "./site.functions";

export const siteQuery = queryOptions({
  queryKey: ["site"],
  queryFn: () => getSite(),
  staleTime: 30_000,
});

export const projectQuery = (slug: string) =>
  queryOptions({
    queryKey: ["project", slug],
    queryFn: () => getProject({ data: { slug } }),
    staleTime: 30_000,
  });
