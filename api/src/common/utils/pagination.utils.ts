import type {
  PaginatedResponse,
  PaginationQueryDto,
} from "../dtos/pagination.dto.js";

export const paginate = ({ page, size }: PaginationQueryDto) => ({
  skip: size * (page - 1),
  take: size,
});

export const paginateOutput = <T>(
  data: T[],
  total: number,
  { page, size }: PaginationQueryDto,
): PaginatedResponse<T> => {
  const lastPage = Math.ceil(total / size);

  return {
    data,
    meta: {
      total,
      lastPage,
      currentPage: page,
      totalPerPage: size,
      prevPage: page > 1 ? page - 1 : null,
      nextPage: page < lastPage ? page + 1 : null,
    },
  };
};
