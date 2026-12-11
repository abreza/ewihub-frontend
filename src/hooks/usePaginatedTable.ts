"use client";

import { useState, useCallback } from "react";

type EmployeeSortField = "name" | "email" | "createdAt" | "updatedAt";
type CourseReportSortField = "name" | "email" | "startedDate" | "completedDate";
type SortableField = EmployeeSortField | CourseReportSortField;

interface UsePaginatedTableOptions<Field extends SortableField> {
  defaultSortBy: Field;
  defaultSortOrder?: "asc" | "desc";
  defaultPageSize?: number;
}

export function usePaginatedTable({
  defaultSortBy = "createdAt",
  ...options
}: Partial<UsePaginatedTableOptions<EmployeeSortField>> = {}) {
  return useTable<EmployeeSortField>({ defaultSortBy, ...options });
}

export function useCourseReportTable() {
  return useTable<CourseReportSortField>({ defaultSortBy: "startedDate" });
}

function useTable<Field extends SortableField>(options: UsePaginatedTableOptions<Field>) {
  const {
    defaultSortBy,
    defaultSortOrder = "desc",
    defaultPageSize = 5,
  } = options;

  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [sortBy, setSortBy] = useState(defaultSortBy);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">(defaultSortOrder);

  const handleSort = useCallback(
    (field: Field) => {
      if (sortBy === field) {
        setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
      } else {
        setSortBy(field);
        setSortOrder(
          field === "name" || field === "email" ? "asc" : "desc",
        );
      }
      setPage(1);
    },
    [sortBy],
  );

  const handleSearchChange = useCallback((value: string) => {
    setSearchTerm(value);
    setPage(1);
  }, []);

  const handlePageSizeChange = useCallback((value: number) => {
    setPageSize(value);
    setPage(1);
  }, []);

  return {
    searchTerm,
    setSearchTerm: handleSearchChange,
    page,
    setPage,
    pageSize,
    setPageSize: handlePageSizeChange,
    sortBy,
    sortOrder,
    handleSort,
  };
}
